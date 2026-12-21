# Deployment notes

Findings from the deployment-readiness check. HTTPS and the reverse proxy
(`adventure.behind_https`, a Docker Compose setup with Caddy) are deliberately
left for a separate discussion.

## What runs

- Runner: `slug-vm 0.11.0` (full build). The application is a Slug project; the
  native clutches (`slug-db-sqlite`, `slug-crypto`, `slug-net-tcp`, `slug-io-fs`,
  `slug-random-secure`) must be present for the host's platform.
- `curl` on the path, because the runner fetches pinned clutches with it (and
  `slug-net-fetch` needs it at run time).
- Dependencies are pinned by hash in `project.toml` and cached in
  `~/.slug/repo/sha256/` (`SLUG_ROOT` moves it). The first run fetches them.
  To prepare an offline or read-only host, run `slug deps fetch` once with
  network access, then set `SLUG_OFFLINE`.

## Packaging

`slug pack . <output-directory>` produces `engineering-adventure-0.1.0.clutch`
(about 245 KB, 84 files: sources, templates, fonts, `assets/policy/default.toml`
and `slug.toml`; tests, docs and `.slug/` are left out). Checked on 2026-12-19:

- The archive runs from an empty directory:
  `slug engineering-adventure-0.1.0.clutch --adventure.mode=demo ...` served
  pages and static files, and stopped on SIGTERM.
- Configuration comes from the working directory's `slug.toml` (the packed one
  holds the defaults), `--adventure.key=value` arguments and
  `SLUG__adventure__key` environment variables. The database path is
  therefore chosen at run time and is not baked in.

## Configuration

| Key | Default | Notes |
| --- | --- | --- |
| `adventure.mode` | `live` | `demo` uses `adventure.demo_db` and a simulated organization. A database remembers its mode and refuses the other. |
| `adventure.db` | `adventure.db` | The folder must exist and be writable; SQLite does not create it. A bad path now fails with a message that says so. |
| `adventure.host` / `adventure.port` | `127.0.0.1` / `8080` | Binding to anything but loopback keeps the Game Master's Office closed unless `adventure.behind_https` is set. |
| `adventure.game_master_key` | none | At least 32 characters. Set it with `SLUG__adventure__game_master_key`; never commit it. With no key the Office is closed (404). A too-short key stops the start. |
| `adventure.policy` | shipped default | Path to a policy TOML overriding technology targets, scoring, levels, achievements. |
| `simulator.history_ticks`, `simulator.live_seconds` | 60, 20 | Demo only. `live_seconds = 0` freezes the clock. |

## Health check

`GET /healthz` returns `200 ok` after reading the database, with no HTML and
no cache. Use it for a proxy or container health check.

## Data and backups

All state is one SQLite file in WAL mode, plus `-wal` and `-shm` beside it
while the application runs. Keep the three together on one volume.

Take a consistent backup while the application is running, with the `sqlite3`
command-line tool (checked, integrity `ok`):

```text
sqlite3 /data/adventure.db ".backup '/backups/adventure-$(date +%F).db'"
```

`VACUUM INTO '<file>'` also works and writes a compacted copy. Copying only the
`.db` file of a running application can lose recent writes; do not do that.
To restore, stop the application, put the backup in place of `adventure.db`
(delete any old `-wal` and `-shm`), and start it.

The ledger, achievements and audit log are append-only, so a restore loses
history after the backup, never corrupts it.

## Upgrades

Migrations run at start (`schema_migration` records them) and only ever add.
There is no downgrade: take a backup before starting a newer version, and roll
back by restoring it. Older code refuses a database with a newer schema
("newer than this application") rather than guessing, so a forgotten rollback
fails loudly.

## Stopping

SIGTERM and SIGINT stop the listener, let the server return, and close the
database cleanly (`Stopped.` is printed). Container orchestrators can use the
default stop signal.

## Startup time

Live mode starts in under a second on an existing database. Demo mode builds
its history on the first start, about 26 s for 60 ticks (expeditions and the
vulnerability stream add about 11 s of it); later starts reuse the database. Set
`simulator.history_ticks` lower for a faster demo.

## Collectors (live mode)

Off by default. Switch on with `collectors.enabled = true` (or
`SLUG__collectors__enabled=true`). Each source is read every
`collectors.interval_minutes` (60), one file at a time, `collectors.pause_ms`
(1000) apart, at most `collectors.max_files` (60) POMs per source, and every
attempt is a collection run visible in the Office (`/admin/sources`). Sources are
GitHub repositories added there; the host is fixed to
`raw.githubusercontent.com`. A source is read as Maven (`pom.xml`) and as npm
(`package-lock.json`, lockfile version 2 or 3, files up to
`collectors.max_file_bytes`, 8 MiB); a repository may hold both. Files from `raw.githubusercontent.com` are read with conditional requests: the
last answer and its `ETag` are kept in the database, and an unchanged file costs a
`304`, which GitHub does not count against its unauthenticated limit. A `429`, or
any answer with a `Retry-After`, makes every request to that host wait (at least a
minute, at most six hours, 15 minutes when no time is given), for all projects;
the wait is kept in the database, so a restart does not forget it. The interval and
the pause between requests remain. Versions a project leaves to its parent or an imported BOM are read
from a Maven repository (`collectors.maven_repository`, Maven Central by default;
set your own Nexus or Artifactory here), by coordinates, once each: release POMs
are kept in the database. A first run for a Spring Boot project is about 50
fetches (about a minute); later runs fetch none. `collectors.max_poms` (80) caps
fetches per project per run. Anything the repository does not have (404), or will not give without
credentials (401/403), stays unresolved and the inventory stays complete; only
transient failures (timeouts, 5xx, the fetch budget) make it partial until a later
run succeeds.

**Private repositories.** Set `SLUG__collectors__github_token` in the environment
(never in `slug.toml`, a committed file, or the database): a fine-grained GitHub
token limited to the repositories to read, with "Contents: read". It is sent only
to `raw.githubusercontent.com`, over https, and never follows a redirect; it is
not written to logs, audit entries or error messages. Without it only public
repositories are readable, and a private one fails as "not found, or a private
repository". The sources page says whether a token is configured, never its value.
Because the files are kept for conditional requests and the observations are
stored, **the database holds your private repositories' dependency lists**: protect
and back it up like the repositories themselves. Advisory queries carry package
names and versions only, no repository name or file content.

The token travels to `curl` as a header argument, so while a request runs it is
visible in the process list to other users of the same machine (a limit of
`slug.net.fetch`, item 30 in `docs/Slug developer experience.md`). Run the
application on a host, or in a container, where other users cannot list its
processes, and give the token only the "Contents: read" permission on the
repositories to be read. A fine-grained token may need approval by an owner of
your GitHub organization before it can read the organization's repositories.

**Growth.** Each collection stores the project's package list in the inventory
and again, as `assessed`, in the vulnerability observation. A project with
about 350 packages (measured on the TypeScript compiler: 32 KB and 23 KB) adds
about 55 KB per collection; at the default 60 minute interval that is about 1.3 MB a
day per such project. Maven projects are far smaller
(a few dozen packages). Observations are append-only, so the database grows
steadily; pruning old ones is not built and would be its own decision.
A project with several sources is read as one inventory (the union; the first
source wins for an artifact both name). An HTTP 403 or 429 stops the read and the
next attempt waits for the interval. A collection already running when the server
is stopped finishes first (up to about a minute for a large repository), then the
process exits; nothing is left half written. Requests carry the User-Agent
`engineering-adventure-collector`. After each build-file read, the project's
dependency versions (public package names and versions only) are sent to
`api.osv.dev` to find advisories; advisory details are cached in the database and
read again only when OSV says they changed. If OSV is unreachable the run is
recorded as failed and earlier data stands. Advisory details show on the
engineering pages (the teams need them) and never on a spectator view.
Quests need approved targets in the policy file for the dependencies you care
about (`adventure.policy`).

## Who can read it

The reporting pages are open by design: the application is an internal tool for
an organisation's teams, with a TV view for shared screens, and it shows advisory
details. It has no reader accounts yet (they come with user settings). Who can
reach it is a deployment concern: bind it to a private network, or put it behind
the organisation's authenticating proxy or VPN. The Game Master's Office has its
own key regardless.

## Known gaps

- **Live data comes only from collectors**, which read Maven build files
  (dependencies, parent- and BOM-managed versions, Java level), npm lockfiles
  (declared and transitive packages) and OSV
  advisories, from the present only: a project's history starts at its first
  collection. History backfill was considered and set aside (record
  `2026-12-20-history-backfill-withdrawn.md`). Only Maven and npm
  (`package-lock.json`) on GitHub.com are read; Gradle, yarn, pnpm, Python and other
  hosts (GitHub Enterprise Server, GitLab) are not built. No Node runtime quest yet.
- No Dockerfile yet. Building an image means installing the Slug runtime and
  its clutches in it, which the project rules require the project owner to
  approve (see `AGENTS.md`); the Compose and Caddy design is open.
- No in-app backup or export; use the commands above.
- Logging is the startup lines and uncaught errors on standard output. There is
  no request log.

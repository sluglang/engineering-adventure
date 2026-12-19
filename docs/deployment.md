# Deployment notes

Findings from the deployment-readiness check. HTTPS and the reverse proxy
(`adventure.behind_https`, a Docker Compose setup with Caddy) are deliberately
left for a separate discussion.

## What runs

- Runner: `slug-vm 0.10.0` (full build). The application is a Slug project; the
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

## Known gaps

- **Live mode has no data source.** No collector exists yet, so a live
  installation shows an empty organization: guilds, projects and people are
  added in the Office, but observations can only come from collectors, which
  are the next large piece of work.
- No Dockerfile yet. Building an image means installing the Slug runtime and
  its clutches in it, which the project rules require the project owner to
  approve (see `AGENTS.md`); the Compose and Caddy design is open.
- No in-app backup or export; use the commands above.
- Logging is the startup lines and uncaught errors on standard output. There is
  no request log.

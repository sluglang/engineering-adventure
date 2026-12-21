# Engineering Adventure

A self-hosted, gamified engineering-improvement platform, written in
[Slug](https://github.com/sluglang/slug-rs). It turns real engineering
improvements (dependency upgrades, static-analysis fixes, JVM migrations) into
**quests**, **XP**, guild competition and recognition. Quests are discovered
automatically from verified engineering state, and they complete on their own
when the evidence shows the work is done. Nobody reports or accepts anything by
hand.

It is a server-rendered modular monolith: SQLite, Mustache templates, bundled
fonts and icons, and no CDNs, Node toolchain or external services.

> Status: early. The game engine and most of the interface are built and
> tested; collectors for real data sources, expeditions and individual honours are
> not. See [What exists](#what-exists).

## Try it

You need the Slug runner (`slug-vm 0.11.0`) and its native clutches; see the
[Slug repository](https://github.com/sluglang/slug-rs). `slug-net-fetch` also
needs `curl`.

```sh
slug src/main.slug --adventure.mode=demo     # http://127.0.0.1:8080/
slug tests/all.slug                          # run the tests
```

Demo mode builds a simulated organization (4 guilds, 12 projects, a season, a
promotion calendar and 15 days of history) in `adventure-demo.db` on first
start, which takes about 15 seconds. The world then keeps moving: one
simulated 6-hour tick passes every 20 real seconds, and the clock is stored so a
restart resumes where it left off. The same seed always produces the same
history.

Press Ctrl-C (or send SIGTERM) to stop the server cleanly.

## The Game Master's Office

`/admin` manages promotions (with a preview), seasons, not-applicable
declarations, corrections to awards and unverifiable quests. Every change is
written to an append-only audit log.

It opens only when a Game Master key of at least 32 characters is configured.
Keep it out of source control, for example:

```sh
export SLUG__adventure__game_master_key="$(openssl rand -hex 24)"
```

Demo mode makes up a key at startup and prints it. There are no user accounts:
anyone with the key is a Game Master, and the name they type at sign-in is what
the audit log records. The Office is served only when the app listens on this
machine, unless `adventure.behind_https` declares an HTTPS proxy in front of it.

## Configuration

Settings live in `slug.toml` and can be overridden on the command line, for
example `--adventure.port=9000`.

| Key | Meaning |
|---|---|
| `adventure.mode` | `live` or `demo`. A database is bound to the mode that created it and is refused by the other. |
| `adventure.db`, `adventure.demo_db` | Database paths. SQLite does not create directories. |
| `adventure.host`, `adventure.port` | Listen address (default `127.0.0.1:8080`). |
| `adventure.game_master_key` | Opens the Game Master's Office (see above). |
| `adventure.behind_https` | `true` when an HTTPS proxy fronts the app. |
| `adventure.policy` | Path to the policy file (default `config/policy.toml`). Without a file, the shipped defaults in `assets/policy/default.toml` apply. |
| `intelligence.freshness.*` | How many hours before each kind of observation goes stale. |
| `simulator.seed`, `simulator.history_ticks`, `simulator.tick_hours` | Demo world. |
| `simulator.live_seconds` | Real seconds per simulated tick in demo mode; `0` freezes the world. |

The **policy file** holds what changes without a release: approved technology
targets (the version a dependency should be at), scoring rules (XP per kind of
improvement), the approved JVM LTS and the project level ladder. Copy
`assets/policy/default.toml`, edit it and point `adventure.policy` at it.

## How it works

- **Observations in, quests out.** Collectors (today, a simulator) record
  normalized, content-addressed observations, so re-ingesting the same fact
  changes nothing. Engineering state is derived from them on read and is never
  stored, and it is explicit about what it does not know: known, stale,
  unknown, unavailable or not applicable.
- **Trust before reward.** A quest is discovered only from known, complete
  state and can complete only from evidence observed after it was discovered.
  Stale, partial or missing data makes a quest *unverifiable*, never completed.
  Suppressing a finding or changing the scanner configuration is not a fix.
- **An honest economy.** XP is awarded once, to the guild that owned the project
  when the work happened, in the season containing that moment, through an
  append-only ledger. Totals are queries. Regaining ground that was already
  paid for earns nothing. Promotions add bonus XP, with only the single best
  eligible one applying.
- **Time is an input.** Nothing reads the clock inside the engine, which is why
  the simulated demo and a real installation share the same code.

Every non-trivial decision, with its rationale, is recorded in
[`docs/decisions/`](docs/decisions/). The functional brief is
[`docs/Engineering Adventure.md`](docs/Engineering%20Adventure.md).

## What exists

- Guilds, projects and ownership history (ownership is stored as time
  intervals, so history is attributed correctly after a transfer).
- Observations, collection runs, derived state and Game Master-declared
  not-applicable aspects.
- The opportunity engine, the completion engine, seasons, the XP ledger,
  project levels, project achievements (Zen Master, Legacy Slayer and more),
  promotions with bonus XP, the Collectors (Maven and npm projects on GitHub, public or private with a read token), Vulnerability quests, Expeditions (boss battles and shared goals), Hall of Fame, a people directory
  with public profiles and guild member lists, and the Game Master's Office.
- Pages: Headquarters, Activity, Guild Hall and Guild HQ, the project directory
  and character sheet, the Quest Board and Quest Detail, and the Trading Post
  with per-guild flyers.
- A simulator for demos and tests.

Not yet built: real collectors, guild and project management in the Office,
expeditions, individual honours (the Trophy Cabinet shows none yet), the
spectator display, and the container packaging check.

## Layout

```
src/main.slug                 entrypoint
src/adventure/
  persistence/                database, migrations (append only), atomic units
  domain/                     guilds, projects, ownership, people and membership
  intelligence/               observations, collection, state, applicability
  policy/                     version comparison and the policy file
  opportunity/                discovery, completion, quest read models
  game/                       seasons, ledger, levels, promotions, achievements, activity
  simulator/                  the demo world and its clock
  admin/                      Game Master sessions, operations, audit log
  web/                        routes, pages, formatting, templates
assets/                       css, js, icons, art, fonts, templates, default policy
tests/                        run with `slug tests/all.slug`
docs/                         brief, decision records, notes for the Slug team
```

Developer notes: [`AGENTS.md`](AGENTS.md) describes the module responsibilities
and the Slug quirks found along the way, and
[`docs/Slug developer experience.md`](docs/Slug%20developer%20experience.md)
collects friction for the Slug team. `slug-lang/` is the upstream language
documentation and `.slug/` is generated; neither is edited here.

## Licence

[MIT](LICENSE.md). The bundled Gelasio, Lato and Red Hat Mono fonts are under
the SIL Open Font License 1.1; their licences are in `assets/fonts/`.

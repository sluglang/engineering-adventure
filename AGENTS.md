# Application instructions

This project is written in Slug. Before writing Slug, read
`slug-lang/README.md`, `slug-lang/getting-started.md`, and
`slug-lang/language.md`. Find the clutch for what you need in
`slug-lang/clutches.md`, and read the documentation of each one the project
pins under `.slug/docs/`; if that folder is missing, run `slug deps fetch`.
Look unfamiliar APIs up there rather than guessing.
Use `slug-lang/troubleshooting.md` to diagnose setup, source, runtime, and test
failures before changing the environment.

## Project details

- Purpose and expected behavior: Engineering Adventure, a self-hosted
  gamified engineering-improvement platform. The functional brief is
  `docs/Engineering Adventure.md`; it takes precedence over the Stitch
  mockups in `docs/ui/`.
- Supported Slug revision and runner path: `slug-vm 0.11.0`;
  `/Users/evan/bin/slug/bin/slug` (release installation, `SLUG_HOME=/Users/evan/bin/slug`).
- Required clutches and platform dependencies: `slug-core`, `slug-net-http`,
  `slug-net-tcp` (HTTP listener; must be pinned directly), `slug-db-sqlite`,
  `slug-text-mustache`, `slug-crypto`, `slug-net-fetch` (needs `curl`),
  `slug-io-fs` (policy and configuration files).
  `slug-db-sqlite`, `slug-crypto`, `slug-net-tcp` and `slug-io-fs` run native code.
- Source modules and their responsibilities:
  - `src/main.slug`: entrypoint; opens and migrates the database.
  - `src/adventure/persistence/db.slug`: open, configuration, migration runner.
  - `src/adventure/persistence/migrations.slug`: ordered schema migrations
    (append only; never edit a shipped one).
  - `src/adventure/domain/portfolio.slug`: guilds, projects and ownership
    history (intervals; `ownerAt` attributes by time). Guilds and projects are
    created in the Office (`addGuild`/`addProject`, identity slugged from the
    name), edited, transferred (refused if XP or achievements exist after the
    date) and retired, never deleted (`retired_at`; migration 14). Lists default
    to live; `includeRetired` for history. Retiring a project withdraws its open
    quests (operations) and `completion.cycle` skips it. Record
    `2026-12-18-guild-and-project-management.md`.
  - `src/adventure/intelligence/observation.slug`: normalized observations;
    content-hash ids make ingestion idempotent; `real` and `simulated`
    origins are kept apart.
  - `src/adventure/intelligence/collection.slug`: collection-run records
    (successes and failures, never erase observations).
  - `src/adventure/intelligence/state.slug`: derived state per project and
    kind: known, stale, unknown, unavailable plus not_applicable.
  - `src/adventure/intelligence/applicability.slug`: Game Master-declared
    not-applicable aspects (never inferred). Freshness limits are configured
    in `slug.toml` under `[intelligence.freshness]` (hours).
  - `src/adventure/policy/`: `version.slug` (version compare and step size),
    `policy.slug` (technology targets and scoring rules from TOML; shipped
    defaults in `assets/policy/default.toml`, override via `adventure.policy`).
  - `src/adventure/opportunity/engine.slug`: quest discovery and lifecycle
    (available, unverifiable, withdrawn; completion is the next slice), Potential
    XP per project, guild and organisation.
  - Vulnerability quests (record `2026-12-19-vulnerability-quests.md`): category
    `vulnerability`, one quest per project and package, sized by its worst advisory (record follow-up). Observation kind
    `vulnerability` `{assessed: [{name, version}], advisories: [{id, package,
    version, severity, fixedIn, summary}]}` lists the advisories affecting the
    inventory it was derived from. A quest completes only when the advisory is gone
    AND the package changed or left (an advisory that merely vanishes is withdrawn,
    never paid). Quest ids are hashes, so addresses stay short and
    stable. Engineering pages show advisory details to the teams (the app is an
    open internal tool); the TV/spectator view, when built, never does (brief 16). Rules `vulnerability.*` are optional
    in a policy file (defaults 10/25/75/150). The demo derives fictional `SIM-` advisories
    from the inventory (`simulator/world.slug`). Migration 15 rebuilds `opportunity`:
    a migration whose first statement is `PRAGMA foreign_keys = OFF` runs as the
    documented table rebuild (`db.migrate`).
  - Collectors (record `2026-12-19-public-data-collectors.md`), `src/adventure/collector/`:
    `npm.slug` (`package-lock.json` v2/v3 reader: packages the project declares go in
    `dependencies`, the rest in `transitive`, entries carry `ecosystem: "npm"`; record
    `2026-12-20-npm-collector.md`; `evidence.packagesIn` lists both for OSV, which
    queries each package's own ecosystem; policy targets are `[npm."name"]`),
    `pom.slug` (Maven POM tag scanner: coordinates, parent, properties, direct and
    managed dependencies, modules, compiler settings; `expand` resolves `\${x}` or
    refuses), `maven.slug` (effective versions, Java level, framework; parent- or
    BOM-managed versions are resolved via `repository.slug`; what cannot be had stays `unresolved`, never guessed), `source.slug` (the
    `project_source` table; public GitHub repos only, fixed host, strictly
    validated), `build.slug` (reads POMs one at a time with a pause and a file limit,
    records `real` observations and collection runs; `Reader` = fetch + pause so
    tests never touch the network), `repository.slug` (parent chain and imported BOM POMs by coordinates from
    `collectors.maven_repository`, kept in `maven_pom`, migration 18; record
    `2026-12-20-parent-managed-versions.md`; `maven.analyse` takes the
    `Inherited` result), `polite.slug` (the network reader the app uses: conditional requests with
    ETag/Last-Modified for raw GitHub files, kept in `http_cache`; a per-host
    back-off on 429 or any `Retry-After`, kept in `http_backoff`; migration 19),
    `web.slug` (the only network code,
    `slug.net.fetch`: `get`/`post` with the User-Agent `engineering-adventure-collector`;
    the optional read token `collectors.github_token`, environment only, goes only
    to `raw.githubusercontent.com` and is never logged),
    `osv.slug` (OSV.dev batch query on the latest real inventory, advisory details
    cached in `advisory_detail`, migration 17; writes `real` `vulnerability`
    observations, never from a partial answer), `run.slug` (due sources, `collectAndSettle` = collect then
    `completion.cycle`). Timer in `main.slug` (live mode, `[collectors] enabled`);
    Office page `/admin/sources` (add, remove, collect now). In Slug strings `\$`
    writes a literal dollar sign, needed for `\${...}` in POM fixtures.
  - `src/adventure/opportunity/completion.slug`: evidence-based completion,
    idempotent events and awards, `cycle` (settle then discover) per project.
  - `src/adventure/game/`: `season.slug` (Game Master seasons) and
    `ledger.slug` (append-only XP ledger; totals are queries).
  - `src/adventure/persistence/atomic.slug`: `atomically`, nestable units via
    SAVEPOINT (`slug.db.sqlite.transaction` uses BEGIN, which cannot nest).
  - `src/adventure/simulator/clock.slug`: demo `bootstrap`, `advance` (one live
    tick), `ensureSeason`; the simulated clock is stored in `app_meta`.
  - `src/adventure/simulator/world.slug`: the simulated organization (seeded,
    deterministic, writes through the normal ingestion calls, demo mode only).
    Two scripted projects (`steady`: ledger-core, `settling`: build-tools) follow
    a tick-number script so the demo can show Zen Master and Legacy Slayer.
  - `src/adventure/game/scope.slug`: shared filter (categories, rules, subjects
    with `*` prefix, projects, guilds) used by promotions and expeditions.
  - `src/adventure/game/expedition.slug`: expeditions (record
    `2026-12-17-expeditions.md`). Progress is derived from paid completions inside the
    window (units: quests or projects); milestones, boss health and guild ranking
    are derived too. Guilds are ranked, individuals never. The Leviathan's Bane and
    The Renaissance are awarded by `achievement.evaluate` (achievement imports
    expedition, never the reverse). Slice 2 (XP rewards) is not built.
  - `src/adventure/game/promotion.slug`: promotions (data), eligibility, single
    best offer, half-up bonus; `completion.slug` records promo XP on the ledger.
  - `src/adventure/domain/people.slug`: people (public directory, nothing
    scored or ranked), membership intervals, honour-visibility switches, retire.
    Managed in the Office; public at `/people` and `/people/:id`.
  - `src/adventure/game/achievement.slug`: project achievements (append-only
    awards and lapses, repeatable; Zen Master needs a steady period, derived
    from quest and observation history); evaluated at the end of
    `completion.cycle`. Settings are `[achievements]` and `[legacy]` in the policy.
  - `src/adventure/game/level.slug`: project level from lifetime XP and the
    `[levels]` ladder in the policy file (display only).
  - `src/adventure/game/activity.slug`: activity feed (guild at event time).
  - `src/adventure/opportunity/board.slug`: quest read models (listings,
    conditions with evidence, generations).
  - `src/adventure/admin/`: `access.slug` (one key, hashed sessions, CSRF),
    `operations.slug` (every Game Master change, audited in the same unit),
    `audit.slug` (append-only). `web/admin.slug` holds the Office's routes.
  - `src/adventure/web/`: `assets.slug` (embedded files), `view.slug`
    (shell, nav, templates), `pages.slug` (page data per route), `format.slug`
    (dates, relative times, labels, URL-safe ids), `app.slug` (routes,
    security headers; demo pages use the stored simulated clock and `simulated`
    origin, live pages real time and `real`).
  - `assets/`: `art.svg` (Trading Post illustrations), `css/app.css` (hand-written design tokens and components),
    `js/app.js` (theme and mobile menu), `icons.svg` (sprite),
    `fonts/*.woff2` (Gelasio, Lato, Red Hat Mono latin subsets, SIL OFL 1.1,
    from Fontsource; licences beside them),
    `templates/*.mustache`.
  Planned components follow brief section 18.1: collectors, engineering
  intelligence, opportunity engine, game engine, presentation, simulator.
- Run command: `/Users/evan/bin/slug/bin/slug src/main.slug`
- Test command: `/Users/evan/bin/slug/bin/slug tests/all.slug`
- Required configuration and sample values (`slug.toml`): `adventure.db`
  (database path; SQLite does not create directories), `adventure.host`
  (`127.0.0.1`), `adventure.port` (`8080`), `adventure.game_master_key` (opens the
  Office; set via `SLUG__adventure__game_master_key`, never commit),
  `adventure.behind_https`, `simulator.live_seconds` (demo: real
  seconds per simulated tick, 0 = static), `adventure.mode` (`live` or
  `demo`; demo uses `adventure.demo_db` and the `[simulator]` seed). Use `--adventure.port=...`.
  Ctrl-C or SIGTERM stops the server cleanly.

Findings from the Milestone 1 probe:

- `asset()` returns `bytes`; use `slug.string`'s `fromBytes` before rendering
  a Mustache template.
- SQL rows need `as list<{...}>` to become typed records.
- `slug pack` needs `name` and `version` in `project.toml`.
- A string search helper is missing; tests use `slug.bytes.find` on
  `toBytes` of both strings.
- Annotate handler parameters as `http.Handler`/`http.Request`, not bare `fn`.
- `cfg(key, 5)` throws when the configured value is not a number (the guide
  says it leaves a string).
- `slug.random`'s `pick`/`shuffle` lose element types (cast back with `as`);
  typed records are not `json.Json` (use `as json.Json`).
- Bytes literals are `0x".."`; there is no string `replace`/`contains`.
  Tests can use `slug.io.fs` `temporaryDirectory` and `removeAll` for files.
- Map literal keys are strings: `{spring: x}` is the key "spring"; write
  `{[spring]: x}` for a variable key.
- `select` cases take `/>` handlers (`recv c /> fn(v) {..}`); `chan<T>()`
  returns `[sink, source]`; `recur` inside a handler recurs that handler, so
  loop from the enclosing function's tail instead.
- A hand-built request calling `app.handler` is re-routed by its `path`, so
  tests must put the (decoded) id in the path; `params` are recomputed.
- `match` inside a record literal, or a record literal as a `match` arm, often
  fails with "this match has no type": bind it first with a type
  (`val x:num = match ...`), and prefer `if (v == nil) { return nil }` plus
  `v as T` over a `match` with a `nil => nil` arm.
- `any` does not include nil: a helper that may return nothing needs
  `any|nil`, and a `map<str, any>` cannot hold nil values.
- Catch expected errors with `defer onerror(e)` returning from a helper; `e`
  is a map with `type` and `msg`.
- Annotate a `reduce` accumulator with a named type: an inline record type in
  the callback fails with "expected {..}, got {..} (generic A was inferred as ...)".
  Chain then index needs a `val` first: `xs /> filter(f)[0]` does not parse as intended.
- A top-level name that matches an imported module (for example `export val
  people` beside `val people = import(...)`) shadows the module; the compile
  error appears in an importing file. Name page functions differently.
- Doc blocks (`/** */`) are top level only (use `//` inside functions), need a `*`
  at the start of every non-empty line, and the one-line form does not compile.
- Destructuring a name from an import (`val {find} = import("slug.std")`) in a
  module that also defines `find` compiles but fails at run time with "selected
  callable signature is no longer present in the live binding". Call such
  functions as `std.find`. `+` on a record cannot add fields (copy them out).
- Errors thrown by drivers (sqlite) are structs, not maps: catch with
  `e as {type: str, msg: str}`, which also accepts thrown maps.
- Deployment notes (pack, configuration, backups, health check): `docs/deployment.md`.
- Notes for the Slug team: `docs/Slug developer experience.md`.

For the conventional layout, start with `slug src/main.slug` and
`slug tests/all.slug`, writing the runner's path for `slug`; replace these if
this application uses other entries.

## Working rules

- Use the runner recorded above for all Slug commands; `slug` in
  `slug-lang/` means that runner. Do not download,
  clone, install, build, rebuild, or substitute a Slug runtime or stage native
  clutches without explicit user confirmation. If the configured installation
  is missing or unusable, report the issue and ask how to proceed; do not fall
  back to a different `slug` on `PATH` or a debug build.
- Inspect existing modules and tests before making changes.
- Use supported Slug syntax and verified library signatures. Check the
  implementation support matrix linked from `slug-lang/README.md` before
  depending on an unfamiliar language feature.
- Keep application logic in importable modules under `src/`. Export the
  intended public surface and keep entrypoint input/output small.
- Prefer `val`; use `var` for deliberate reassignment. Collection operations
  produce new values, so retain their results.
- Use `each`, collection transformations, or tail-position `recur` for
  repetition. Use `defer` for resource cleanup and rethrow errors that a
  handler only observes.
- Give public functions useful type annotations; narrow nilable or union
  values before using them. An annotation does not convert a value.
- Add focused tests for changed behavior and run the project's documented
  checks. Use `@test` for ordinary zero-argument test functions and
  `@testWith(...)` for input/result examples beside functions; ensure the
  test entry uses the installed `slug.test.runner` and returns its status.
  Report the exact commands and any checks
  you could not run.
- If a required capability is unavailable, explain the gap and choose an
  explicit alternative within the task's scope. Do not invent APIs.
- Keep project-specific guidance here or in project docs outside `slug-lang/`.
  Update `slug-lang/` as an upstream package.

## Decisions

Non-trivial decisions are recorded in `docs/decisions/` (see its README).

- **Styling (2026-12-16):** CSS is hand-written from the Stitch design tokens
  (`docs/ui/`, `engineering_adventure_design_system.md`), using CSS custom
  properties with a dark default and a light variant. No Tailwind CDN, no Node
  toolchain. Fonts (Gelasio, Lato, Red Hat Mono) are bundled as woff2 and icons
  as an inline SVG sprite, all under `assets/`. The Slug brand files in the
  Stitch export (`palette_*.md`, `slug_logo_*.svg`) are not this app's identity.

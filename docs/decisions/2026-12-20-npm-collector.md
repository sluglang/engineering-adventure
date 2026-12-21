# Decision record: npm projects

Status: Accepted (2026-12-20)

## Context

The collectors read only Maven projects. The organisation's projects are npm
projects, so none of them can be tracked. Everything after the collector is
already generic: observations, quests, completion, XP, advisories (OSV covers
npm with the same query shape, `ecosystem: "npm"`). What is Maven-specific is
the reading (POMs), the package naming (`group:artifact`), the policy targets
(`[dependencies."g:a"]`), the `jvm_version` kind and the hard-coded OSV ecosystem.

An npm project declares ranges in `package.json` (`^4.17.0`), which are not
versions. The versions that are actually used are in `package-lock.json`, which
also lists every transitive package. Advisories are mostly in transitive
packages, so the lockfile is where most of the value is.

## Decision

1. **A new reader, `collector/npm.slug`**, reads `package.json` and
   `package-lock.json` (lockfile version 2 or 3, the `packages` map) from the
   same public GitHub sources, through the same polite reader (conditional
   requests, back-off, pause, size limit, stop on 403/429). A source with a
   `package-lock.json` at its path is read as npm; one with a `pom.xml` as
   Maven; a source may hold both and both are recorded.
2. **Versions come only from the lockfile.** Without a lockfile, the packages in
   `package.json` are listed as `unresolved` (ranges are never guessed into
   versions) and the inventory is complete but gives no quests; the Office page
   says "no lockfile". A package whose version is unknown never completes or
   withdraws a quest, as for Maven.
3. **The inventory records the ecosystem.** Each dependency carries
   `ecosystem` (`Maven` default, `npm`) and `direct` (listed in the root
   `package.json`). Observation kind stays `dependency_inventory`, so the
   engine, state and completion are unchanged. The collector name is
   `github-npm`. Dev dependencies are included and flagged `dev`.
4. **Quests.** Version-target quests (`dependency` category) apply to
   **direct** packages that the policy lists. Vulnerability quests apply to
   **every** package in the lockfile, direct or transitive, one per package as
   today; a transitive one says it is transitive. OSV queries use the
   dependency's ecosystem instead of the fixed `Maven`.
5. **Policy.** Targets for npm packages are `[npm."name"]` with `target`, beside
   the Maven `[dependencies."g:a"]`. Scoped names are written in quotes
   (`[npm."@angular/core"]`). Nothing is targeted unless the policy lists it.
6. **No Node runtime quest in this slice.** `engines.node` is a range, so it is
   not recorded as a version; a runtime-level quest can follow once there is an
   exact source (`.nvmrc`, `.node-version`).
7. **Limits.** One lockfile per source; its size is capped by the existing
   fetch size limit (large lockfiles are read up to `collectors.max_lockfile_bytes`,
   default 8 MiB, and a larger file leaves the inventory failed with that
   reason). OSV batches stay at the current chunk size.

## Consequences

- The quest, evidence and page code change little: package names are shown as
  they are, and `ecosystem` is added to evidence so the same name in two
  ecosystems stays distinct (the quest key `<project>:<kind>@<package>` gains
  the ecosystem only for npm, so existing Maven keys do not change).
- Lockfiles with thousands of packages make OSV queries and advisory details
  larger; the advisory cache and the existing chunking absorb that.
- Yarn and pnpm lockfiles are not read. Private registries and private
  repositories are not covered (that is a separate decision about tokens).

## Migration

No schema change expected. `dependency_inventory` payloads gain `ecosystem`,
`direct` and `dev` fields; old payloads without them are read as Maven, direct.

## Questions

1. **Transitive packages in vulnerability quests** (recommended: yes). The
   alternative is direct packages only, which hides most npm advisories but
   makes every quest fixable by editing `package.json`. A transitive quest may
   need an `overrides` entry or a parent bump to fix.
2. **Dev dependencies** (recommended: include). Build-tool advisories are real
   for an internal tool; the alternative is runtime dependencies only.
3. **Lockfile only** (recommended). Do you use only `package-lock.json`, or do
   some projects use yarn or pnpm? If so, which first?
4. **Node runtime level** (recommended: leave for later, per item 6), or do you
   want an `.nvmrc`/`engines` based quest now?
5. **Are your repositories on public GitHub?** If they are private or on
   GitHub Enterprise, this reader cannot see them until the token decision is
   made, and that may matter more than the parser.

## Answers to the questions

1, 2. Not answered separately; the recommendations (include transitive and dev
packages) are taken as agreed unless corrected.
3. Only npm with `package-lock.json`. Yarn and pnpm are out.
4. Node runtime level: later.
5. The repositories are private, on GitHub (the Team plan, so github.com).
   This is a new decision, below.

## Private repositories

Reading private repositories needs a credential, which the earlier record said
would be environment-only. Proposed:

- One **read-only token**, from `SLUG__collectors__github_token`, never in
  `slug.toml`, the database, logs, audit entries or error messages (errors say
  "the token was refused", never print it). Recommended kind: a fine-grained
  personal access token (or a machine-user token) limited to the repositories
  to read, with only "Contents: read" (and "Metadata: read").
- It is sent **only** to `raw.githubusercontent.com` (the same fixed host, over
  https), and never to OSV, a registry or any host named by a source. Redirects
  to other hosts are not followed with it.
- Without the token, behaviour is unchanged (public repositories only). A
  private repository without a token fails with "not found or private: set the
  token", visible on the sources page, which also shows whether a token is
  configured (never its value).
- Conditional requests and the cache keep working. Cached bodies of private
  files live in the database, as do the observations; the database file is
  therefore as sensitive as the repositories' dependency lists (noted in
  `docs/deployment.md`).
- Advisories are queried on package names and versions only; no repository
  name or file content is sent to OSV.

Questions:
A. Is a fine-grained token acceptable at your company, or does it need to be a
   GitHub App installation (short-lived tokens, more setup)? I recommend the
   token first; an App can replace it later without changing the rest.
B. Private-repository dependency data will appear on the engineering pages
   (and, as agreed, never on the TV view). Is that acceptable?

A. A fine-grained token is acceptable. B. Yes: private dependency data appears
on the engineering pages, never on the TV view.

## Follow-up: implementation notes (2026-12-20)

- **`package.json` is not read.** The lockfile's root entry names what the
  project declares, so one file per source is enough. A repository without a
  lockfile reports "no pom.xml or package-lock.json found" (or "not found, or a
  private repository" when no token is set).
- **Where the fields are.** Declared packages are in `dependencies` (with
  Maven's), the rest in a separate `transitive` list, so version-target quests
  and the project page see declared packages only. npm entries carry
  `ecosystem: "npm"` and `dev`; Maven entries have no `ecosystem` and are read
  as Maven. Advisories are asked for `dependencies` and `transitive` together.
- **A package at several versions** is listed once per version. A vulnerability
  quest records the version that had the advisory and completes only once that
  version is gone (and no advisory remains for the package); an advisory that
  disappears while that version stays withdraws the quest. This also tightened
  the Maven rule, which looked at the first version listed.
- **Size limit.** `collectors.max_file_bytes` (default 8 MiB) replaces the fixed
  2 MiB for every file read, not just lockfiles.
- **Collector names.** `github-npm` for an npm-only project, `github-maven` when a
  POM was read; a project with neither failing is recorded under `github-maven`.
  The "due" check looks at both.
- A source is probed for `pom.xml` and then `package-lock.json`; a plain 404 on
  either is "absent", not a failure. A 403 or 429 on either stops the read.
- **Quest keys are unchanged.** The record said the key gains the ecosystem for
  npm. It does not need to: Maven names always contain `:` and npm names never
  do, so the two cannot collide, and the policy tables share one map for the same
  reason.
- **One declared entry per package.** A declared package present at several
  versions (a workspace member with its own copy) is one dependency at its lowest
  version; the other copies are listed as transitive, so a version quest stays
  open until every copy is upgraded and quest keys cannot repeat.
- **The sources page and Java.** An npm-only project has no Java level, so its
  Java aspect shows as unknown; the Game Master can declare it not applicable in
  the Office, the existing mechanism.

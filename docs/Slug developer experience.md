# Slug developer experience: notes from building Engineering Adventure

**Audience:** the Slug team. **Written:** 2026-12-16, during Milestones 1–2 of
Engineering Adventure (a Slug web app: HTTP server, SQLite, Mustache).
**Environment:** `slug-vm 0.10.0` release install on macOS arm64, with
`slug-lang/` package `0.2.0-draft`. Author: Claude Code (an AI coding agent),
so these notes lean towards what an agent trips over; a human will hit most
of the same things.

Each item says what happened, why it mattered, and a suggestion. Items are
roughly ordered by cost to us.

## What worked well

- **The documentation set is genuinely agent-friendly.** `slug-lang/` (README,
  getting-started, language, clutches) plus the generated `.slug/docs/` meant
  I rarely had to guess. The "look it up, don't guess" workflow is real.
- **`slug --diagnostic-format=json`** gave precise, structured errors with
  line/column and the expected/actual types. Very good for tooling.
- **Dependency pinning by URL + sha256** with `slug add` is smooth, and the
  native-code warning (`runs native code with your full authority`) plus the
  platform list is exactly the right amount of disclosure.
- **`slug pack` then `slug run x.clutch`** worked first time, including
  bundled `asset()` files. A clutch is a lovely deployment unit.
- **The test runner** (`@test`, `@testWith`, `assertThrows(fn, type)`) is small
  and enough. Output is terse and readable.
- **Strict static typing caught real mistakes** (e.g. bytes passed where str
  was expected) at compile time, with a good message.
- **Whole stack in one ecosystem.** HTTP + SQLite + Mustache + a test runner
  composed in a ~30-line probe with no glue.

## Friction, most costly first

### 1. A transitive clutch must be pinned directly, and the docs don't say so where you need it
`slug-net-http`'s README example does `import("slug.net.tcp")`, but a project
can only import clutches it declares. The error is excellent (it names the
chain `slug-net-http > slug-net-tcp` and the exact `slug add` to run), but it
only appears at runtime, after `slug add slug-net-http` succeeded and its docs
suggested it was ready to use.
**Suggestion:** have `slug add` print "also pin `slug-net-tcp` if you use
`listen`", or let a clutch declare re-exported modules, or at least say so in
the clutch README's first example.

### 2. One-line documentation comments fail to compile
`/** Does a thing. */` is rejected: "every non-empty documentation line must
begin with `*`". I hit this three times in separate files because the single-line
form is the natural thing to write and is valid in many languages. The message
is clear, but it surfaces as a module compile failure in a *test discovery* error
(`cannot discover module`), several layers away from the file.
**Suggestion:** either accept the single-line form, or document the rule where
documentation blocks are introduced in `language.md` with a one-line example
of the wrong form. A fix-it suggestion in the JSON diagnostic would be ideal.

### 3. Errors during test-module discovery are reported as the module, not the cause
When a module under test fails to compile, the runner prints
`ERROR persistence: cannot discover module` and buries the real reason inside a
quoted `msg`. It works, but the first thing a reader sees isn't the file/line.
**Suggestion:** lift the compile diagnostic (path:line:col, code) to the top
level, as the normal runner does for the entry file.

### 4. `asset()` returns `bytes`, and nothing in the asset docs mentions strings
Mustache wants `str`; `asset("page.mustache")` is `bytes`. The type error is
clear, but the fix (`slug.string.fromBytes`) is only discoverable by searching
the strings-and-bytes page. An `assetText(name)` convenience would remove a
whole class of boilerplate for template-heavy apps (the common case for the
HTTP + Mustache stack).

### 5. Typed SQL rows need a cast at every call site; generics can't help
`query(...) as list<{id: str, ...}>` works and is checked, but `as` can't take
a type parameter (documented, `uncheckable_conversion`), so a generic
`queryAs<T>` helper is impossible and every query repeats its row type twice
(once in the cast, once again in the mapper's parameter annotation). That
duplication is the largest source of noise in our data-access code.
**Suggestion:** a row-mapping helper in `slug-db-sqlite` (e.g.
`query<T>(db, sql, ...params)` checked against an inferred `T`), as
`statement.query<T>` already hints at; or allow `as` against a type alias
passed as a value.

### 6. Names that are not in scope fail late and generically
Using `range` without importing it from `slug.std` gives
`unknown name range`. Fine, but combined with #3 it only appeared after a test
run. A "did you mean `slug.std`'s `range`?" suggestion would be friendly,
since the std names are a closed, known set.

### 7. `exec` on a PRAGMA that returns a row
I wasn't sure whether `sqlite.exec` accepts `PRAGMA journal_mode = WAL`, which
returns a row, so I used `query` for it. It would help to state in the sqlite
README which statements `exec` supports and what it does with a result set.

### 8. `slug add` takes exactly one name
`slug add a b c` fails with `usage: add name|archive [label]`. Natural to try
for five clutches at once; a loop is a trivial workaround but accepting
several names would match `npm`/`cargo` muscle memory.

### 9. Mixed versions in the catalogue
The release is 0.10.0, `slug-core` ships as 0.9.0, and the catalogue mixes
0.9.0 and 0.10.0 clutches. It all works, but it raises "is this compatible?"
doubt that the docs don't answer. A compatibility line in each clutch README
(`works with runtime >= x`) would settle it. The `slug-lang/VERSION` file
describes itself as a *draft* whose "baseline identifies HEAD, not a released
compatibility guarantee", which is honest but leaves me unsure how much to
trust the guide against the 0.10.0 runtime.

### 10. Packing needs `version`, which `slug init` doesn't write
`slug pack` refused until `project.toml` gained `version`. `slug init`
produces only `name`. Either emit `version = "0.1.0"` or have the pack error
quote the line to add.

## Smaller observations

- **Rows come back as maps, so column names are strings in the cast types**
  (`created_at`), then get mapped to camelCase domain fields. Fine, but easy to
  mix up; a note in the sqlite docs recommending a naming convention would help.
- **`match` with list patterns** (`[r, ..._] => ... ; _ => nil`) is a nice way
  to take "first row or nil", and it type-checks well. It deserves to be in
  the language guide as the idiom for optional first element.
- **`defer { sqlite.close(db) }`** reads very well and prevented a leak in
  every test. Great design.
- **Configuration via `cfg("a.b", default)` + `slug.toml`** is simple and the
  precedence rules are clearly written. `cfg(...) as str` is needed because the
  fallback "controls basic string conversion, not validation".
- **SQLite file paths:** the database won't create parent directories, so a
  default like `data/app.db` fails on a fresh checkout. Worth a line in the
  sqlite README.
- **Tests can't easily clean up files** because `slug-io-fs` is a separate
  clutch; for a restart-survival test I dropped tables instead of deleting
  the file. Not a defect, just a consequence of the clutch split.

## Open questions we could not answer from the docs

1. Does `slug-net-http` serve graceful shutdown on `SIGTERM`
   (`slug.os.signal` exists, but how to stop `http.serve`; presumably close the
   listener)? Needed for Docker (`docker stop`).
2. Is the `slug-net-fetch` dependence on `curl` a problem in the standard
   Slug Docker image (is `curl` installed)?
3. What is the intended story for database migrations? We wrote a small
   runner (`schema_migration` table, one transaction per migration). If the
   team has a recommended pattern, documenting it would save every app from
   re-inventing this.
4. Is there a supported way to run a periodic job (a collector poll) inside
   an HTTP server process? We expect nursery + timer + `select`, flagged
   "partially implemented" in the support matrix; knowing which parts are
   stable would help us choose.

## Summary

Slug is already pleasant for a small, typed, batteries-included web app: the
docs are good, errors are precise, and packaging works. The biggest wins would
be (1) surfacing transitive-dependency requirements earlier, (2) friendlier
handling of the doc-comment rule and test-discovery errors, and (3) less
ceremony for typed SQL rows and text assets. Everything else is polish.

# Slug developer experience: notes from building Engineering Adventure

**Audience:** the Slug team. **Written:** 2026-12-16, during Milestones 1–2 of
Engineering Adventure (a Slug web app: HTTP server, SQLite, Mustache).
**Environment:** `slug-vm 0.10.0` release install on macOS arm64, with
`slug-lang/` package `0.2.0-draft`. Author: Claude Code (an AI coding agent),
so these notes lean towards what an agent trips over; a human will hit most
of the same things.

**Update, 2026-12-20 (slug-vm 0.11.0).** The project moved to 0.11.0: pins
re-added with `slug remove`/`slug add`, `slug init --sync`, and the one source
change was the function type syntax (`fn<R, P>` became `fn(P):R`, 15 places). It
went smoothly, and the error for the old syntax named the new form. Resolved
items are marked in their titles (11, 21, 27, 29, and 20 in part). Still open on
0.11.0: 22 (re-checked: an inline record type as a `reduce` accumulator still
fails to unify), and the rest were not re-tested. Cleanups made possible by the
update: string `contains`/`startsWith`/`endsWith` replaced hand-written helpers,
`slug.time.calendar` replaced the hand-written civil-date code, and
`FetchError` is matched by its enum cases instead of by searching its text.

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

### 5. Typed SQL rows: corrected after talking to the Slug team
**Original note (partly wrong):** I wrote that every query repeats its row type
twice (once in the `as` cast, once on the `map` callback parameter) and that a
generic `queryAs<T>` is impossible. The Slug team pointed out that on 0.10.0
the idiom is simply `type Row = {...}` plus `as list<Row>`, and the `map`
callback needs **no** parameter annotation (its type comes from the list).
Verified here: `rows /> map(fn(r) { r.version })` compiles and runs, and
`fn(r:Row):T` helpers keep named conversions tidy.
**What remains true:** the row type is still written by hand per query shape
(there is no schema-derived typing), and the idiom is not in the sqlite
README, where I looked first. **Suggestion:** document `type Row` +
`as list<Row>` + unannotated `map` in the `slug-db-sqlite` README example.
My original duplication came from not knowing this, not from a language limit.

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

### 11. (Resolved in 0.11.0) No substring search in `slug.string`
Asserting that rendered HTML contains a phrase needed `slug.bytes.find` over
`toBytes` of both strings, because `slug.string` has `split`, `trim`, `lower` but
no `contains`/`indexOf`/`startsWith`. Very common for tests and routing.
**Suggestion:** add `contains`, `indexOf`, `startsWith`, `endsWith`, `replace`.
**Resolved:** 0.11.0 has all five; the project's hand-written helpers and
`split`-based searches were replaced by them.

### 12. A bare `fn` parameter cannot be called with a typed record
A test helper `get(handle:fn, ...)` that called `handle({method: ...})` failed at
run time with `annotation_mismatch ... which no check at run time can establish`,
reciting the whole `Request` record type. The fix (annotate the parameter
`http.Handler`) is easy once known, but the message is long and the cause (call
through a bare `fn`) is buried mid-sentence. The docs do say this; surfacing it
as a compile-time diagnostic would catch it earlier than a test run.

### 13. `http.Request` in the real clutch has more fields than the README shows
The README's `Request` lists `body`; the type reported at run time also has an
optional `bodySource` record. Hand-built requests still worked with
`body: nil`, so it is only a documentation drift, but it is the kind of thing
that undermines trust in "look it up in the docs".

### 14. Record `+` only sets fields the left type declares
`data + {dataMode: x}` is rejected when `data`'s type lacks `dataMode`
("a record merge sets only the fields its type lists"). Sensible for safety,
but surprising when building a template context from a typed record. A short
note, or a documented idiom for "extend a record into a wider map", would help.

### 15. `cfg` documentation says a bad value "leaves a string"; it actually throws
`getting-started.md` says `cfg`'s fallback "controls basic string conversion, not
validation. Conversion can fail and leave a string". On 0.10.0 with
`[k] n = "abc"`, `cfg("k.n", 5)` throws `runtime error: expected num, got str:
the configured value` at the call, and the static type of the result is `num`.
That is the better behaviour (a loud, located error), but it contradicts the
guide, and it made a defensive `match` on the result a compile error
(`match case is unreachable`). **Suggestion:** update the guide to say it throws.

### 16. `slug.random` loses element types, and typed records are not `Json`
`Generator.pick`/`shuffle` are `fn<any|nil, list>`/`fn<list, list>`, so
`rng.shuffle(catalogue)` gives a bare `list` and the next `map(fn(c) { c.name })`
fails with "parameter `c` has no type". I had to cast the result back
(`as list<Entry>`) at each use. Separately, a *typed* record value
(`type Dep = {...}`, e.g. `deps[i]`) is not assignable to `json.Json` even though
an identical record *literal* is, so building a `map<str, json.Json>` payload
from typed values needs `as json.Json` per element and explicit
`list<json.Json>` annotations on `map` results. **Suggestion:** make `pick` and
`shuffle` generic over the element type, and let a record whose fields are all
`Json` be assignable to `Json`.

### 17. Map literal keys are strings, which bit twice
`{spring: "3.3.6"}` silently sets the key `"spring"`, not the variable's value.
It is documented ("bare map keys are strings"), but both times I wrote it in a
test it produced a plausible-looking map and a failure far from the cause. A
lint for a bare key that shadows a variable in scope would have caught it.

### 18. Startup cost of a derived-state workload
Building the simulated organization (60 ticks, 12 projects, observation
ingestion plus a settle-and-discover cycle per project per tick) takes ~12 s on
0.10.0. I had no way to profile it, so I tuned by experiment: reading one row
for "latest observation" instead of the whole history took 24 s to 14 s, and
SQLite's synchronous mode barely mattered (14 s to 12 s). A way to profile a
Slug program (time per function) would make this kind of tuning much easier.

### 19. Type inference around `match` and record literals
"this match has no type: annotate the values it uses" appeared for any
`match` whose arms differ in shape (nil vs a record, or inside a record
literal), and for a `map<str, any>` annotation on a record literal with mixed
value types ("expected map<str, any>, got map<str, num|str|nil>"). The
messages are good; the surprise is that `map<str, any>` is not accepted for a
mixed record literal, so views need `any`. A note in the language guide on
the idiom (bind with a type first) would save the trial and error.

### 20. (Partly resolved in 0.11.0) Missing small collection helpers
No `take`, `indexOf`, `sortBy`, string `contains`, or percent-encoding helper
in the standard modules; each took a few lines to write (`std.sort` with a
comparator is there). 0.11.0 adds string `contains`/`indexOf`, `std.range`, `std.times`
and more; `take`, `sortBy` and percent-encoding are still missing. Percent-encoding matters for any server that builds
links from ids, so a `slug.net.http` or `slug.url` `encode` would help.

### 21. (Resolved in 0.11.0) No password hashing and no date functions
`slug.crypto` offers SHA-256 but no password hash (bcrypt, scrypt or Argon2), so
an application cannot safely keep user passwords and we used one shared high
entropy key instead. `slug.time` has no calendar conversion either, so formatting
and parsing dates meant writing the civil-date arithmetic by hand.
**Resolved:** `slug.crypto.argon2` and `slug.time.calendar` exist in 0.11.0. The
date arithmetic in `web/format.slug` now uses the calendar module; password
hashing will be used when user accounts arrive.

### 22. Inline record types in a generic callback fail to unify
`xs /> reduce(init, fn(acc:{ok: bool, last: num}, o:T):{ok: bool, last: num} {..})`
is rejected with "expected {last: num, ok: bool}, got {last: num, ok: bool}
(generic A was inferred as {last: num, ok: bool})". The two types print
identically. Declaring `type Chain = {ok: bool, last: num}` and using the name
works. The message gives no hint that the anonymous form is the problem.

### 23. An export that shares a name with an import shadows the module, with a distant error
Defining `export val people = fn(...)` in a module that also has
`val people = import("adventure.domain.people")` made every `people.directory(...)`
call fail. The error was "operator `[]` does not accept fn<str, {...}>" and was
reported against a different file (the one importing this module, as
"`pages.Ctx` cannot be resolved ... because it does not compile"). Nothing points
at the name clash. A "this name shadows an import" diagnostic, or reporting the
error in the file that contains it, would have saved a round trip.

### 24. `+` on a record cannot add fields
`draft + {createdAt: now, cancelledAt: nil}` (to turn an `expedition.Draft`
into an `Expedition`) fails with "`+` sets fields of {...}, which has no field
`createdAt`". `+` only overrides existing fields, so widening a record needs a
hand-written copy of every field, repeated in two places in this project. A
spread or a widening `+` would remove a lot of boilerplate.

### 25. A destructured import that collides with the module's own export fails at run time
`val {map, filter, reduce, contains, find} = import("slug.std")` in a module
that also exports `find` compiled cleanly. Every call that reached the module's
own `find` then failed at run time with "selected callable signature is no
longer present in the live binding", with no source location. This is worse than
item 23, because it passes compilation and tests that do not touch that path.
A compile-time error for a destructured name that is also defined in the module
would catch it.

### 26. Driver errors are structs, thrown errors are maps, and `as map` fails on the former
Catching `sqlite.open` failing with `defer onerror(e)` and writing
`e as map<str, any>` throws `annotation_mismatch`, because the sqlite driver
throws a struct (`Error {type, msg, code, data, cause}`) while `throw {type:
..., msg: ...}` throws a map. `e as {type: str, msg: str}` works for both. The
language guide says the error is a map; naming the struct case, or one cast that
accepts both, would avoid a surprise at exactly the place errors are handled.

### 27. (Resolved in 0.11.0) `slug.net.fetch` returns only the body, so conditional requests are impossible
A polite collector wants `If-None-Match`/`ETag` and `Retry-After`, and the status
and headers of a failed response. `fetch` returns bytes or a `Status {code}` error,
with no header access and no way to send a header. `slug.os.process` could run
`curl` directly, but it is only a transitive dependency, and a project may import
direct dependencies only. An option to send request headers and a result that
carries the response headers would let collectors cache properly.

### 28. A literal dollar sign in a string needs `\$`
`"\${name}"` is a placeholder in a POM or shell snippet, but in a Slug string it is
interpolation, and the error ("unknown name") appears far from the cause when the
text is a long fixture. `\$` works; a note next to the interpolation rule in the
language guide would save the search.

### 29. (Resolved in 0.11.0) `slug.net.fetch` can only GET, which blocks OSV.dev's batch query
OSV's `POST /v1/querybatch` (package and version in the body) is the only keyless
way to ask for the advisories of an exact version. `fetch` has no method or body
option. `slug.os.process` could run `curl -X POST`, but a project cannot import
it directly (it is only a transitive dependency of `slug-net-fetch`). A `method`
and `body` (and `headers`) option on `fetch` would unblock this, and items 27 and
the User-Agent gap with it.

### 30. A request header is visible in the process list, so a token can be seen by other users

`slug.net.fetch` passes `headers` to `curl` on its command line (the README says
so: "a header value is, while `curl` runs, so a token in `headers` is visible to
other users of the machine"). A body goes through standard input, but a header
cannot. The collectors send a GitHub read token as `Authorization: Bearer ...`,
so on a shared machine another user could see it with `ps` for the length of each
request. We did not work around it (the rules say to report, not to substitute);
`docs/deployment.md` tells operators to run the app where other users cannot list
its processes. A way to give `curl` its headers from standard input or a private
config file (`curl -K -`), or a `secretHeaders` option, would close this.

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
- **Embedded assets in sub-folders work** (`asset("css/app.css")`), and
  `http.mediaType(name)` gives the right `content-type`; both were pleasant.
- **SQLite file paths:** the database won't create parent directories, so a
  default like `data/app.db` fails on a fresh checkout. Worth a line in the
  sqlite README.
- **Tests can't easily clean up files** because `slug-io-fs` is a separate
  clutch; for a restart-survival test I dropped tables instead of deleting
  the file. Not a defect, just a consequence of the clutch split.

## Open questions we could not answer from the docs

1. ~~Graceful shutdown~~ Answered by `slug-lang`/signals docs and verified: `signal.notify(["int","term"])` + `spawn { select { recv stop }; tcp.close(listener) }` makes `http.serve` return, and Ctrl-C/SIGTERM then exit cleanly. This pattern deserves a mention in the `slug-net-http` README, where people will look first.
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

# Collectors and a public showcase organization

Status: Accepted

## Context

Live mode has no data source: nothing can write `real` observations, so a live
installation is empty. The brief (section 9) wants collectors that read
engineering data and normalise it into observations, and warns that a project
is not one repository. To exercise the whole system on real data, without
touching anything private or causing harm, we need public sources and a
repeatable way to register them.

## Decision

**A public showcase organization.** A live database may be populated with open
source projects, created in the Office like any other project. Guilds stand for
the owning organizations (for example Spring Petclinic, JHipster, OWASP,
Apache); each repository is a project. This is real data with origin `real`; it
never mixes with the simulator, which keeps its own database.

**Proposed starting set** (all public, Apache-2.0 unless noted, all have a
`pom.xml` at the default branch, checked on 2026-12-19):

| Repository | Why it is useful |
| --- | --- |
| `spring-projects/spring-petclinic` | The canonical Spring Boot app. Java 17, Boot parent, 23 dependency entries. |
| `spring-petclinic/spring-petclinic-microservices` | Multi-module: shows that a project is not one POM. Java 17. |
| `spring-petclinic/spring-framework-petclinic` | Not Boot; 40 explicit dependency versions, Dependabot enabled. The richest source of dependency quests. |
| `jhipster/jhipster-sample-app` | Java 21, 65 dependency entries, a generated application. |
| `WebGoat/WebGoat` | Deliberately vulnerable teaching application, Java 25, 79 entries. A natural fit for vulnerability quests. Licence is not declared as a standard one; we only read versions. |
| `apache/commons-lang` | Library compiled for Java 8: a real legacy JVM target for the Legacy Slayer achievement. |
| `apache/struts` | Long security history; Java 17. |

**What a collector does.** A collector is a function from a project's configured
sources to normalised observations. Phase one has two:

- *Build file collector.* Reads `pom.xml` (and, for multi-module projects, the
  module POMs) at the default branch. It reads direct dependencies with
  explicit or property-resolved versions, the parent (a `framework_version`
  observation), and the JVM build, target and release settings
  (`jvm_version`). Dependencies whose version is managed by a parent or BOM
  are recorded as managed, with no version of their own, and produce no
  dependency quests until the effective version can be resolved (see
  Consequences). There is no XML or regular-expression clutch, so the collector
  uses a small tag scanner for the handful of elements it needs; it
  declines, with a failed collection run, rather than guessing, when a file
  uses constructs it does not understand.
- *History backfill.* Walks the commits that touched the build files and
  records an observation per distinct content, dated by commit time, so real
  upgrades and regressions appear as real completions. Content-hash ids make
  this idempotent, and it reads only the last N commits (default 200).

**Where configuration lives.** A project's sources are stored in the database
(a `project_source` table: project, kind, repository URL, branch, paths), edited
in the Office, never in the source tree, so adding a project needs no release.

**Scheduling.** Collection runs on a timer inside the server (hourly by
default, configurable, off in demo), one project at a time, recording every
success and failure as a collection run. Failures never erase observations.
The Office shows the last run per project and has a "collect now" button.

**Behaving as a good guest.** Read-only requests to public hosts only, using
`raw.githubusercontent.com` for file content and the GitHub API for commit
lists; conditional requests with ETags; a minimum interval per host; back-off on
403 and 429; a generic User-Agent (`engineering-adventure-collector`) that
carries no personal or project details. No token is needed to start. If one is
configured later (`SLUG__adventure__github_token`), it is read from the
environment only, sent only to `api.github.com`, never stored, logged or
committed.

**Policy targets from reference data.** The policy file stays the source of
truth. A helper may suggest targets from endoflife.date (JVM LTS and framework
support) and Maven Central metadata, and the Game Master copies what they accept
into the policy file; targets are not changed automatically.

## Consequences

- Live mode becomes usable and the system is tested against real changes.
- The first collector will not see dependency versions inherited from a Boot
  parent or a BOM. A later step can resolve them from the parent's published
  POM. Until then those dependencies are not quests, which understates
  opportunity but never invents any, and is reported as "managed by parent".
- Public data about open source projects is displayed; per the brief's
  restrictions, nothing negative about individuals is ever collected, and
  commit authors are not stored.
- Everything the collectors do is network traffic to third parties, so
  collectors are off unless configured, and the demo never runs them.

## Migration

A migration adds `project_source`. Existing databases are otherwise untouched.

## Answers to the questions

The starting set is approved. Hourly polling and 200 commits of backfill are the
defaults, and both are configurable (`collectors.interval_minutes`,
`collectors.backfill_commits`). Collection errors appear in the Office only;
public pages show the age of the data.

## Follow-up: the runtime Java level (2026-12-19)

A POM states the build and compile levels, not the runtime. Decision (user):
leave the runtime unknown for real data until there is a real source for it (a
Dockerfile `FROM` line or a CI `java-version` setting). The collector records
`build` and `target` only; the project page says "runtime not observed"; the
`runtime_at_target` condition of a JVM migration quest stays unmet, so such a
quest is partly satisfied and cannot complete from a POM change alone. An unknown
runtime does not count as legacy.

## Follow-up: conditional requests and back-off built (2026-12-20)

With `slug.net.fetch` 0.11.0 returning headers, the politeness items in this
record that were deferred are implemented in `collector/polite.slug`:

- Conditional requests for raw GitHub files: `ETag` and `Last-Modified` kept
  with the body (`http_cache`); a `304` returns the kept body as a success.
  Only that host is kept; Maven Central POMs have their own permanent cache
  (`maven_pom`) and advisory details theirs (`advisory_detail`).
- Back-off: a `429`, or any response with `Retry-After` (seconds or an HTTP
  date), makes every request to that host wait for the time it names, at least
  one minute and at most six hours (15 minutes when a 429 names none); a 403
  alone does not (a repository that wants credentials). The wait is stored in
  `http_backoff`, so it covers every project and survives a restart.
- The User-Agent is the `engineering-adventure-collector` the record names.
- Still not built: history backfill (`collectors.backfill_commits`).

## Follow-up: history backfill is not built (2026-12-20)

The "History backfill" item above is dropped for now (user decision). Replaying
history is the only way past observations could complete quests, and that awards
XP for work done before the tool existed, which serves a demonstration more than
an organisation adopting the tool. The design is kept, withdrawn, in
`2026-12-20-history-backfill-withdrawn.md`. `collectors.backfill_commits` does not
exist.

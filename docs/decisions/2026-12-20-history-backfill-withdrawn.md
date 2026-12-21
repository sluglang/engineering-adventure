# History backfill

Status: Withdrawn (2026-12-20). Backfill is skipped for now: without replay it feeds nothing, and replay awards XP for past work, which mainly serves a showcase. Revisit if a real need appears; this record holds the design, including the GitHub rate-limit facts.

## Context

The collectors record (2026-12-19) promised that backfill "walks the commits that
touched the build files and records an observation per distinct content, dated
by commit time, so real upgrades and regressions appear as real completions", the
last 200 commits by default. Collection so far reads only the present: one
observation per run.

Three facts shape how that can be built:

1. **Completions need quests that existed first.** A quest completes on an
   observation made after the quest was discovered (`firstAfter`:
   `observedAt > discoveredAt`). Past observations dropped into the database
   after the fact would never complete anything; to "appear as real
   completions" the past has to be **replayed**: ingest each historical
   observation in time order and run the discovery and completion cycle as of
   that time, as the simulator does on each tick.
2. **Replay awards XP for work done before the tool existed.** That is right for
   a showcase ("this project really did upgrade Spring Boot last spring") and
   possibly wrong for an organisation adopting the tool, where teams expect a
   baseline on day one and credit for improvements from then on (the brief
   speaks of "initial opportunity baselines" and "eligible baseline
   opportunities"). It also moves lifetime XP, achievements and levels.
3. **GitHub's API allows 60 requests an hour per address without a token**
   (`/rate_limit`, checked 2026-12-20). Listing commits is the only call that
   needs the API: `GET /repos/{repo}/commits?path=pom.xml&sha={ref}&per_page=100`
   is one request per 100 commits, so two per source for 200 commits. The POM at
   each commit is read from `raw.githubusercontent.com/{repo}/{sha}/pom.xml`,
   which is not the API and is addressed by an immutable commit id.

## Decision (proposed)

**Replay is a per-source choice, off by default.** A source has a flag, "count
past improvements" (`replay`), set by the Game Master in the Office when the
source is added or later. Only a source with the flag is backfilled. The
showcase turns it on; an organisation leaves it off and starts from its first
live collection. Because nothing else uses past observations, no flag means no
backfill, and there is no separate "history only" mode.

**What backfill reads.**

- The commit list: up to `collectors.backfill_commits` (200) commits that
  touched the source's root `pom.xml`, from the API, kept in a table
  (`source_commit`: source, sha, committed_at, state) so the API is asked once.
  The date is the committer date.
- The POM at each commit, by sha, kept forever (immutable, so no revalidation).
- Parents and BOMs for that commit's parent version, from the repository,
  through the existing resolver and its permanent cache. A parent upgrade is a
  new set of BOM fetches the first time.
- **Single-POM projects only.** A source whose root POM names `<modules>` is not
  backfilled: the API path filter is exact, so history of its module POMs is not
  listed, and a root-only history would show dependencies "disappearing" that
  merely live in modules. Such a project starts at its first live collection,
  and the Office says why.

**How it is replayed.**

1. Commits are processed oldest first. Each commit is analysed with the normal
   analysis; an observation is written only when its content differs from the
   previous one (the record's "per distinct content"), dated at the commit time.
2. After each written observation the cycle runs as of that time: quests are
   discovered and settled with the policy in force now, XP is appended to the
   ledger at the commit time, with guild attribution by the ownership intervals
   (a project owned since its creation falls back to its current guild), and the
   season, if any, that covered that moment.
3. A commit that cannot be read (404, unparseable POM) is recorded as a failed
   run and skipped, so one bad file does not stop the walk. A host that asks to
   slow down stops it until later.
4. The live collection that follows is an ordinary one; the last replayed
   observation is simply an earlier observation of the same project.

**Pace and resumption.** Backfill runs in slices inside the scheduled collection:
at most `collectors.backfill_slice` (25) commits per run per source, within the
existing fetch budget and pauses. Progress is the `state` of each stored commit,
so a restart resumes where it stopped. A source's backfill finishes over several
runs (hours, not minutes, for a Spring Boot project the first time), and the
Office shows "backfill 140 of 200".

**GitHub's limit.** The listing needs two API requests per source. The layer
reads `X-RateLimit-Remaining` and `X-RateLimit-Reset`; when the remainder is
under 10 it stops asking, and a 403 or 429 with `Remaining: 0` backs the API
host off until the reset time (the existing back-off, extended to read the
reset header). A token is not used; an optional, environment-only token stays a
later decision.

**Replay is idempotent and append-only.** Observation ids are content-derived
and commit-dated, so replaying twice changes nothing; the ledger, events and
awards keep their one-award-per-quest guards. Backfill never edits or removes
anything that exists.

## Consequences

- A new host, `api.github.com`, appears in outbound traffic (public repository
  names only), with `raw.githubusercontent.com`, `api.osv.dev` and the Maven
  repository. Deployment notes list all four.
- A migration adds `project_source.replay` and `source_commit`.
- A replayed project can have achievements and XP dated before it was added to
  the application, and a lifetime XP above its seasons' totals. Level, Hall of
  Fame and the activity feed show those dates truthfully; the feed shows past
  events in their place in time.
- Net-improvement protection works across the replayed past: a regression that
  really happened, then fixed, is not paid twice.
- Zen Master (a steady period) and Legacy Slayer are evaluated at each replayed
  time; tests must cover sparse, distinct-content observations, since no
  observation is written for an unchanged commit.
- Only the root POM's history exists; the Office states which sources are not
  backfilled and why.

## Migration

One column and one table; nothing existing is rewritten. Existing sources are
`replay = false`.

## Open questions

1. Is replay right as a per-source switch, off by default (showcase on,
   organisation off)? Or should the app never award past XP, in which case
   backfill is not built, since without replay it feeds nothing?
2. Is it acceptable that multi-module projects are not backfilled?
3. Is a backfill that takes several hours over slices acceptable, shown as
   progress in the Office?
4. Should replay be refused for a source added to a season already underway (to
   avoid past XP landing inside the running season), or is XP dated before the
   season's start simply outside it, as proposed?

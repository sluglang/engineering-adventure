# Opportunity discovery rules and technology targets

Status: Accepted

## Context

Brief §8 says opportunities (quests) are discovered automatically by comparing
current engineering state with configured policy, and §6.3 says approved
technology targets are configuration that changes independently of the
application release. Brief §8.3 gives the lifecycle: available, partially
satisfied, completed, withdrawn, superseded, unverifiable. We need to decide
what a quest is, how it is identified, how the first categories are derived,
and where the policy lives. Derived state already separates `known`, `stale`,
`unknown`, `unavailable` and `not_applicable` (see
2026-12-16-derived-engineering-state.md).

## Decision

**Identity.** An opportunity has a stable id built from its project, category
and subject, for example `decision-engine:dependency:org.hibernate.orm:hibernate-core`
or `decision-engine:jvm`. A static-analysis finding is its own subject
(`rating-service:finding:rating-service-12-3`). Discovery is a reconciliation
pass that creates missing rows and updates existing ones; it never creates a
second row for the same id. Opportunities are stored in an `opportunity` table
with their status, base reward, discovery time and evidence references.

**First categories.**
- `dependency_upgrade`: a dependency in the latest known, complete
  `dependency_inventory` is older than the approved target version for that
  dependency. The quest is "reach the approved target", not "reach latest". Its
  size is `patch`, `minor` or `major`, taken from the most significant
  component that differs between the current and target versions. Only
  dependencies with an approved target in policy produce quests.
- `jvm_migration`: the build, compilation target or runtime in the latest known
  `jvm_version` is below the approved LTS release. A project whose JVM aspect is
  `not_applicable` produces none.
- `static_analysis_finding`: one quest per finding in the latest known,
  complete `static_analysis_finding` observation, sized by its severity.

**Discovery reads only trustworthy state.** A new quest is created only from a
`known` aspect. A `stale`, `unknown` or `unavailable` aspect creates no new
quests. Incomplete observations (`complete: false`) create none either.

**When the condition disappears.** The quest's status is decided by why:
- The latest known, complete observation now satisfies the target: the quest
  moves to verification (see the completion-and-verification record).
- The aspect has become `stale`, `unavailable` or `unknown`, or the latest
  observation is incomplete: `unverifiable`. It keeps its reward, drops out of
  Potential XP totals that are presented as confirmed, and is never completed
  from absence.
- Policy changed so the quest no longer applies (target removed or lowered):
  `withdrawn`.
- The project's aspect is now declared `not_applicable`: `withdrawn`.
- An explicit policy relation says a larger quest covers it: `superseded`
  (see the scoring record).
An `unverifiable` quest returns to `available` when trustworthy state returns
and the condition still holds.

**Policy lives in configuration read at startup and on reload**, not in
compiled assets, so a Game Master can change targets without a release. Policy
is a TOML file: approved dependency targets (name and version), approved JVM
LTS release, and the severity-to-size table. Brief §21 already mounts
`/config:ro` in the container. Reading a file requires the `slug-io-fs`
clutch, which this project does not yet depend on; adding it needs approval.
Until then the first slice may ship a default policy as an embedded asset used
only when no configuration file is present.

**Potential XP** is the sum of the base rewards of `available` and
`partially_satisfied` quests. `unverifiable` quests are reported separately so
the interface can say "n quests cannot be verified right now", as the brief
requires for unknown or stale state.

Alternatives rejected: targeting "latest" (the brief says latest is not
necessarily desired); creating quests from stale data (would present old facts
as current); inferring completion from a quest vanishing (explicitly forbidden
by §8.3).

## Consequences

The Opportunity Engine is a pure function of derived state, policy and the
existing opportunity rows, so it can be tested with the simulator. Policy
validation must fail loudly on malformed files. The simulator's payload shapes
become a contract, and each real collector must map into the same shapes.
Vulnerability, unused-dependency and framework categories are deferred.

## Migration

New `opportunity` table. No existing data changes.

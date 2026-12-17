# Scoring rules, the XP ledger and reward stacking

Status: Proposed

## Context

Brief §9.3 gives illustrative base XP values and says scoring rules must be
configurable. §9.4 requires a durable, append-only ledger recording the project,
the owning guild at the time, the accomplishment, the rule and its version, base
and promotional XP, the season and the timestamp, with explicit corrections as
auditable adjustments and no silent change to history when rules change. §9.5
says the system must define whether overlapping rewards stack or are
alternatives. §10.2 says promotions apply the single best eligible promotion.

## Decision

**Rules are configuration with versions.** A scoring rule is a named entry
(`dependency.patch`, `dependency.minor`, `dependency.major`, `finding.minor`,
`finding.major`, `finding.critical`, `jvm.lts_migration`, and so on) with a base
XP integer. The shipped defaults are the brief's illustrative table. The whole
rule set carries a version number; changing any value increments it. Rules live
beside the technology policy in the configuration file. XP is always an
integer.

**Ledger.** `xp_ledger` is append-only. Each entry stores: a unique entry id,
the engineering event id (unique, which makes awards idempotent), project id,
the owning guild at the event time from `ownerAt`, the opportunity id, the rule
name and rule-set version, base XP, promotional XP (0 until Milestone 5),
applied promotions, season id, and the event timestamp. Entries are never
updated or deleted. A correction is a new entry with negative XP that references
the entry it corrects and carries a reason and the administrator.

**Aggregates are queries, not stored.** Lifetime XP is the sum of a project's
entries. Season XP is the sum for a season. A guild's season score is the sum of
entries whose attributed guild is that guild, which is how a transferred
project's earlier XP stays with the guild that earned it (Scenario E). Potential
XP is the sum of base rewards of live quests; Claimable XP adds Bonus XP.

**Rewards do not stack by inference.** Distinct quests are distinct
accomplishments and each pays its own reward. Rewards are alternatives only
where policy states it explicitly with a `supersedes` relation, for example a
framework migration quest that supersedes the dependency-patch quests it
contains. When a superseding quest completes, the quests it supersedes that are
still open become `superseded` and pay nothing; quests already completed keep
what they were paid. Nothing is superseded unless the policy says so.

**Promotions (Milestone 5)** apply the single best eligible promotion and
record base and promotional XP separately; fractional multipliers round half up
to an integer. This is noted here only so the ledger columns exist from the
start.

Alternatives rejected: recomputing XP from current rules on read (silently
rewrites history); inferring that overlapping quests share a reward (too easy
to get wrong, and invisible to the people earning it); stored running totals
(can drift from the ledger).

## Consequences

Scenarios A, B, E and the idempotency guarantees reduce to ledger invariants
that tests can state directly. Changing a rule never alters past awards. The
`supersedes` relation needs a place in policy and a rule for cycles (policy
validation rejects them). Anyone adding a scoring rule must add a default and a
test.

## Migration

New `xp_ledger` table and a scoring-rules section in the configuration file.

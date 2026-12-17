# Quest completion and verification

Status: Proposed

## Context

Brief §8.2 says an opportunity has independently verifiable completion
conditions, that progress derives from satisfied conditions, that merging a pull
request does not prove a production runtime changed, and that a completed
opportunity must be supported by evidence. §9.4 and §19 require awards to be
idempotent and transactional with their supporting accomplishment. The simulator
currently emits `jvm_version` as `{build, target, runtime}`.

## Decision

**Conditions are data, per category.** Each category defines an ordered list of
named conditions, evaluated against derived state:
- `dependency_upgrade`: `resolved_at_target` (the inventory shows a version at
  or above the approved target).
- `static_analysis_finding`: `finding_resolved` (the finding is absent from a
  known, complete observation and the anti-abuse checks in the net-improvement
  record pass).
- `jvm_migration`: `build_at_target`, `compile_target_at_target` and
  `runtime_at_target`. All three are required in the first slice. Further
  conditions from the brief (passing CI tests, verified deployment) are added
  when the collectors that observe them exist; a category's condition list may
  grow without changing the completion rule.

**Evidence.** A condition is satisfied only by an observation that is `known`
(current), complete, of the right kind and observed after the quest was
discovered. The satisfying observation's id is stored with the condition. A
condition is never satisfied by absence of data, by a stale observation, or by a
quest merely disappearing.

**Progress and completion.** A quest with some conditions satisfied is
`partially_satisfied` and shows `satisfied / total`. It becomes `completed`
when every condition is satisfied by evidence that is simultaneously current.
Satisfied conditions that later regress (for example the runtime falls back)
return the quest to `partially_satisfied` or `available` until completion has
been recorded; after completion nothing is revoked, and a regression is a new
quest (see the net-improvement record).

**No partial XP.** XP is awarded once, at completion. Partial progress is
presented but earns nothing, so there is nothing to claw back.

**Completion event.** Completion produces one verified engineering event whose
id is derived from the opportunity id and its completion generation. The XP
ledger rejects a second award with the same event id, so replays, collector
retries and restarts cannot duplicate awards. Recording the event, marking the
quest completed and appending the ledger entry happen in one transaction.

**Event time.** The completion's timestamp is the observation time of the
evidence that satisfied the last condition, not the processing time, so a
late-processed backlog is attributed to the correct season and owning guild
(via `ownerAt`).

Alternatives rejected: awarding XP per satisfied condition (invites gaming and
needs reversal); treating a merged pull request as completion (forbidden by
§8.2); processing-time timestamps (makes replays non-deterministic).

## Consequences

Completion logic is a pure function of observations, so it is fully testable
with simulated data, including Scenario A (verified completion awards once and
re-processing does not duplicate) and Scenario D (a collector failure awards
nothing). Real-world JVM migrations will take longer to complete than a naive
"build JVM changed" rule, deliberately. The category condition lists are a
contract that collectors and policy must keep aligned.

## Migration

New `opportunity_condition` and `engineering_event` tables. No existing data
changes.

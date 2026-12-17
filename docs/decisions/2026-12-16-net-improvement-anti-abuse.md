# Minimal net-improvement rule against gaming

Status: Proposed

## Context

Brief §9.5 lists behaviours the game must discourage: introducing problems then
fixing them, repeatedly removing and reintroducing dependencies, unnecessary
intermediate upgrades, suppressing findings, claiming the same vulnerability
repeatedly, bypassing quality gates and changing scanner configuration. It asks
the scoring engine to recognise net improvement and keep enough history to
prevent straightforward duplicate rewards. Principle 12 says the game must not
encourage unsafe upgrades or bypassing quality controls. A complete anti-abuse
system is large; the first slice needs a small rule that is easy to explain.

## Decision

Pay only for **net improvement beyond a per-subject high-water mark**, and make
suppression indistinguishable from nothing.

**High-water marks.** For each project and subject the ledger already records
what has been paid. A subject is a dependency name, the JVM, or a finding
identity. A completion pays only if it reaches a level beyond everything
previously paid for that subject:
- Dependencies: the mark is the highest version a completed
  `dependency_upgrade` has been paid for. Regressing and re-upgrading to a
  version at or below the mark earns nothing. Removing a dependency and adding it
  back creates no new reward for it.
- JVM: the mark is the highest major version paid.
- Findings: each finding id pays at most once, ever. A finding that reappears
  under the same id earns nothing when fixed again.

**No payment for intermediate steps.** Quests are "reach the approved target",
so moving from 2.7 to 3.1 on the way to 3.3 completes nothing and pays nothing.

**Suppression is not remediation.** A finding disappears as a fix only when the
latest known, complete observation shows it gone *and* the observation's
analysis fingerprint is unchanged *and* its status is not `suppressed` or
`accepted`. A finding that vanishes while the analysis fingerprint changed, or
that is marked suppressed or accepted, leaves the quest `unverifiable`, never
completed. This requires collectors to report an analysis fingerprint (a hash of
scanner version and rule configuration) and a finding status. The simulator will
be extended to produce both, including suppressions and configuration changes,
so the rule is exercised.

**Deliberately out of scope for the first slice:** detecting quality-gate
bypass, new-but-similar findings (same rule, same file, new id), and vulnerability
re-claiming (vulnerabilities are not yet a quest category). These are recorded
as known gaps, not silently ignored.

**Audit.** Every decision not to pay is observable: the quest records the reason
(`below_high_water_mark`, `suppressed`, `analysis_changed`) and the ledger is
append-only, so a human reviewing a disputed case can see why.

Alternatives rejected: cooldown windows (arbitrary and still gameable);
pay-and-claw-back (needs reversal machinery and surprises people); cross-project
duplicate detection (unclear and unnecessary in the slice).

## Consequences

Simple enough to explain to teams in one sentence: you are paid once for getting
somewhere new. Legitimate re-work is not rewarded, for example a dependency
rolled back for a real incident and upgraded again, which is acceptable and
consistent with the brief's net-improvement wording. The collector payload
contracts gain `status` and an analysis fingerprint for findings.

## Migration

A high-water-mark query over the ledger (no new table); simulator payloads
extended.

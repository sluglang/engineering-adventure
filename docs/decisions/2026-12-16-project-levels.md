# Project levels

Status: Accepted

## Context

Brief §9.6 says projects may progress through levels as they accumulate
lifetime XP, that levels are permanent indicators of historical accomplishment
rather than of current health, that thresholds and titles are configurable, and
that levelling must not affect scoring rules or the value of opportunities. §13
says levels must not affect health calculations. The brief gives no thresholds
or titles. They need a starting point that can be balanced once the game is
played.

## Decision

A project's level is derived from its lifetime XP (the sum of its ledger
entries) and a configured ladder. It is never stored. A project is at the
highest level whose threshold it has reached, so a negative adjustment can lower
a level but nothing else can.

The ladder lives in the policy file under `[levels]` as two parallel lists:
`thresholds` (XP, starting at 0 and strictly increasing) and `titles` (one
non-empty name each). An invalid ladder fails loudly at load, like the rest of
the policy. Initial values, chosen against the shipped scoring so that one
minor dependency upgrade is 15 XP and a JVM migration is 200 XP:

| Level | Title | Lifetime XP |
|---|---|---|
| 1 | Novice | 0 |
| 2 | Apprentice | 50 |
| 3 | Journeyman | 150 |
| 4 | Adept | 350 |
| 5 | Expert | 700 |
| 6 | Master | 1,200 |
| 7 | Grandmaster | 2,000 |
| 8 | Legend | 3,500 |

The thresholds grow roughly geometrically, so early levels arrive from a few
upgrades and the top is a long-term mark. They are provisional and expected to
change after play-testing.

Levels are display only. Nothing in discovery, completion, scoring, seasons or
engineering state reads them. Level-up celebrations (brief §14) are not part of
this decision.

## Consequences

Changing the ladder re-labels every project immediately and rewrites no history.
Two installations with different ladders show different levels for the same XP,
which is intended. The ladder is not versioned with the scoring rules, because a
level is a view of XP, not a recorded result; if levels ever need to be
awarded as events (for celebrations), that needs its own record.

## Migration

None. The shipped `assets/policy/default.toml` gains a `[levels]` section; a
policy file without one is now invalid and must add it.

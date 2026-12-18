# Project achievements

Status: Proposed

## Context

Brief §14.1 says achievements recognise permanent or significant project
accomplishments, that projects keep them when ownership changes (and Scenario
E checks this), and that achievements are collectible. §8 and §13 say
achievements must not affect health calculations, and §12 says a new season
does not reset them. Milestone 3 lists "initial project achievements" and
nothing implements them yet. The brief names five examples but defines none
precisely:

- Zen Master (no outstanding actionable opportunities, on complete and current
  observations).
- The Immortal (sustained excellent health).
- Legacy Slayer (elimination of unsupported technology).
- The Renaissance (a completed modernisation campaign).
- The Leviathan's Bane (taking part in a completed expedition).

Two of those depend on things that do not exist yet (expeditions), and one
depends on "excellent health", which the no-composite-health-score record
deliberately refuses to define as a single number.

## Decision

**An achievement is an award, recorded once.** A new append-only table
`achievement_award` holds `project_id`, `achievement` (a stable id such as
`zen-master`), `guild_id` (the owner when it was earned, as the XP ledger does),
`season_id`, `awarded_at` and `evidence` (JSON naming the quests, events and
observations that justified it). `(project_id, achievement)` is unique, so each
project earns each achievement at most once and re-evaluating is harmless. Rows
cannot be updated or deleted, enforced by triggers like the ledger. Awards are
permanent: nothing that later happens (new quests, stale data, an ownership
transfer, a season closing) removes one. A mistaken award would need its own
compensating mechanism, which this record does not provide (see Consequences).

**Definitions live in code; the facts they need live in the policy file.** A
definition is a title, a one-line description, art, and a function from
(project, derived state, history, policy) to "earned, with this evidence" or
not. Evaluation is part of `completion.cycle`, after settling and discovery, in
the same atomic unit, using the clock the rest of the cycle uses (simulated in
demo, real in live). It reads only derived state and recorded history, never
cached results.

**Achievements never feed back.** They give no XP, change no quest value, appear
in no health or state calculation and are not read by discovery, completion,
promotions or levels. They are a record, like levels.

**The initial set is two achievements:**

1. *Zen Master.* Earned when all of the following hold at evaluation time:
   every one of the project's three aspects (dependencies, JVM, static analysis
   findings) is `known` or declared `not_applicable`; at least one is `known`
   (declaring everything not applicable cannot earn it); and the project has no
   quest in `available`, `partially_satisfied` or `unverifiable` status. A stale,
   unknown or unavailable aspect blocks it, so absence of data is never read as
   absence of work. It is earned the first time the condition holds and is kept
   afterwards even if new quests appear. Whether a project is clean *now* is
   already visible from its quests and state.
2. *Legacy Slayer.* Earned when a quest the project completed started from
   legacy technology and, at evaluation time, no legacy technology remains in
   the latest known observations. "Legacy" is policy data: the policy file gains
   an optional `[legacy]` section with `jvm_below` (a Java major version; the
   shipped default is 17, so anything older than the previous LTS counts) and an
   optional `legacy_below` version on a dependency entry. A quest started from
   legacy technology if its recorded `current_value` was below those limits.
   Because "no legacy remains" needs trustworthy data, it can be awarded in a
   later cycle than the completion; the evidence names the completed quest.

**Deferred, each to its own record or slice:**

- *The Immortal.* Needs a definition of "excellent" that does not amount to a
  composite score, and a window over which data stayed fresh, which the current
  history does not record. Proposed approach when revisited: the Zen Master
  condition held continuously over a configured window, derived from quest
  intervals and observation gaps.
- *The Renaissance* and *The Leviathan's Bane.* Need expeditions (Milestone 6).
  The award table and the registry are built so these are added as definitions,
  not as schema changes.

**Where they appear.** The project Character Sheet lists a project's
achievements with date, guild at the time and a link to the evidence. Each award
adds an entry to the activity feed. The Trophy Cabinet and Hall of Fame pages
(later slices) read the same table. No page ranks projects or guilds by number
of achievements, in the spirit of §14.4.

## Consequences

Achievements are explainable (evidence is stored), idempotent, and survive
ownership changes because they belong to the project; historical guild
attribution is kept by `guild_id`. Changing a policy limit changes only future
awards: nothing is revoked, so an installation that tightens `jvm_below` will not
retroactively un-slay anything. Achievements depend on data being current, so a
project with a failing collector earns nothing new, which matches Scenario D.

Two limits are intended. There is no revocation or manual award in this slice;
if a Game Master needs to correct a mistaken award, or grant one by hand (brief
§14.3 allows Game Master recognition), that needs an audited append-only
mechanism and its own record. And two achievements is a thin initial set; the
five-name list in the brief is a starting point, and further ones (for example
for a first completed quest) are new definitions, not new architecture.

Code, tests and documentation to keep aligned: the migration, a new
`game/achievement.slug` with the registry, `completion.cycle`, the activity
feed, the project page, the policy file and its reader, AGENTS.md and the README.

## Migration

A new migration (version 11) adds `achievement_award` and its triggers.
`assets/policy/default.toml` gains an optional `[legacy]` section; a policy file
without one means nothing is legacy, so Legacy Slayer is never earned and no
existing policy file becomes invalid. Existing databases earn achievements the
next time their projects are evaluated.

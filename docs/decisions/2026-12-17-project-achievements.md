# Project achievements

Status: Accepted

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

**An achievement is an award, and a project can earn the same one again.** A
new append-only table `achievement_award` holds `project_id`, `achievement` (a
stable id such as `zen-master`), `guild_id` (the owner when it was earned, as
the XP ledger does), `season_id`, `awarded_at` and `evidence` (JSON naming the
quests, events and observations that justified it). There is no uniqueness on
`(project, achievement)`; each award is its own occurrence, and idempotence
comes from the rules below. Rows cannot be updated or deleted, enforced by
triggers like the ledger. Awards are permanent history: nothing that later
happens (new quests, stale data, an ownership transfer, a season closing)
removes one. A mistaken award would need its own compensating mechanism, which
this record does not provide (see Consequences).

Definitions come in two kinds:

- *State achievements* (Zen Master) describe a condition a project can be in. An
  award starts a stretch of holding it. A second append-only table,
  `achievement_lapse` (`award_id` unique, `lapsed_at`, `evidence`), records when
  that stretch ended. A project may hold at most one un-lapsed award of a given
  state achievement, so evaluating twice changes nothing, and it can earn the
  achievement again only after a lapse. A state achievement is not awarded the
  moment its condition is first true: the condition must have held *steadily*
  for a configured period (below).
- *Event achievements* (Legacy Slayer and the others below) are earned by
  something that happened and never lapse. Each is earned again only by a fresh
  occurrence of that event; some are limited to once per season.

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

**The initial set is six achievements:**

1. *Zen Master* (state). Earned when all of the following hold at evaluation
   time: every one of the project's three aspects (dependencies, JVM, static
   analysis findings) is `known` or declared `not_applicable`; at least one is
   `known` (declaring everything not applicable cannot earn it); and the project
   has no quest in `available`, `partially_satisfied` or `unverifiable` status.
   A stale, unknown or unavailable aspect blocks it, so absence of data is never
   read as absence of work. It lapses only on positive evidence of work: a quest
   in `available` or `partially_satisfied` status. Stale or missing data, or a
   quest becoming `unverifiable`, neither earns nor lapses it, so a collector
   outage cannot make an achievement flap and be earned twice. When it lapses
   and the project later meets the condition again, and has held it steadily for
   the period below, it earns Zen Master again.

   *Steady state.* The condition must have held across the whole period
   `[achievements] zen_hold_days` (default 14, configurable) ending at
   evaluation time, derived from recorded history rather than from a stored
   marker: no quest of the project was open (in any of the statuses above) at
   any moment in the window, using each quest's discovery time and the time it
   was closed; and every aspect that is not declared not applicable was `known`
   throughout, meaning its observations never went longer than the aspect's
   freshness limit apart and reach back to the start of the window. A project
   too young to have a full window of history cannot earn it. The award's time is
   the evaluation time, and its evidence records the window.
2. *Legacy Slayer* (event). Earned when, since its last Legacy Slayer award (or
   ever, if none), the project completed a quest that started from legacy
   technology and, at evaluation time, no legacy technology remains in the
   latest known observations. "Legacy" is policy data: the policy file gains
   an optional `[legacy]` section with `jvm_below` (a Java major version; the
   shipped default is 17, so anything older than the previous LTS counts) and an
   optional `legacy_below` version on a dependency entry. A quest started from
   legacy technology if the latest observation at or before its discovery was
   below those limits. (The quest's own `current_value` is rewritten as the
   project moves, so it cannot say where the work began.) Only completions that
   paid XP count towards this and every other event achievement, so regressing
   and repeating an improvement, which the net-improvement record pays nothing
   for, cannot earn one again.
   Because "no legacy remains" needs trustworthy data, it can be awarded in a
   later cycle than the completion; the evidence names the completed quest.
   `jvm_below` is configurable in the policy; 17 is the starting value.
3. *First Steps* (event). The project's first verified completion. By nature it
   happens once.
4. *Giant Slayer* (event). Completing a quest worth at least
   `[achievements] big_quest_xp` base XP (default 50, so a major dependency
   upgrade, a critical finding or a JVM migration under the shipped scoring).
   Once per season.
5. *Opportunist* (event). Completing a quest that received promotional bonus XP.
   Once per season.
6. *Well Rounded* (event). Completing at least one quest in each of the three
   categories (dependency upgrade, JVM migration, static analysis finding) in the
   same season. Once per season.

   "Once per season" means no earlier award of that achievement carries the same
   `season_id`; where no season is open the awards share one unnumbered bucket.
   None of these gives XP or is ranked, like the rest.

**Deferred, each to its own record or slice:**

- *The Immortal.* Needs a definition of "excellent" that does not amount to a
  composite score. Proposed approach when revisited: a Zen Master award that has
  stayed un-lapsed for a further, longer window, which the award and lapse
  tables make derivable.
- *The Renaissance* and *The Leviathan's Bane.* Need expeditions (Milestone 6).
  The award table and the registry are built so these are added as definitions,
  not as schema changes.

**Where they appear.** The project Character Sheet lists a project's
achievements with date, guild at the time and a link to the evidence. Each award
adds an entry to the activity feed; a lapse does not, and is shown only on the
Character Sheet as the end of a stretch. The sheet shows how many times a
project has earned each achievement, each date, and whether a state achievement
is held now. The Trophy Cabinet and Hall of Fame pages
(later slices) read the same table. No page ranks projects or guilds by number
of achievements, in the spirit of §14.4.

## Consequences

Achievements are explainable (evidence is stored), idempotent, repeatable, and
survive ownership changes because they belong to the project; historical guild
attribution is kept by `guild_id`. A project whose dependencies keep falling behind and being brought up to date
may earn Zen Master repeatedly. That is intended, since each occurrence follows
real work and a steady period. Counts are shown as history and never ranked. The
steady-state period is the only brake; a minimum gap between awards was
considered and is deliberately not included until play shows churn.
Changing a policy limit changes only future
awards: nothing is revoked, so an installation that tightens `jvm_below` will not
retroactively un-slay anything. Achievements depend on data being current, so a
project with a failing collector earns nothing new, which matches Scenario D.

Two limits are intended. There is no revocation or manual award in this slice;
if a Game Master needs to correct a mistaken award, or grant one by hand (brief
§14.3 allows Game Master recognition), that needs an audited append-only
mechanism and its own record. And the set is small; the brief's list is a
starting point, and further achievements are new definitions, not new
architecture.

The steady-state check treats a closed quest's last-update time as when it was
closed. This was checked against the code: a completed, withdrawn or superseded
quest is written only at the moment it closes, and the one later write, discovery
reviving a withdrawn quest, reopens it, which makes the check stricter rather
than looser. No explicit closing time is needed. A declaration of not applicable
has no history, so a currently declared aspect is treated as exempt across the
whole window. In the demo, the simulated clock compresses time, so `zen_hold_days` may
need a smaller value in the demo configuration for the achievement to appear.

Code, tests and documentation to keep aligned: the migration, a new
`game/achievement.slug` with the registry, `completion.cycle`, the activity
feed, the project page, the policy file and its reader, AGENTS.md and the README.

## Migration

A new migration (version 11) adds `achievement_award`, `achievement_lapse` and
their triggers.
`assets/policy/default.toml` gains an optional `[legacy]` section and an optional
`[achievements]` section (`zen_hold_days`, `big_quest_xp`). A policy file without
`[legacy]` means nothing is legacy, so Legacy Slayer is never earned, and one
without `[achievements]` uses the defaults, so no existing policy file becomes
invalid. Existing databases earn achievements the
next time their projects are evaluated.

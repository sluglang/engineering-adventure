# Expeditions and boss battles

Status: Accepted

## Context

Brief §11 describes expeditions: collaborative campaigns across projects and
guilds, with a name and objective, a narrative and artwork, eligibility
criteria, participating projects and guilds, start and end dates, completion
conditions, collective progress, milestones, rewards and collectible
achievements. Major ones may be presented as boss battles. Progress and boss
health must be derived from verified engineering accomplishments, the emphasis
is collaboration rather than competition, campaign rewards must be allocated to
projects by explicit rules so that projects (not guilds or people) earn XP, and
the fantasy must never obscure the engineering objective. §14.1 defines two
achievements that depend on expeditions: The Renaissance and The Leviathan's
Bane, deferred by the achievements record until this one.

Promotions already solve a neighbouring problem: they are data, they select
quests by category, scoring rule, subject, project and guild, and they judge on
event time. Seasons, the ledger and achievements are built on recorded events
and derived views, never on stored counters.

## Decision

**An expedition is data, created by the Game Master.** A new `expedition` table
holds: id; name; a plain-language `objective` (required, shown first and never
replaced by the story); an optional `narrative`; optional `art`; an optional
`boss` name for a boss battle; start and end (epoch milliseconds, end
exclusive); the `unit` of progress (`quests` or `projects`); the `goal` (a whole
number of that unit); `milestones` (named percentages of the goal); eligibility
filters; and `created_at` and `cancelled_at`. Once created it cannot be edited,
only cancelled, as with promotions, so history is never rewritten.

**Eligibility reuses the promotion filters.** An expedition lists categories,
scoring rules, subjects (a trailing `*` is a prefix), projects and guilds; each
empty list means "any". The matching function is the promotion one, extracted
into a small shared module rather than copied. There is no sign-up: every
project with a matching quest is eligible, and a project *participates* once it
has contributed.

**Progress is derived, never stored.** It is a query over recorded completion
events. A completion counts when its quest matches the filters, its event time
falls inside the window, and it paid XP (a zero-value repeat after a regression,
see the net-improvement record, contributes nothing). With unit `quests`,
progress is the number of distinct qualifying quests completed; with `projects`,
the number of distinct projects with at least one. Boss health is
`goal - progress`, floored at zero; the boss is defeated when it reaches zero.
A milestone is reached when progress reaches its percentage of the goal, and its
date is the event time of the completion that crossed it, derived by ordering
the events. Because the figures are derived, an event that arrives late with an
earlier event time lands in the right place, like seasons.

**States are derived too:** upcoming, running, completed (goal reached inside
the window, dated by the completing event), ended without completing, and
cancelled. A cancelled expedition keeps its derived history.

**Collaboration among projects, competition among guilds, never individuals.**
Guilds compete, as they do for seasonal XP, so an expedition page may rank the
participating guilds by what their projects contributed (in the unit of the
expedition, attributed to the guild that owned the project at the time, as the
ledger does) and shows the projects behind each. Ranking is by guild only:
projects are listed alphabetically within a guild, no individual is named as a
contributor, and nothing anywhere ranks or counts people. Progress and the boss
are collective: every guild's contribution moves the same bar.

**Two achievements are defined, both event achievements earned once per
expedition per project** (recorded with the expedition in the evidence, so
re-evaluation is idempotent) when an expedition completes:

- *The Leviathan's Bane*: every project that contributed to the completed
  expedition.
- *The Renaissance*: every contributing project that has also finished its own
  part, meaning no eligible quest of its own remains open when it is judged. It
  is judged on each cycle until the expedition ends, so a project that finishes
  its part after the goal is reached but before the end date still earns it.

Both are awarded at evaluation time, stamped with the owning guild at the
completing event's time for Leviathan's Bane and at evaluation time for The
Renaissance, as the achievements record specifies for each kind. They give no XP.

**Rewards are allocated by explicit rules, in a second slice.** The brief's rule
that projects earn XP, never the campaign, means a reward pool must be divided
by a stated rule. The proposed rules, one per expedition and recorded on it, are
`equal_share` (the pool divided equally among contributing projects) and
`proportional` (divided in proportion to contributed units), both rounding half
up with the remainder given deterministically by project id, paid once when the
expedition completes. The payout needs a new kind of engineering event and a new
ledger entry kind, which means rebuilding the two tables whose CHECK constraints
list the allowed kinds. That is a larger, riskier migration and is deliberately
not part of the first slice. Campaign XP is not eligible for promotions.

**Slice order.** (1) the table, derivation, pages, the Office (create with a
preview, cancel) and the two achievements; (2) XP rewards under the allocation
rules above, with their own migration.

**Where it appears.** `/expeditions` lists running, upcoming and finished
expeditions; `/expeditions/:id` shows the objective, then the narrative and art,
the boss health bar for boss battles, milestones with dates, participating guilds
and projects, and the reward once slice 2 exists. Adventure Headquarters shows
running expeditions' progress. The demo seeds two: "The Java Renaissance" (JVM
migrations, unit `projects`, a boss "The Legacy Runtime Leviathan") and "The
Great Spring Migration" (Spring dependency upgrades, unit `quests`).

## Consequences

Expedition views are computed per request from events and quests, which is fine
at this scale and keeps them honest; if it becomes slow it can be cached and
rebuilt, never made authoritative. Because eligibility and counting reuse the
promotion and net-improvement rules, a quest earns the same recognition
wherever it is shown. Cancelling, or a later correction that withdraws an
award, can lower derived progress, and the achievements already recorded stay,
as they are permanent history.

Code, tests and documentation to keep aligned: migration 13 (`expedition`), a
shared filter module extracted from promotions, `game/expedition.slug`, the
achievement definitions, the Office operations and page, the public pages and
navigation (the Expeditions placeholder is replaced), the simulator seeding,
AGENTS.md and README.

## Migration

One new table, no change to existing ones in the first slice. The Expeditions
placeholder page is replaced. Existing databases start with none. The second
slice will include its own migration and a record update.

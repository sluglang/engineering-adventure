# Promotions, Bonus XP and the Trading Post

Status: Proposed

## Context

Brief §10 defines promotions as temporary incentives that raise the XP for
selected improvements, applied as the single best eligible promotion, with base
and promotional XP kept separate, a documented rounding policy, deterministic
and auditable results, and any grace period explicitly configured (never
inferred). §9.2 and Scenarios B and C define Bonus XP and Claimable XP for open
quests and what happens when a promotion expires. The ledger already has
`promo_xp` and `promotions` columns. The brief does not say where promotions are
stored, how "best" is decided, or what an eligibility rule can match.

## Decision

**Promotions are data, in a `promotion` table**, like seasons: created by a Game
Master through an API (and later the Game Master's Office), never inferred, and
auditable. Fields: id, name, blurb (the flyer copy), cadence (`weekly`,
`monthly` or `special`), theme, art (the key of a bundled illustration),
`starts_at`, `ends_at` (end exclusive), `grace_hours` (default 0), a reward
(`multiplier` such as 2.0, or `fixed_bonus` XP, exactly one), eligibility
filters, and `cancelled_at`. Filters are lists, and an empty list means "any":
categories, rules (for example `jvm.lts_migration`), subjects (an exact name, or
a prefix ending in `*`, for example `org.springframework*`), projects and
guilds. A promotion is never edited once it has started; it can only be
cancelled, which ends it at that moment.

**When a promotion applies.** A completion earns a promotion if the completion
event time (the evidence observation time, as for seasons) lies in
`[starts_at, ends_at + grace_hours)` and the quest, project and the guild that
owned the project at that time match its filters. Being discovered before or
during the promotion does not matter; this is the "work already underway" case,
and only `grace_hours` extends it.

**Bonus.** For a multiplier, bonus = round half up of `base * (multiplier - 1)`.
For a fixed bonus, bonus = the stated XP. A quest with 0 base XP (ground already
paid for, see net improvement) gets no bonus, so a promotion can never pay for
work already rewarded.

**Single best promotion.** Among eligible promotions the one with the largest
bonus for that quest wins; ties go to the earliest `starts_at`, then the lowest
id. Promotions never stack. The ledger entry records `promo_xp` and the winning
promotion id and its terms (`promotions` JSON), so the result is reproducible
without the promotion row.

**Open quests.** Bonus XP and Claimable XP are computed on read for quests that
are open (available or partially satisfied), using the promotions active at the
current time, with the same winner rule. When a promotion ends or is cancelled
the Bonus disappears and base Potential XP is unchanged (Scenario C). Awards
already in the ledger are never touched.

**Trading Post.** `/trading-post` shows current and upcoming promotions grouped
by cadence, a countdown, and a regular-versus-promotional reward comparison. A
guild flyer (`/trading-post/guild/:id`, linked from Guild HQ) lists the guild's
open quests that currently qualify and the additional XP available. Illustrations
are bundled SVG, in keeping with the no-CDN rule.

## Consequences

Scenarios B and C become ledger and query facts that tests state directly. A
promotion's effect can be previewed before it starts by evaluating it against
open quests, which also serves the administrator preview in §15. Because
promotions are data, live mode needs a Game Master path to create them; until
the Game Master's Office exists, creation is an API used by seeding code and
tests. The demo creates a small calendar of promotions in simulated time.

Alternatives considered: promotions in the policy file (simple, but TOML has no
arrays of tables here, they cannot be created or cancelled at runtime, and
simulated time needs data); stacking all eligible promotions (rejected by the
brief); applying the multiplier to discovery time (rewards rushing).

## Migration

Migration 9 adds the `promotion` table. No existing rows change.

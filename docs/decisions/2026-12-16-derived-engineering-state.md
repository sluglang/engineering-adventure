# Engineering state is derived, with explicit statuses

Status: Accepted

## Context

The brief (§6.2, principle 10) requires missing, stale or failed data never to
be shown as healthy, a collection failure never to erase the last observed
state, and five distinct conditions: known and current, known but stale,
unknown, unavailable, and not applicable.

## Decision

Compute state on demand from observations and collection runs and store
nothing derived. Statuses: `known` (latest observation within its freshness
limit), `stale` (older), `unknown` (never observed), `unavailable` (never
observed and the latest attempt failed) and `not_applicable`. Age uses the
observation time. A failed run is reported alongside the status
(`lastRunFailed`) and neither changes it nor refreshes an old observation. The
observation's `complete` flag is passed through so consumers can refuse
partial data. Not-applicable is declared explicitly by a Game Master, with a
required reason, and never inferred; it wins over every other status and
leaves stored observations in place.

Freshness limits are configuration, not code: `[intelligence.freshness]` in
`slug.toml`, in hours, with a default and per-kind overrides. Invalid values
fail at startup. The shipped values (168 hours by default; 24 for builds and
vulnerabilities; 48 for deployments, pull requests, revisions and quality
gates; 72 for static analysis) are initial defaults for simulation, not policy.

## Consequences

State can never drift from its sources. Opportunity discovery and health must
treat `stale`, `unknown`, `unavailable` and incomplete data as unverifiable
rather than as completion or health. Without a declaration, an aspect that
does not apply shows as `unknown`.

## Migration

None.

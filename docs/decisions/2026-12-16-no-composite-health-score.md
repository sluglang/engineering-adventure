# No composite engineering health score yet

Status: Accepted

## Context

Brief §13 defines engineering health as separate from XP, with dimensions
(dependency freshness, code quality, security, platform modernization), and says
the first implementation should prioritise accurate individual attributes over
inventing an arbitrary composite health percentage. Portfolio health
aggregation needs documented weighting and completeness rules, which the brief
does not give.

## Decision

No composite or portfolio health score is computed or shown. Health is presented
as individual, explainable attributes: per-aspect state and freshness
(known, stale, unknown, unavailable, not applicable), the current dependency
inventory against approved targets, Java levels and finding counts. Unknown and
not-applicable aspects are shown as such, never counted as healthy.

A composite score will be introduced only with its own record that documents
weights, configurability and completeness rules.

## Consequences

Guild and organisation pages show XP and Potential XP but no health rating. Nothing
here blocks adding health dimensions as further attributes later.

## Migration

None.

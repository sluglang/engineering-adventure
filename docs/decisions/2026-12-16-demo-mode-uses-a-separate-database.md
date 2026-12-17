# Demo mode runs against a separate database

Status: Accepted

## Context

The brief (§7.7, Scenario H) requires a simulated engineering organization,
clearly identified and isolated from real data, that starts with no
credentials and persists across restarts. Observations and collection runs
carry an `origin`, but guilds, projects, ownership and declarations do not, so
simulated projects would otherwise mix with real ones.

## Decision

Demo mode is a run mode, `adventure.mode = demo`, with its own database file
(default `adventure-demo.db`). The default mode is `live` with
`adventure.db`. The simulator only runs in demo mode and refuses to write to a
database not marked as a demo database. Isolation is by database, so domain
tables do not gain an `origin` column and the interface does not filter by
origin. Observation and collection-run `origin` stays as defence in depth, and
everything in a demo database is `simulated`.

## Consequences

Isolation is total and needs no per-query filtering. The same database also
serves automated tests and demonstrations. Real and simulated data cannot be
shown side by side, which the brief does not require. The mode of a database
must be recorded in it, and the application must refuse to start in a mode that
disagrees with it.

## Migration

None.

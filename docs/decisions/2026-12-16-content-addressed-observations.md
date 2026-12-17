# Content-addressed observation identity

Status: Accepted

## Context

Observations must be independently identifiable and safe to ingest more than
once (brief §6.1, §19): collector retries, restarts and replays must not
create duplicates or, later, duplicate awards.

## Decision

An observation's id is the SHA-256 of its canonical content: project,
collector, kind, origin, observation time, revision, completeness and payload.
Canonical JSON is `slug.fmt.json`'s `stringify`, which sorts map keys. The
collection time is deliberately excluded because a retry collects the same
fact later. Ingestion uses `INSERT OR IGNORE`, so the first stored collection
time wins. Observations are immutable; kind and origin are validated on
ingestion.

## Consequences

Re-ingesting is a no-op and reports `inserted: false`. A fact re-observed at a
new time, with a new revision, or with different completeness is a new
observation. Any change to the identity inputs changes every id, so it needs a
migration and a new decision record.

## Migration

None.

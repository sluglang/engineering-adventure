# Project ownership as time intervals

Status: Accepted

## Context

The brief (§5.3) requires ownership to be historically traceable: a project
keeps its identity and lifetime XP when it changes guild, past awards stay
attributed to the guild that earned them, and future awards go to the new
owner.

## Decision

Store ownership as rows in `project_ownership`, each an interval
`[from_at, to_at)` with the open row (`to_at` null) being the current owner. A
partial unique index allows only one open row per project. A transfer closes
the open row and opens a new one in one transaction and never touches the
`project` row. `ownerAt(project, time)` answers which guild owned a project at
a moment; awards will use it to attribute XP. Times are epoch milliseconds
supplied by the caller, so a simulator can drive a deterministic clock.

## Consequences

Attribution by time is a single query and history is never overwritten.
Transfers cannot predate the current ownership or target the current owner.
The XP ledger (Milestone 3) must record the owning guild at award time using
`ownerAt` rather than reading the current owner later.

## Migration

None.

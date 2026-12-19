# Guild and project management in the Office

Status: Proposed

## Context

Guilds and projects exist only through the seed (demo) or code. A real
installation needs the Game Master to create them, correct their details,
transfer projects between guilds, and take retired ones out of view, without
losing history. The brief (§5.3, Scenario E) requires that a transfer keeps the
project's identity, lifetime XP and achievements, keeps past attribution with
the guild that earned it, and sends future rewards to the new owner. The
ownership record already covers transfers as intervals; this record covers
everything around them. Every change is made in the Office and audited (see the
Game Master access record).

## Decision

**Create.** The Game Master creates a guild (name, description, motto) and a
project (name, description, owning guild). Identities are generated slugs of the
name, with a numeric suffix on collision, and never change after creation, so
links and history stay stable. A guild name must be unique, case-insensitively.
A new project's first ownership interval starts at creation time.

**Edit.** Names, descriptions and mottos can be corrected at any time. They are
display data: history shows the current name, as people and expeditions already
do. The identity does not change.

**Transfer.** A project is moved to another guild with `transferProject`, with a
transfer date that defaults to now and may be earlier than now but not before the
current ownership began. The Office shows what the transfer changes before it is
confirmed: the project's lifetime XP and achievements stay with it, past XP stays
with the old guild, and later completions count for the new one. Nothing is
recalculated, since attribution is already by time. A back-dated transfer is
refused if any XP or achievement was recorded for the project after that date,
because past attribution is never rewritten. The refusal names the earliest
such record.

**Retire, not delete.** A guild or project is never deleted. Retiring sets a
`retired_at` and:

- hides it from listings, the quest board, potential XP, nav counts and
  directories, and stops quest discovery for it;
- keeps its pages reachable by direct link, marked as retired, with its XP,
  achievements and history intact, and keeps its past contribution in season
  standings, expeditions and the Hall of Fame;
- can be reversed (reinstate), which resumes discovery from the next
  observations;
- for a guild, requires that it has no current projects and no current members,
  so nothing is left owned by a retired guild.

**Data model.** Migration 14 adds nullable `retired_at` to `guild` and `project`.
No existing row changes. A query that lists "live" guilds or projects filters on
it. Ownership, ledger, awards, observations and events are untouched.

**What is not included.** Merging two projects, splitting one, and renaming an
identity are out of scope. A merge would rewrite history, which the append-only
design rules out. If two projects turn out to be one, retire one and let the
other carry on.

## Consequences

The app becomes usable without touching the database. Retiring keeps every
historical figure explainable. Every listing function in `portfolio` and its
callers (14 call sites) needs to choose between "live" and "all". The default
becomes live, with history views passing the explicit all. The demo seed keeps
working because it creates through the same functions.

## Migration

Migration 14 only adds columns. Existing databases keep all rows live.

## Open questions for the user

1. Should a guild name be freely editable, or only by retiring and creating
   anew? Recommendation: editable, as it is display data.
2. May a back-dated transfer be allowed at all, given the refusal rule above?
   Recommendation: yes, only when no XP or achievement exists after the date.
3. Should retiring a project be allowed while it has open quests? Recommendation:
   yes; they are withdrawn with the reason "project retired".

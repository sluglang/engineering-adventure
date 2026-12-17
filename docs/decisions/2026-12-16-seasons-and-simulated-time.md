# Seasons, event time and the demo clock

Status: Proposed

## Context

Brief §12 describes seasons as bounded competition periods with start and end
dates; closing one preserves its results and starting another does not reset
lifetime XP. The ledger records the season of every award. The simulator's clock
is currently supplied by the caller, and the demo database is built once with 60
ticks of history ending at the real current time. Scenario H wants "simulated
engineering improvements produce genuine game events" in the demo.

## Decision

**Seasons are data.** A `season` table holds an id, name, theme, start and end
(epoch milliseconds, end exclusive) and a status. Seasons must not overlap. A
Game Master creates them (in live mode, through administration or the
configuration file as it is built); the application never invents one. An
award's season is the season that contains the event time. An event outside any
season is recorded with no season: it counts towards lifetime XP and no
season. Closing a season marks it closed and changes nothing in the ledger.

**Event time, not processing time.** Season and owning-guild attribution use the
completion event's time (see the completion record), so replays and late
processing land in the right place.

**The demo uses simulated time.** In demo mode the clock is the simulator's
clock, stored in the database as the time of the last tick. At first start the
simulator anchors its history so that it ends at the real current time and
creates "Season I" starting at the history's start with a fixed length (30
days). From then on, while the demo runs, a background task advances the
simulated clock by one tick (6 simulated hours by default) every
`simulator.tick_seconds` (default 10 real seconds), running the normal
observation, completion and award path. Restarting resumes from the stored
clock rather than from real time, so the demo is deterministic for a given seed,
survives restarts (Scenario H) and shows improvements arriving live. If the
simulated clock passes the end of Season I, the demo creates Season II
automatically so the demonstration does not stall.

**Live mode uses real time.** The clock is the system clock and seasons come
only from the Game Master. A live database with no season still works: nothing
is attributed to a season until one exists.

Alternatives rejected: running the demo on the wall clock (history would take
weeks to accumulate; not deterministic); a single implicit "current season"
setting (makes historical seasons and overlap checks awkward); retroactively
assigning seasons when one is created (rewrites history).

## Consequences

Season standings are a query over the ledger by season and attributed guild.
The server gains a periodic task, which uses `spawn` inside the existing
shutdown pattern and needs to stop cleanly. Tests run the simulator with an
explicit clock as they do now. Demo behaviour is reproducible: same seed, same
tick count, same ledger.

## Migration

New `season` table; the demo database gains a stored simulated clock. No
changes to live data.

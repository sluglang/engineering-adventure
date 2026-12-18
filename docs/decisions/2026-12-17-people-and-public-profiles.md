# People, guild members and public profiles

Status: Proposed

## Context

Brief §5.4 makes people optional participants in recognition: a person may
have a guild, external engineering identities, recognised contributions,
individual honours and visibility preferences, and the application must never
compute individual productivity scores, individual XP or individual
leaderboards. §14.4 says public individual recognition must be opt-in, and that
people control whether honours appear in celebration feeds, the Hall of Fame and
the spectator display. §15.10 describes the Trophy Cabinet at `/me` as a
personal collection with preferences. §5.1 says guild membership and project
ownership are distinct.

Two product decisions now shape this. The Trophy Cabinet is a **public profile
page**, not a private one, and guilds have **navigable member lists**. Nothing
in the application represents a person yet, there is no sign-in for ordinary
users, and the pinned clutches have no password hashing, so a person cannot yet
prove who they are. Corporate SSO is explicitly left for later (§20).

## Decision

**A person is a record the Game Master manages.** A `person` has a stable
random id (`person-` plus a secure token, so ids reveal nothing), a display
name, and visibility preferences. No email address, employee number or external
identity is stored in this slice; when external identities are mapped (collectors,
nominations) they are private data and never rendered publicly.

**Membership is an interval, like ownership.** `person_membership` holds
`person_id`, `guild_id`, `from_at` and `to_at` (nil for the current one). A
person has at most one current guild. Moving a person closes the open interval
and opens another, so recognition can later name the guild someone belonged to
at the time, and the profile shows their history. Membership is separate from
project ownership: a person may be recognised for work on any project.

**Appearing publicly is opt-in.** A person is *listed* only when their record
says so. An unlisted person has no profile page (404), is absent from every
member list and directory, and can never be named on any public page. The
default for a new person is unlisted; listing is recorded by the Game Master on
the person's instruction and audited, because there is no way yet for the
person to do it themselves. Listing is the consent that makes the profile
public; honours add a second layer: the preferences from §14.4 (show on the
profile, in celebration feeds, in the Hall of Fame, on the spectator display)
each default to off and are separate switches. This is the reading of "public
profile" that §14.4 allows: public to everyone who can reach the application,
for exactly those people who opted in.

**Pages.**

- `/people` is a directory of listed people, alphabetical, filterable by guild,
  with no counts of any kind. It is the target of the "Trophy Cabinet" entry in
  the utility navigation, titled "People".
- `/people/:id` is the Trophy Cabinet: name, current guild, guild history and,
  where the person has chosen to show them, honours. Until honours exist (a
  later slice) it says so plainly. There is no score, no rank and no
  contribution count on it.
- Guild HQ gains a **Members** section: the guild's current listed people, each
  linking to their profile. Unlisted members are not shown and not counted
  ("3 members" is shown only if it counts listed people alone, so the count
  cannot reveal an unlisted one; the page just lists names).
- `/me` stays a route that redirects to `/people` while there is no sign-in. When
  ordinary users can sign in it will redirect to the viewer's own profile.

**Management.** The Game Master's Office gains People: add, rename, move to a
guild, list or unlist, set honour visibility, and retire. Every change is one
audited operation like the others. Retiring hides the person everywhere at once
and closes their membership; hard erasure of a person and everything referencing
them is deferred to the honours record, which will own the data that has to go
with them.

**What this does not do.** No self-service: a person cannot yet edit their own
profile or preferences, so withdrawing consent means telling a Game Master. No
sign-in for ordinary users. No honours, nominations or contributions yet; those
get their own record. No individual XP, productivity measure or leaderboard
appears anywhere, and a test pins that the people pages contain no such
figures.

**Demo.** The simulator creates a small fictional roster for each guild (invented
names, no real people), almost all listed, with one deliberately unlisted so the
opt-in behaviour is visible in tests and by checking that the person is absent.
One person moves guilds part-way, so history is demonstrable.

## Consequences

The public surface now includes personal names, so the unlisted default and the
single switch that makes a person public are the safety properties and need
tests: unlisted people appear on no page, even through guild pages, the
directory or a direct URL. The Game Master carries the consent record until
self-service exists, which is a stated gap against §14.4's "people should be able
to control", and the Office should say so near the control. Membership history
and the audit log keep a person's name, so retiring is not erasure.

Code, tests and documentation to keep aligned: migration 12 (`person`,
`person_membership`), `domain/people.slug`, the Office operations and pages, the
Guild HQ and a people directory and profile, the navigation, the simulator
roster, AGENTS.md and README.

## Migration

New tables only (`person`, `person_membership`). Existing databases have no
people, so every people page starts empty. The "Trophy Cabinet" navigation entry
changes its label to "People" and its target from `/me` to `/people`.

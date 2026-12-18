# People, guild members and public profiles

Status: Accepted

## Context

Brief §5.4 makes people optional participants in recognition: a person may
have a guild, external engineering identities, recognised contributions,
individual honours and visibility preferences, and the application must never
compute individual productivity scores, individual XP or individual
leaderboards. §14.4 says public individual recognition must be opt-in, with
separate control over honours in celebration feeds, the Hall of Fame and the
spectator display. §15.10 describes the Trophy Cabinet at `/me` as a personal
collection with preferences. §5.1 says guild membership and project ownership
are distinct.

The product owner has decided that this is an internal tool, that a public
contact list of guild members will be immensely useful, and that **the
directory is public by default with no opt-out** at this level of information
(name, guild, how to reach them). The Trophy Cabinet is a **public profile
page**, not a private one, and guilds have **navigable member lists**. Nothing
in the application represents a person yet, there is no sign-in for ordinary
users, and the pinned clutches have no password hashing, so a person cannot yet
prove who they are. Corporate SSO is left for later (§20).

## Decision

**Directory information is public; recognition stays opt-in.** These are two
different things and are treated differently:

- *Directory information* is a person's display name, current guild, guild
  history and an optional contact (a work email address or chat handle, free
  text). It is shown to everyone who can reach the application, from the moment
  the Game Master adds the person. There is no per-person opt-out; someone who
  leaves the organisation is *retired*, which hides them everywhere at once.
- *Recognition* (honours, §14) keeps the brief's rule: each person controls
  whether their honours appear on their profile, in celebration feeds, in the
  Hall of Fame and on the spectator display. Each switch is separate and
  defaults to off. Directory visibility does not imply honour visibility.

This narrows §14.4 deliberately: it is the brief's opt-in rule applied to
recognition, not to the existence of a name in an internal directory. If the
application is ever exposed beyond the organisation, this record needs
revisiting first.

**A person is a record the Game Master manages.** A `person` has a stable
random id (`person-` plus a secure token, so ids reveal nothing), a display
name, an optional contact, the honour switches, and a retired marker. No
employee number is stored and no external identity is mapped in this slice;
when external identities are mapped (collectors, nominations) they are private
and never rendered publicly. The contact is shown as plain text, never as a
`mailto:` link that a crawler could harvest, and is escaped like all content.

**Membership is an interval, like ownership.** `person_membership` holds
`person_id`, `guild_id`, `from_at` and `to_at` (nil for the current one). A
person has at most one current guild. Moving a person closes the open interval
and opens another, so recognition can later name the guild someone belonged to
at the time, and the profile shows their history. Membership is separate from
project ownership: a person may be recognised for work on any project.

**Pages.**

- `/people` is a directory of people, alphabetical, filterable by guild and
  searchable by name, with no counts of any kind. It is the target of the utility
  navigation entry, which becomes "People".
- `/people/:id` is the Trophy Cabinet: name, contact, current guild, guild
  history and, where the person has chosen to show them, honours. Until honours
  exist (a later slice) it says so plainly. It carries no score, rank or
  contribution count.
- Guild HQ gains a **Members** section: the guild's current people, each linking
  to their profile.
- `/me` redirects to `/people` while there is no sign-in. When ordinary users can
  sign in it will redirect to the viewer's own profile.
- Retired people have no profile (404) and appear in no list.

**Management.** The Game Master's Office gains People: add, edit name and
contact, move to a guild, set honour visibility on the person's instruction, and
retire. Every change is one audited operation like the others. Until ordinary
sign-in exists, the Game Master also records honour-visibility choices on the
person's behalf, which is a stated gap against §14.4's "people should be able to
control", noted beside the control. Hard erasure of a person and everything that
references them is deferred to the honours record, which will own the data that
has to go with them; retiring is not erasure.

**What this does not do.** No self-service, no sign-in for ordinary users, no
honours, nominations or contributions yet (their own record). No individual XP,
productivity measure or leaderboard appears anywhere, and a test pins that the
people pages carry no such figures. Linking people to projects as named contacts
(who to ask about a project) is not part of this slice; project ownership stays
with guilds, and the guild's member list is the route to the right person.

**Demo.** The simulator creates a small fictional roster for each guild
(invented names and addresses on a reserved example domain, no real people). One
person moves guilds part-way so history is visible, and one is retired so the
hiding behaviour is demonstrable.

## Consequences

The application now holds and publishes personal names and contact details, to
anyone who can reach it. That is acceptable for the internal deployment the
product owner described and is the reason the deployment-security rule in §20
(do not expose to a corporate network without suitable security) now also
protects this data. The retired marker is the safety property and needs tests:
a retired person appears on no page, including guild pages, the directory and a
direct URL. The audit log and membership history keep a person's name after
retirement.

Code, tests and documentation to keep aligned: migration 12 (`person`,
`person_membership`), `domain/people.slug`, the Office operations and pages, the
people directory and profile, Guild HQ, the navigation, the simulator roster,
AGENTS.md and README.

## Migration

New tables only. Existing databases have no people, so every people page starts
empty. The "Trophy Cabinet" navigation entry changes its label to "People" and
its target from `/me` to `/people`.

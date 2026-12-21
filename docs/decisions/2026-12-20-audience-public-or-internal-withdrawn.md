# Audience: public or internal

Status: Withdrawn (the user chose no audience setting; see the follow-up in 2026-12-19-vulnerability-quests.md)

## Context

The vulnerability record (2026-12-19) kept advisory ids, summaries and fixed-in
versions off every page except the Game Master's Office, citing the brief. The
brief's rule is narrower than that: section 16 says no detailed vulnerabilities,
sensitive infrastructure information, negative individual information or public
shaming should appear **on the spectator experience**. Withholding detail from
the engineering pages was this project's own extension.

That extension does not hold for the intended use. The application will run
inside an organisation, for its teams, and teams need the advisory details to do
the work. Hiding a vulnerability from a report page does not hide it: the
advisory databases are public and anyone, or any tool, can look a package and
version up. Secrecy on the page protects nothing here and slows the teams down.
It does matter for a deliberately public showcase, where the page would be
read by strangers, so both uses must be possible.

## Decision (proposed)

**A setting, `adventure.audience`, with two values.**

- `internal`: the readers are the organisation's own people, reaching the
  application over its network (or behind its single sign-on proxy). Engineering
  pages show advisory details.
- `public`: the readers are anyone. Behaviour is exactly as built today.

The default is `public`, so an installation that forgets the setting reveals
less, not more. An unknown value stops the application at start with a clear
message, as other bad configuration does.

**What `internal` shows** (the quest detail page, the project page, and the quest
list), per vulnerability quest: the advisory ids with their severity, the
summary, the fixed-in versions, and the count of advisories, with the title
"Resolve N vulnerabilities in <package> (worst: high)". These are the details
the Office page shows now.

**What does not change in either audience:**

- The Game Master's Office stays behind the key and the loopback/HTTPS rule.
  The audience never grants Office access.
- The spectator experience (when built) is always sanitised, as section 16
  requires, whatever the audience.
- The values rules stay: no individual leaderboards, no negative individual
  information, no shaming, opt-in individual recognition. They are not about
  secrecy.
- Quest ids stay hashes (no reason to change links, and it keeps `public`
  behaviour identical).

**Who may read in `internal`.** The application has no reader accounts. In
`internal` it relies on the network or an authenticating proxy in front of it,
and says so in the deployment guide. Per-team sign-in is a separate decision.

## Consequences

- One configuration key, read once at start and carried in the page context; the
  quest, project and list pages choose between the sanitised and detailed view
  from it. The detailed view reuses what the Office page already computes.
- Tests cover both values on the pages listed above, including that `public`
  still leaks nothing (the existing leak tests) and that `internal` shows the
  details.
- The vulnerability record's "What is shown, and to whom" paragraph is amended
  by cross-reference to this record once accepted.
- `docs/deployment.md` documents the key and the network assumption.

## Migration

None. The default keeps today's behaviour.

## Open questions

1. Is `adventure.audience` with `public` as the default right, or should the
   default be `internal`?
2. Is the page list above right (quest detail, project page, quest list), or
   should details also appear in the activity feed and the home page?
3. Is relying on the network or a proxy for readers acceptable for now, or do you
   want sign-in for teams in this slice?
4. Static-analysis findings currently show only their id and severity. Should
   `internal` also show finding details (rule text, file and line), when a
   collector provides them?

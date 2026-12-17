# Game Master access, audit and first administration scope

Status: Proposed

## Context

Brief §15.11 defines the Game Master's Office and §19 requires authentication
and authorization for administration, separation of ordinary users and Game
Masters, and auditable administrative changes that affect game economics.
Initial demonstrations may use simplified authentication; corporate SSO comes
later. The application serves plain HTTP (a reverse proxy would provide TLS).
The pinned clutches offer SHA-256 but no password hashing, and SHA-256 is not a
safe way to store people's passwords. `slug-random-secure` provides
unpredictable tokens and is not yet pinned.

## Decision

**One Game Master key, no user accounts yet.** The operator supplies a long
random key through configuration (`adventure.game_master_key`, at least 32
characters, never committed). With no key configured, the Office is disabled
and its routes answer 404. In demo mode with no key configured, a key is
generated at startup and printed to the console. There are no passwords to
store.

**Sessions.** Signing in with the key and a display name creates a session: a
random token from `slug.random.secure` in an `HttpOnly`, `SameSite=Strict`
cookie scoped to `/admin`, stored only as its SHA-256, expiring after 8 hours,
and removable by signing out. Every form carries a per-session CSRF token and
every change is a `POST`. Failed sign-ins are logged and slowed.

**Exposure.** The Office is served only when the listen address is loopback,
unless `adventure.behind_https = true` states that a TLS proxy fronts the
application, which also marks the cookie `Secure`.

**Audit.** Every change is written to an append-only `admin_audit` table (time,
display name, action, subject, details) in the same transaction as the change,
and is visible in the Office. The display name is self-declared, because a
shared key cannot identify a person; this is stated on the audit page.

**First scope,** each through the existing domain modules:

1. Promotions: create, cancel, and preview the effect on open quests before
   publishing.
2. Seasons: create and close.
3. Not-applicable declarations: declare and clear, with a reason.
4. Ledger adjustments: correct an award, with a reason.
5. Unverifiable quests: dismiss one with a reason. Dismissal withdraws it and
   never awards XP.

Guild, project and ownership management, and a read-only view of policy and
collection diagnostics, follow. Editing the policy file from the browser is not
planned.

## Consequences

Anyone holding the key is a Game Master, so it must be handled like a secret and
rotated by changing configuration (which should also end existing sessions).
Audit names are claims, not proof. Per-person accounts or SSO replace the key
later without changing the domain operations or the audit table. The
application gains one dependency with native code.

Alternatives: local user accounts with passwords (blocked on a password hashing
function in Slug); trusting a user header set by a reverse proxy (good with SSO,
unsafe if the app is ever reachable directly); no authentication on localhost
(any web page the operator visits could forge requests).

## Migration

Migration 10 adds `admin_session` and `admin_audit`.

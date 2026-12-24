# ADR 001 — Authentication Strategy

**Date:** 2024-12  
**Status:** Accepted

## Context

EngelsTech Command Center serves a small internal team (<50 users) across multiple browser sessions. We need session management that is:
- Secure against XSS token theft
- Simple to deploy on a single-process VPS
- Compatible with the existing Express + PostgreSQL stack

## Decision

**JWT stored in an `httpOnly` cookie** (not in `localStorage` or memory).

| Property | Value |
|---|---|
| Cookie name | `et_session` |
| Algorithm | HS256 (HMAC-SHA256) |
| Expiry | 8 hours (cookie `maxAge` + JWT `expiresIn` both enforced) |
| Cookie flags | `httpOnly`, `secure` (HTTPS only), `sameSite: strict`, `path: /` |
| Signing secret | `JWT_SECRET` env var, minimum 32 chars, never hardcoded |
| DB lookup on every request | Yes — deactivated users lose access immediately |

The `sameSite: strict` flag provides CSRF protection without requiring a separate CSRF token for same-site forms, which covers all current use cases.

## Consequences

**Positive:**
- Tokens cannot be read by JavaScript (XSS-safe).
- Revocation is instant: flip `users.active = false`.
- No client-side token storage to manage.

**Negative:**
- 8-hour sessions require a full re-login; no silent refresh. Acceptable for internal staff.
- Cookie-based sessions are not suitable if we later build a mobile API client. We would add a separate API-key / OAuth flow for that surface.
- In-memory rate limiting (`express-rate-limit` defaults) becomes `limit × instances` if we scale to multiple processes. We would switch to a Redis store at that point.

## Alternatives Considered

| Option | Why rejected |
|---|---|
| `localStorage` JWT | Readable by XSS; rejected on first principles. |
| Session cookie + server-side session table | More infrastructure; overkill at current scale. |
| Refresh-token rotation | Adds complexity and a second DB table. Revisit when sessions > 8 h are required. |

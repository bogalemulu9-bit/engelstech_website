# Architecture

## Request flow

```
Browser ──► Nginx (HTTPS) ──► Express API (Node.js, PM2)
                                 │
                                 ├─ /api/public/*    website content, forms, AI chat   (no sign-in)
                                 ├─ /api/auth/*      sign in / out, change password
                                 ├─ /api/admin/*     Command Center                     (signed in + role check)
                                 ├─ /api/payments/*  Chapa start / verify / webhook
                                 └─ /*               built React website (client/dist)
                                 │
                                 ▼
                             PostgreSQL (Drizzle ORM)
                                 │
          Outside services ◄─────┘  AI: OpenAI · Anthropic · Gemini · (Ollama internal)
                                    SMS: AfroMessage → SMSEthiopia
                                    Payments: Chapa (SantimPay later)
```

## Security

- Sessions: signed JWT in an **HTTP-only, SameSite=strict** cookie (8 hours). HTTPS-only in production.
- Passwords: bcrypt (12 rounds). Sign-in limited to 10 attempts per 15 minutes per IP.
- Roles checked on **every** admin request on the server (`requireRole`). Deactivated users lose access immediately.
- Every admin change is written to `audit_logs` (who, what, when, IP).
- Input validated with Zod; database access through Drizzle (parameterised SQL, no string-built queries).
- Helmet security headers and a strict Content Security Policy; CORS limited to the site's own address.
- Forms rate limited and protected with a hidden honeypot field.
- API keys only in `server/.env`; the Integrations page shows whether keys exist, never the keys.
- Payments verified with the provider's API on the server; webhook signatures checked with HMAC.

## Publishing workflow

`DRAFT` → `PENDING_APPROVAL` → `PUBLISHED`. Editors can save drafts or send for approval; only the General Manager or Super Administrator can publish or delete. The public API returns only `PUBLISHED` content.

## Roles

| Role | Command Center access |
|---|---|
| Super Administrator | Everything, including users, integrations and audit |
| General Manager | All content (approve, publish, delete), leads, audit log |
| Product Manager | Products, projects, ideas (drafts / approval requests) |
| Content Editor | Products, projects, services, industries, ideas, articles |
| Social Media Manager | Articles, newsletter subscribers |
| Sales Manager | Leads and requests |
| Support Manager | Leads and requests |
| Support Agent | Only leads assigned to them |
| Academy Manager, Technical Team | Reserved for Phase 2 modules |

HR, finance and cashier belong in the separate company ERP, not in this website.

## Roadmap hooks already in place

- `translations` JSON column on every content table, for Amharic / Sidaamu Afoo content.
- `academy` roles and Settings table ready for Phase 2 (Academy, helpdesk tickets, Telegram bot).
- Integration on/off switches and monthly counters (`settings` table).

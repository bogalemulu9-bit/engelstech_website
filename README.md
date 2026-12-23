# EngelsTech PLC — Website and Command Center

**እንደ ተላከ መልአክ** — *Like a messenger sent — honest, fast, and true.*

The official website of EngelsTech PLC (engelstech.org) and its admin system, the **Command Center**.

| Part | Technology | Folder |
|---|---|---|
| Website (frontend) | React 19 + Vite + TypeScript | `client/` |
| API (backend) | Node.js + Express 5 + TypeScript | `server/` |
| Database | PostgreSQL 16 + Drizzle ORM | `server/src/db/`, migrations in `server/drizzle/` |
| Hosting | Hostinger VPS, Nginx, PM2, Let's Encrypt | see `docs/DEPLOY-HOSTINGER.md` |

---

## 1. Run it on your PC (first time)

You need: **Node.js 20 or newer** and **PostgreSQL 16** (or Docker).

```bash
# 1. Install all packages (website + API) from the project folder
npm install

# 2. Create the database
#    Option A — Docker (easiest):
docker compose up -d
#    Option B — PostgreSQL installed on your PC: create a user and database, e.g. in psql:
#    CREATE USER engelstech WITH PASSWORD 'devpassword' CREATEDB;
#    CREATE DATABASE engelstech OWNER engelstech;

# 3. Create your settings file
cp server/.env.example server/.env        # Windows PowerShell: copy server\.env.example server\.env
#    Open server/.env and set JWT_SECRET to a long random string:
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
#    Also set ADMIN_EMAIL and ADMIN_PASSWORD for the first Super Administrator.

# 4. Create the tables and fill in the starting content
npm run db:migrate
npm run db:seed

# 5. Start everything
npm run dev
```

Open:
- Website: **http://localhost:5173**
- Command Center: **http://localhost:5173/admin** (sign in with ADMIN_EMAIL / ADMIN_PASSWORD)
- API health check: http://localhost:4000/api/health

> After the first sign-in, change the admin password in **Command Center → My account**.

---

## 2. Everyday commands

| Command | What it does |
|---|---|
| `npm run dev` | Website + API with live reload |
| `npm run build` | Production build of both |
| `npm start` | Runs the built API, which also serves the built website |
| `npm run db:generate` | After changing `server/src/db/schema.ts`: creates a new SQL migration |
| `npm run db:migrate` | Applies migrations to the database |
| `npm run db:seed` | Adds/updates the starting content (safe to run again) |
| `npm run db:studio` | Opens Drizzle Studio to browse the database |
| `npm run typecheck` | Checks both projects for type errors |
| `npm run create-admin -w server` | Creates or resets the Super Administrator from `.env` |

---

## 3. Where things are

```
client/
  public/images/         ← put product/project screenshots here (use /images/name.png)
  src/pages/Home.tsx     ← home page sections
  src/pages/Pages.tsx    ← products, services, portfolio, innovation, insights, about, careers, contact…
  src/components/        ← header, footer, cards, forms, AI chat, icons
  src/content/static.ts  ← fixed text: stats, steps, tech list, "why us", leadership
  src/i18n/en.ts, am.ts  ← English and Amharic interface text
  src/lib/contact.ts     ← phone numbers, emails, address, social links
  src/styles/site.css    ← brand colours, light/dark theme, layout, animations
  src/admin/             ← Command Center screens
server/
  src/db/schema.ts       ← database tables
  src/db/seed.ts         ← starting content
  src/routes/public.ts   ← website API (content, forms, AI chat)
  src/routes/admin/      ← Command Center API (content, leads, users, integrations, audit)
  src/integrations/      ← AI, SMS and payment gateways
  src/middleware/auth.ts ← sign-in sessions and roles
drizzle/                 ← SQL migrations (commit these)
docs/                    ← deployment and architecture guides
```

---

## 4. Content and honesty rules

- **Most content is edited in the Command Center**, not in code: products, portfolio projects, services, industries, Innovation Lab ideas and articles.
- Content follows **Draft → Waiting for approval → Published**. Only the General Manager (or Super Admin) can publish.
- The seed marks most portfolio projects as **waiting for approval**, because their status (Live / Delivered / In development / Concept) must be confirmed by the team before they appear publicly. Check each one, then press **Approve**.
- Never mark a concept as Live. Only add **measured, real results** to case studies.
- Only name a client on the website if they agreed (tick *"The client agreed to be named"*).
- The Innovation Lab shows the **problem and vision only**, never the technical design.

---

## 5. Integrations (AI, SMS, payments)

All keys go in `server/.env` (never in code, never in chat, never committed to GitHub). Then switch the provider on in **Command Center → Integrations** and press **Test connection**.

| Service | Settings in `server/.env` |
|---|---|
| ChatGPT / Claude / Gemini | `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GEMINI_API_KEY`, `AI_PRIMARY`, `AI_BACKUP`, `AI_MONTHLY_CALL_LIMIT` |
| Local AI (Ollama) | `OLLAMA_URL` — internal use only, never the public chat |
| AfroMessage SMS | `AFROMESSAGE_TOKEN`, `AFROMESSAGE_IDENTIFIER_ID`, `AFROMESSAGE_SENDER` |
| SMSEthiopia | `SMSETHIOPIA_API_URL`, `SMSETHIOPIA_API_KEY` — **adapt `server/src/integrations/sms.ts` to their API docs** |
| Chapa | `CHAPA_SECRET_KEY`, `CHAPA_WEBHOOK_SECRET` — test with Chapa **test keys** first |
| SantimPay | Not built yet: implement `startSantimPayment` from SantimPay's merchant docs |

Without keys the site still works: the AI chat hands visitors to WhatsApp, and payments show "not available yet".

---

## 6. Deploying

See **`docs/DEPLOY-HOSTINGER.md`** for the full step-by-step guide (VPS setup, PostgreSQL, Nginx, SSL, PM2, backups, updates).

For the team's working rules (branches, reviews, adding pages or tables), see **`CONTRIBUTING.md`**.

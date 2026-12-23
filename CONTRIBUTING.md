# Working on the EngelsTech website — team guide

## Git workflow

- `main` = what is live on engelstech.org. Never push straight to `main`.
- Create a branch for each change: `feature/careers-page`, `fix/contact-form-phone`.
- Open a Pull Request, ask one teammate to review, then merge.
- Commit messages in plain English: `Add Amharic text for services page`.
- Never commit `server/.env`, real passwords, API keys or client data.

## Before you open a Pull Request

```bash
npm run typecheck   # no type errors
npm run build       # both projects build
```

Then check the page you changed at phone width (390 px) and desktop width (1440 px), in light and dark mode, in English and Amharic.

## Common tasks

### Change phone numbers, emails or social links
Edit `client/src/lib/contact.ts`.

### Change menu text or translations
Edit `client/src/i18n/en.ts` and `client/src/i18n/am.ts`. Keep the same keys in both files. Ask a native speaker to review Amharic text.

### Add a new page
1. Create the component in `client/src/pages/` (copy a simple page such as `CareersPage` in `Pages.tsx`).
2. Add its route in `client/src/App.tsx`.
3. Add a link in the header (`client/src/components/Layout.tsx`) or footer if needed.

### Add a field or a table to the database
1. Edit `server/src/db/schema.ts`.
2. Run `npm run db:generate` → a new SQL file appears in `server/drizzle/`. Read it.
3. Run `npm run db:migrate`.
4. For content types: add the field to the server schema list in `server/src/routes/admin/content.ts` and to the form in `client/src/admin/ContentManager.tsx`.
5. Commit the migration file together with the code.

### Add a new admin role permission
Roles are checked on the server with `requireRole(...)` (`server/src/middleware/auth.ts`). The menu in `client/src/admin/AdminLayout.tsx` only hides links — **the server is the real gate**. Always add the server check first.

## Rules we keep

- **Security:** validate every input with Zod on the server; never trust the browser. Log every admin change with `audit()`.
- **Payments:** a payment is confirmed only after the provider's verify API says so, on the server.
- **Honesty:** no invented numbers, clients or testimonials. Placeholders must look like placeholders.
- **Accessibility:** real buttons and links, labels on every input, text contrast at least 4.5:1, works with the keyboard.
- **Performance:** most visitors use phones on mobile data. Compress images (WebP, under 200 KB), avoid heavy libraries.
- **Motion:** every animation must stop when the visitor turns on "reduce motion" (already handled in `site.css`).

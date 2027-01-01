# Anyipowatech101 Nig LTD — Full-Stack Web Platform

Next.js 15 full-stack platform for **Anyipowatech101 Nig LTD** — Nigerian solar PV, parallel LiFePO4 inverter storage, electrical engineering, HV transformer servicing, and architectural POP/LED lighting.

**Hosting target:** Vercel (Next.js App Router + Neon PostgreSQL + Vercel Blob).

## Platform Features

- **Public showcase** — Home, Services, filterable Projects portfolio with lightbox gallery, Packages catalog, About. All photography is authentic field work from `ifeanyi.zip` (31 vetted photos; one watermarked third-party image excluded).
- **Load & Solar Sizing Calculator** (`/calculator`) — Nigerian appliance presets, autonomy/grid-hours inputs, LiFePO4 vs tubular battery sizing, one-click handoff to the quote form.
- **Quote / Site Survey flow** (`/quote`) — Zod-validated API with honeypot anti-spam and IP rate limiting; generates `APW-YYYY-XXXX` reference codes and WhatsApp deep links.
- **Customer tracking** (`/track`) — reference code + phone/email verification, public-safe status timeline.
- **Admin operations dashboard** (`/admin`) — JWT session auth, KPI overview, quotes/surveys manager with status + quoted amount + WhatsApp reply, projects manager with publish toggles and Vercel Blob photo upload, packages pricing/stock management, testimonials manager.
- **Graceful degradation** — without `DATABASE_URL`, the platform serves curated seed content and stores quotes in memory; with PostgreSQL configured, everything persists.

## Tech Stack

Next.js 15 (App Router, TypeScript strict) · Tailwind CSS v4 · PostgreSQL + Prisma · jose JWT auth + bcryptjs · Sharp media pipeline · Vitest + Playwright · Resend (optional email) · Vercel Blob (admin uploads)

## Local Development

```bash
npm install
cp .env.example .env.local   # fill in values as needed
npm run dev                  # http://localhost:3000
```

Works out of the box without a database (seed content + in-memory quotes). Admin login defaults in **development only**:
`admin@anyipowatech101.com` / `Anyipowatech101!Admin`.

> **Production fails closed:** with `NODE_ENV=production` the documented default password is never accepted and sessions cannot be issued unless `AUTH_SECRET` is set. Configure `AUTH_SECRET` + `ADMIN_PASSWORD_HASH` (or `ADMIN_DEFAULT_PASSWORD`) before deploying. The seed script never persists the public default password — without env overrides it generates and prints a random one-time password.

### With a real database

```bash
# Point DATABASE_URL at PostgreSQL, then:
npx prisma db push
npm run db:seed   # idempotent: projects, packages, testimonials, admin user
```

When seeded, the admin password comes from `ADMIN_PASSWORD_HASH` (bcrypt) or `ADMIN_DEFAULT_PASSWORD` env vars. Generate a hash with:

```bash
npx tsx -e "import('bcryptjs').then(b => console.log(b.hashSync('YOUR-PASSWORD', 10)))"
```

## Vercel Deployment Runbook

1. **Import the repo** in Vercel (framework auto-detected: Next.js). No build overrides needed.
2. **Database (Neon):** Vercel Marketplace → Storage → Neon Postgres → connect to project. This injects `DATABASE_URL`. Then run once locally or in CI:
   ```bash
   DATABASE_URL=<pooled-url> npx prisma db push
   DATABASE_URL=<pooled-url> ADMIN_EMAIL=admin@anyipowatech101.com npm run db:seed
   ```
3. **Environment variables** (Vercel Project → Settings → Environment Variables):
   | Variable | Required | Notes |
   |---|---|---|
   | `DATABASE_URL` | Yes (prod) | Neon pooled connection string |
   | `AUTH_SECRET` | Yes | `openssl rand -base64 32` |
   | `ADMIN_EMAIL` | Yes | Staff login email |
   | `ADMIN_PASSWORD_HASH` | Yes (prod) | bcrypt hash of the admin password |
   | `RESEND_API_KEY` + `NOTIFY_EMAIL` | Optional | Email alerts on new quotes; platform works without it |
   | `BLOB_READ_WRITE_TOKEN` | Optional | Enables admin photo uploads (Vercel Blob store) |
   | `NEXT_PUBLIC_SITE_URL` | Yes | e.g. `https://www.anyipowatech101.com` |
   | `NEXT_PUBLIC_WHATSAPP_NUMBER` | Yes | e.g. `2348012345678` (digits only) |
   | `NEXT_PUBLIC_CONTACT_PHONE` / `NEXT_PUBLIC_CONTACT_EMAIL` | Yes | Displayed contact details |
4. **Vercel Blob:** Storage → Create Blob store → connect to project (auto-injects `BLOB_READ_WRITE_TOKEN`).
5. **Custom domain:** add your domain in Vercel → point DNS (`A` record `76.76.21.21` or `CNAME` to `cname.vercel-dns.com`).

## Testing & Quality Gates

```bash
npm run lint        # ESLint
npm run typecheck   # tsc --noEmit
npm test            # Vitest unit tests (sizing engine, quotes, auth, media, health)
npm run test:e2e    # Playwright E2E (desktop + mobile Chrome)
npm run build       # production build
```

E2E coverage: homepage integrity (zero broken images), project filtering + lightbox, calculator → quote handoff, full quote → reference code → track loop, admin login → status update → public track reflection, auth redirects.

## Media Pipeline

Raw client photos live in `_sources/` (gitignored). Regenerate optimized assets with:

```bash
npm run media:process   # Sharp → public/images/**/*.webp + src/data/media-manifest.json
```

The pipeline strips EXIF/GPS metadata, caps dimensions at 1600px, crops flagged frames, generates blur placeholders, and hard-excludes the watermarked third-party image.

## Security Notes

- `/admin/*` protected by middleware + server-side JWT session verification (httpOnly, sameSite=lax cookie)
- All `/api/admin/*` handlers enforce session auth; unauthenticated requests get `401`
- Quote API: Zod validation, honeypot field, IP rate limiting (5 per 15 min)
- Login API: rate limited (10 per 15 min)
- Track API never reveals whether reference or verification failed, and never exposes phone, email, or internal admin notes
- CSP, `X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy` headers on all responses
- No secrets committed; `.env*` files gitignored except `.env.example`

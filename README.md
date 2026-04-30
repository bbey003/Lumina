# Lumina Labs

A production-ready SaaS application for an AI-powered platform that helps creators, founders, and freelancers turn ideas into polished digital products. Built with Next.js 14, TypeScript (strict), Tailwind CSS, and a mock-safe backend that runs without any external services configured.

---

## Features

- **Marketing site** — home, features, use cases, pricing, demo (interactive simulation), about, contact, privacy, terms
- **Authentication** — register, sign in, forgot/reset password, email verification, session cookies, bcrypt + timing-safe comparison
- **User dashboard** — profile editing, notification preferences, billing history, GDPR data export and account deletion
- **Notifications** — in-app inbox with unread badge, mark-as-read, dismiss, per-channel preferences (in-app/email/push)
- **Subscriptions** — Stripe Checkout (mock fallback for local dev), customer portal, webhook handler with signature verification
- **Admin panel** — stats overview with revenue chart, user management with search/filter/suspend/delete, append-only audit log, CSV exports
- **GDPR** — granular cookie consent banner, data export, account anonymisation
- **Accessibility** — semantic markup, ARIA labels, keyboard navigation, focus rings, skip-to-content link
- **Mobile responsive** — tested at 375 / 768 / 1280

## Tech stack

- **Framework**: Next.js 14 (App Router), React 18
- **Language**: TypeScript with `strict: true` (zero `any` in app code)
- **Styling**: Tailwind CSS with a custom dark theme (indigo/violet/neon-blue palette)
- **Validation**: Zod schemas on every API route
- **Auth**: bcryptjs, custom session cookies (HttpOnly, SameSite, secure in prod)
- **Database**: In-memory mock store with the same shape as the planned Supabase schema. Drop in Supabase by replacing the `lib/db/*` repos.
- **Payments**: Stripe SDK with mock fallback when keys are absent
- **Email**: Resend with mock console fallback
- **Icons**: lucide-react

---

## Getting started

```bash
# 1. Install
npm install

# 2. Copy env
cp .env.example .env.local

# 3. Run
npm run dev
```

Open <http://localhost:3000>. The app runs without any real API keys.

### Demo accounts

These are seeded automatically:

| Role         | Email             | Password   |
| ------------ | ----------------- | ---------- |
| Super admin  | admin@lumina.app  | Admin123!  |
| Regular user | demo@lumina.app   | Demo1234!  |
| Moderator    | mod@lumina.app    | Mod12345!  |

---

## Environment variables

All env vars are validated by Zod at startup (`lib/env.ts`). Missing keys gracefully fall back to mock mode.

| Variable                                | Required? | Purpose                                    |
| --------------------------------------- | --------- | ------------------------------------------ |
| `NEXT_PUBLIC_APP_URL`                   | yes       | Canonical site URL                         |
| `NEXTAUTH_SECRET`                       | yes       | Session signing — replace in production    |
| `BCRYPT_ROUNDS`                         | no        | Default 10                                 |
| `NEXT_PUBLIC_SUPABASE_URL`              | optional  | Falls back to in-memory mock store         |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`         | optional  | Required for Supabase mode                 |
| `SUPABASE_SERVICE_ROLE_KEY`             | optional  | Required for admin queries on Supabase     |
| `STRIPE_SECRET_KEY`                     | optional  | Required for real Stripe                   |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`    | optional  | Required for real Stripe                   |
| `STRIPE_WEBHOOK_SECRET`                 | optional  | Required to accept real webhooks           |
| `STRIPE_PRICE_PRO`                      | optional  | Price ID for Pro plan                      |
| `STRIPE_PRICE_TEAM`                     | optional  | Price ID for Team plan                     |
| `RESEND_API_KEY`                        | optional  | Falls back to console-logging emails       |
| `EMAIL_FROM`                            | no        | Default `hello@lumina.app`                 |
| `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY`| optional  | Required for real web push notifications   |

When any group is missing, the app prints which subsystems are running in mock mode and continues working.

---

## Project structure

```
app/
  api/                 — All API routes (auth, billing, notifications, admin, gdpr, …)
  account/             — User account pages with own sidebar layout
  admin/               — Admin panel with own sidebar layout
  dashboard/           — Authenticated dashboard
  (marketing)/         — Public pages: home, features, pricing, demo, about, contact, …
components/
  ui/                  — Button, Input, Modal, Toast, Avatar, EmptyState, …
  layout/              — Navbar, Footer, DashboardSidebar
  marketing/           — Hero teasers, stats bar, early-access form
  auth/                — RegisterForm, LoginForm, AuthProvider, UserMenu
  account/             — Profile, notifications, billing, settings forms
  admin/               — AdminSidebar, RevenueChart, AdminUsersTable, AuditLog, UserActions
lib/
  env.ts               — Zod-validated env with mock-mode flags
  types.ts             — Domain types, kept in sync with the planned Supabase schema
  validation.ts        — Zod schemas reused on client and server
  api-utils.ts         — jsonOk / jsonError, rate limiter, IP helpers
  auth/session.ts      — bcrypt, cookies, getCurrentUser, requireRole, …
  db/                  — Repos (users, sessions, tokens, audit, billing, notifications, gdpr)
  email.ts, stripe.ts  — Vendor wrappers with mock fallbacks
  utils.ts             — cn, relativeTime, formatDate, passwordStrength
public/
  favicon.svg
```

---

## Scripts

```bash
npm run dev          # local dev
npm run build        # production build
npm run start        # serve production build
npm run lint         # eslint
npm run type-check   # tsc --noEmit
```

---

## Security & deployment notes

This codebase is **production-shaped** but assumes you'll do the standard production hardening before going live:

1. **Replace `NEXTAUTH_SECRET`** with a 32+ char random value (`openssl rand -hex 32`).
2. **Move from the in-memory store to Supabase.** The `lib/db/*` repos are a 1:1 mapping to the planned schema; swap each method body for a Supabase query and the rest of the app keeps working unchanged. Suggested tables match the names in `lib/db/store.ts`.
3. **Configure Stripe webhooks** at `https://yourdomain.com/api/webhooks/stripe` and add the signing secret to `STRIPE_WEBHOOK_SECRET`. The route verifies signatures and rejects unsigned requests.
4. **Pricing is server-authoritative** (`lib/stripe.ts` PLANS). Never trust client-supplied amounts.
5. **Login is rate-limited** (5 / 15 min per IP). Forgot-password is rate-limited (5 / hour per IP).
6. **bcrypt is timing-safe** — failed lookups still run a dummy comparison so non-existent users can't be enumerated by response timing.
7. **Sessions are HttpOnly cookies** with SameSite=Lax and Secure in production. Reset password invalidates all existing sessions.
8. **Audit log is INSERT-only** — there is no public method to update or delete entries (SOC2 requirement).
9. **GDPR**:
   - The cookie banner records granular consent (necessary / analytics / marketing) with version, timestamp and IP.
   - Data export (`/api/gdpr/export-data`) returns a downloadable JSON of everything the user owns.
   - Account deletion (`/api/gdpr/delete-data`) anonymises PII immediately and queues full deletion within 30 days.
10. **Security headers** are set in `next.config.mjs` (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Strict-Transport-Security`, `Referrer-Policy`).
11. **No secrets in client code.** Only `NEXT_PUBLIC_*` envs are exposed to the browser. Service-role keys, Stripe secret keys, and Resend keys are server-only.
12. **Email verification is non-blocking** — users can sign in immediately but see a verification banner on the dashboard until they click the emailed link.

### Production checklist

- [ ] Set `NEXTAUTH_SECRET` to a strong random value
- [ ] Configure Supabase URLs and service role key
- [ ] Configure Stripe live keys + webhook secret
- [ ] Configure Resend (or another transactional email provider)
- [ ] Generate VAPID keys for web push (`npx web-push generate-vapid-keys`)
- [ ] Verify CSP headers match your CDN / analytics
- [ ] Run `npm run build && npm run type-check` with zero errors
- [ ] Test the Stripe webhook with the Stripe CLI (`stripe listen --forward-to localhost:3000/api/webhooks/stripe`)

---

## Repository setup

```bash
# Initialise a fresh repo
git init
git add .
git commit -m "Initial commit: Lumina Labs"

# Push to your remote
git remote add origin git@github.com:your-org/lumina.git
git branch -M main
git push -u origin main
```

### Recommended branch protection

- Require pull requests for `main`
- Require passing CI (lint, type-check, build) before merge
- Require at least one approving review
- Restrict force pushes

### Suggested GitHub Actions workflow

Add `.github/workflows/ci.yml`:

```yaml
name: CI
on: [push, pull_request]
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20, cache: npm }
      - run: npm ci
      - run: npm run lint
      - run: npm run type-check
      - run: npm run build
```

---

## License

Proprietary — all rights reserved.

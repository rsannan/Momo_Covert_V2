# MoMo Safety PIN (Nuxt + Supabase) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a mobile-first Nuxt 4 MoMo Safety demo with custom PIN auth, dual wallets, dual-debit covert sends, signup + Safety decoy setup, and a log-only alerts console — backed by Supabase Postgres.

**Architecture:** Single Nuxt 4 app. Vue pages for MoMo UI; Nitro server routes own all covert logic; Postgres via Supabase connection string (`postgres` driver). Session is an httpOnly cookie holding only a session UUID.

**Tech Stack:** Nuxt 4, Vue 3, TypeScript, CSS variables (Expo MoMo tokens), `@node-rs/argon2`, `postgres`, Docker Postgres (local) / Supabase Postgres (remote).

## Global Constraints

- Client never receives `mode`, `wallet.kind`, or other discriminators
- Dual PIN verify on every login and Safety confirm (dummy hash when covert missing)
- No held transfers, trusted contacts, or real SMS
- Covert send: debit real + shadow; insufficient funds vs shadow balance
- Decoy: flat or percent, computed once at Safety setup, ≤ real balance
- Visual MoMo port; phone-width column on desktop; no Hubtel UI
- Demo seed: `0244123456` / `1234` / `7419` / GHS 1240.50 / GHS 24.50

## File map

```
app/
  assets/css/main.css
  components/…          # Keypad, PinDots, BalanceCard, BottomNav, …
  composables/useSession.ts
  middleware/auth.ts
  pages/…               # index, signup, home, send, history, security, safety, console
  app.vue
  app.config.ts
server/
  utils/db.ts           # postgres client
  utils/crypto.ts       # argon2 + resolveCredentialSlot
  utils/money.ts
  utils/session.ts      # cookie helpers
  utils/dto.ts          # strip mode/kind
  utils/seed.ts
  api/auth/{signup,login,logout}.post|get.ts
  api/wallet.get.ts
  api/transactions.get.ts
  api/transfers.post.ts
  api/safety/{index.get.ts,index.post.ts}
  api/console/alerts.get.ts
  plugins/seed.ts       # idempotent demo seed on boot
supabase/migrations/001_init.sql
docker-compose.yml
.env.example
```

---

### Task 1: Scaffold Nuxt + Postgres

**Files:** Create project root Nuxt app, `docker-compose.yml`, `.env.example`, `supabase/migrations/001_init.sql`

- [ ] Init Nuxt 4 with pnpm in repo root (preserve `docs/`)
- [ ] Add deps: `postgres`, `@node-rs/argon2`
- [ ] Docker Postgres 16 on `5432`, db `momo`
- [ ] SQL migration matching design (no trusted_contacts; tx status `completed` only for product path; alerts without contact_id)
- [ ] `.env` with `NUXT_DATABASE_URL`, `NUXT_CONSOLE_TOKEN`, `NUXT_SESSION_SECRET`

**Verify:** `docker compose up -d` + apply migration; `pnpm dev` serves Nuxt welcome/app shell.

---

### Task 2: Server core (db, crypto, session, seed)

**Files:** `server/utils/*`, `server/plugins/seed.ts`

- [ ] `useDb()` postgres client from runtimeConfig
- [ ] `hashPin` / `verifyPin` / `resolveCredentialSlot` (port from Expo API)
- [ ] Session cookie `momo_session` (httpOnly, sameSite=lax)
- [ ] Idempotent demo seed on Nitro plugin boot

**Verify:** Boot logs seed once; second boot says present.

---

### Task 3: Auth + wallet + transfer + safety + console APIs

**Files:** `server/api/**`

- [ ] Signup, login, logout
- [ ] Wallet + transactions DTOs (no kind/mode)
- [ ] Transfers: normal = real only; covert = dual debit + alert
- [ ] Safety GET/POST with flat|percent decoy; covert session discards changes + alerts
- [ ] Console alerts with token gate

**Verify:** `curl` smoke for signup → login → send → safety → covert login → send → alerts.

---

### Task 4: MoMo UI shell + auth pages

**Files:** `app/assets/css/main.css`, components, `pages/index.vue`, `pages/signup.vue`, middleware

- [ ] Tokens + phone-frame layout
- [ ] Keypad, PinDots, PrimaryButton, Screen
- [ ] Login + signup multi-step
- [ ] Auth middleware for protected routes

**Verify:** Manual — signup lands on home; logout returns to PIN.

---

### Task 5: Wallet pages + Safety + console UI

**Files:** home, send, history, security, safety, console + remaining components

- [ ] Port Expo layout/behavior
- [ ] Safety flow includes decoy flat/percent controls
- [ ] Console lists alerts

**Verify:** Run full demo script from design verification checklist.

---

### Task 6: README + smoke script

**Files:** `README.md`, `scripts/smoke.mjs`

- [ ] Run instructions (docker, env, migrate, dev)
- [ ] Demo credentials + script
- [ ] Node smoke covering verification cases 1–8

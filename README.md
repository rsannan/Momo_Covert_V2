# MoMo Safety PIN (Nuxt)

Mobile-first Nuxt 4 demo of a MoMo Safety (duress) PIN. Supabase/Postgres holds the data; Nitro owns every covert decision. Not affiliated with MTN.

## Stack

- Nuxt 4 + Vue 3 (phone-width MoMo UI)
- Nitro server routes (custom PIN auth, transfers, Safety)
- Postgres via `NUXT_DATABASE_URL` (local Docker or Supabase connection string)

## Run

```bash
# 1. Postgres on localhost:5433 (applies supabase/migrations/001_init.sql on first boot)
docker compose up -d

# 2. Env
cp .env.example .env

# 3. Install + start
pnpm install
pnpm dev
```

Open http://localhost:3000. Console: http://localhost:3000/console

## Demo credentials

| Field | Value |
|---|---|
| Phone | `0244123456` |
| Normal PIN | `1234` |
| Covert PIN | `7419` |
| Real balance | GHS 1,240.50 |
| Shadow balance | GHS 24.50 |
| Console token | `console-dev-token` |

## Covert rules

- Client never sees session mode or wallet kind
- Covert send debits **real** and **shadow**; amount cannot exceed the on-screen (shadow) balance
- Alerts are log-only (`/console`)
- Signup: phone + MoMo PIN + starting balance → home; set Safety PIN later with flat or % decoy

## Smoke

```bash
pnpm dev
pnpm smoke
```

## Docs

- Design: `docs/superpowers/specs/2026-12-04-nuxt-momo-safety-design.md`
- Plan: `docs/superpowers/plans/2026-12-04-nuxt-momo-safety.md`

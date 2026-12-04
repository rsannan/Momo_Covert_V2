# MoMo Safety PIN — Nuxt + Supabase Design

**Date:** 2026-12-04  
**Status:** Approved for planning  
**Source reference:** `/Users/reginaldannan/Desktop/code/mtn-bootcamp` (Expo + Hono prototype)

## Goal

Rebuild the MoMo Safety (duress PIN) demo as a **mobile-first Nuxt 4 web app** with **Supabase Postgres**. The UI emulates the MTN MoMo app experience so judges can walk the normal and duress paths in a browser. It is not affiliated with MTN; do not publish with official MTN branding.

## Non-goals

- Held transfers, release/cancel console actions, or any “pending robber payment” queue
- Trusted contacts list or real SMS delivery
- Supabase Auth for the wallet PIN flow
- Hubtel Design System chrome (product must look MoMo-like, not Hubtel backoffice)
- Native Expo / React Native client in this repo

## Architecture

Single Nuxt 4 application:

```
Browser (mobile-first MoMo UI)
    │  httpOnly cookie / opaque session id only
    ▼
Nitro server routes
    │  PIN verify, wallets, transfers, safety, alerts, signup
    ▼
Supabase Postgres
    │  users, credentials, wallets, sessions, transactions,
    │  safety_settings, alerts
```

### Hard rules

1. The client never learns the session mode. Responses must not include `mode`, `wallet.kind`, or other discriminators.
2. Every login and every Safety confirmation verifies **both** credential slots on the server (constant-path dual verify; dummy hash when covert slot is empty).
3. Covert decisions (wallet selection, transfer debit targets, whether a Safety PIN change sticks) happen only on the server.
4. Supabase is **Postgres only** for this demo. Nuxt/Nitro owns sessions and business logic (service-role server client).

## Product flows

### Signup (`/signup`)

1. Enter phone number  
2. Set MoMo (primary) PIN  
3. Set starting **real** wallet balance  
4. Create account → normal session → `/home`

Shadow wallet row may exist at signup, but **covert credential is absent** until MoMo Safety is configured. Covert PIN login fails until then.

### Login (`/`)

Phone + PIN keypad. Link to signup. Seeded demo account remains available for the scripted pitch.

### Home / send / history

Parity with the Expo app screens: balance card, service tiles (non-demo tiles show “not in demo”), send money, transaction history, bottom nav, profile/settings sheet entry to Security centre.

### MoMo Safety (`/security` → `/safety`) — after signup, from home

1. Choose a plan (demo UX)  
2. Confirm with current MoMo PIN  
3. Set Safety (covert) PIN  
4. Choose decoy display: **flat amount** *or* **percentage** of current real balance → compute initial **shadow** balance once at setup (not recalculated on later real spends)  
5. Success screen  

Constraints at setup: flat amount must be `> 0` and `≤` current real balance; percent must be `> 0` and `≤ 100`, and the derived shadow amount must be `≤` real balance (reject otherwise with a generic validation error).

**Normal session:** persist new covert PIN + decoy settings; set shadow wallet balance from the chosen flat/percent rule.

**Covert session:** show the same success UI; **discard** PIN and decoy changes; write an alert log row.

### Covert send (no held transfers)

When session mode is covert:

1. Cap = current **shadow** balance (what the UI shows).  
2. If amount > shadow → insufficient funds (identical UX to normal insufficient balance).  
3. Else debit **real** and **shadow** by the same amount, write completed transaction history visible on the shadow ledger, and write an alert.  
4. Return a normal completed receipt with no mode fields.

### Alerts console (`/console`)

Token-gated page listing simulated alerts (covert login, covert send, covert safety attempt). No trusted contacts. No SMS. No held-transfer release/cancel.

## Data model (logical)

| Table | Purpose |
|---|---|
| `users` | Phone, display name |
| `credentials` | `primary` and `covert` PIN hashes (Argon2) |
| `wallets` | `real` and `shadow` balances (minor units) |
| `sessions` | Opaque id → `normal` \| `covert` (server-only) |
| `transactions` | Completed ledger rows per wallet |
| `safety_settings` | Active flag, plan demo fields, `display_kind` (`flat` \| `percent`), `display_value` |
| `alerts` | Simulated alert log (`status: simulated`) |

No `trusted_contacts` table. No `held` / `cancelled` transfer lifecycle for this product.

## Server API (Nitro)

| Method | Path | Role |
|---|---|---|
| `POST` | `/api/auth/signup` | Create user, primary PIN, real balance |
| `POST` | `/api/auth/login` | Dual PIN verify → session cookie + wallet DTO |
| `POST` | `/api/auth/logout` | Clear session |
| `GET` | `/api/wallet` | Balance + recent txs for session wallet |
| `GET` | `/api/transactions` | History for session wallet |
| `POST` | `/api/transfers` | Send money (covert dual-debit rules) |
| `GET` | `/api/safety` | Safety status (no mode leak) |
| `POST` | `/api/safety` | Subscribe / configure Safety |
| `GET` | `/api/console/alerts` | Token-gated alert list |

Error copy stays generic: `Invalid PIN`, `Insufficient balance`, `Something went wrong`. Never mention covert/normal mode.

## UI

- Visual port of the Expo MoMo-style theme (`#FFCC00` brand, dark ink, white/alt surfaces, Expo spacing/radius/type tokens).  
- Mobile-first; on larger viewports center a phone-width column (~390px).  
- Routes: `/`, `/signup`, `/home`, `/send`, `/history`, `/security`, `/safety`, `/console`.  
- Shared components: keypad, PIN dots, balance card, bottom nav, sheets, settings rows, primary button.  
- Stack: Nuxt 4, Vue 3, TypeScript. Styling via CSS variables + UnoCSS or scoped CSS — **not** Hubtel UI packages.

## Demo seed

| Field | Value |
|---|---|
| Phone | `0244123456` |
| Normal PIN | `1234` |
| Covert PIN | `7419` |
| Real balance | GHS 1,240.50 |
| Shadow balance | GHS 24.50 |
| Console token | from env (e.g. `console-dev-token`) |

## Verification

1. Signup → home with chosen balance; covert PIN rejected until Safety setup.  
2. Safety setup with flat decoy → logout → covert PIN opens shadow balance.  
3. Safety setup with percent decoy → shadow equals percent of real at setup time.  
4. Normal send debits real only.  
5. Covert send over shadow balance → insufficient funds.  
6. Covert send within shadow → real and shadow both drop; alert appears in console.  
7. Covert Safety flow → success UI; PIN/decoy unchanged; alert logged.  
8. No response DTO contains mode or wallet kind.

## Implementation note

This is a multi-step greenfield build. After this spec is accepted, create an implementation plan (and optionally scaffold the Hubtel Engineering Harness) before writing product code.

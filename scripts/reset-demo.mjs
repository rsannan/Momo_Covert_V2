#!/usr/bin/env node
/**
 * Wipe and recreate the demo account without restarting Nuxt.
 * Mirrors server/utils/seed.ts.
 */
import { randomBytes } from 'node:crypto'
import { hash } from '@node-rs/argon2'
import postgres from 'postgres'

const url = process.env.NUXT_DATABASE_URL || 'postgresql://momo:momo@127.0.0.1:5433/momo'
const sql = postgres(url, { max: 1 })

const DEMO = {
  msisdn: '0244123456',
  fullName: 'Ama Mensah',
  primaryPin: '1234',
  covertPin: '7419',
  realBalanceMinor: 124050,
  shadowBalanceMinor: 2450,
}

function newReference() {
  return `MM${Date.now().toString(36).toUpperCase()}${randomBytes(3).toString('hex').toUpperCase()}`
}

const options = { memoryCost: 19456, timeCost: 2, parallelism: 1 }
const [primaryHash, covertHash] = await Promise.all([
  hash(DEMO.primaryPin, options),
  hash(DEMO.covertPin, options),
])

await sql`DELETE FROM users WHERE msisdn = ${DEMO.msisdn}`

await sql.begin(async (tx) => {
  const [user] = await tx`
    INSERT INTO users (msisdn, full_name)
    VALUES (${DEMO.msisdn}, ${DEMO.fullName})
    RETURNING id
  `
  const [real] = await tx`
    INSERT INTO wallets (user_id, kind, balance_minor)
    VALUES (${user.id}::uuid, 'real', ${DEMO.realBalanceMinor})
    RETURNING id
  `
  const [shadow] = await tx`
    INSERT INTO wallets (user_id, kind, balance_minor)
    VALUES (${user.id}::uuid, 'shadow', ${DEMO.shadowBalanceMinor})
    RETURNING id
  `
  await tx`
    INSERT INTO credentials (user_id, slot, hash)
    VALUES
      (${user.id}::uuid, 'primary', ${primaryHash}),
      (${user.id}::uuid, 'covert', ${covertHash})
  `
  await tx`
    INSERT INTO safety_settings (user_id, active, plan, display_kind, display_value)
    VALUES (${user.id}::uuid, true, '3', 'flat', 2450)
  `
  await tx`
    INSERT INTO transactions (wallet_id, amount_minor, type, status, counterparty, reference)
    VALUES
      (${real.id}::uuid, 25000, 'receive', 'completed', 'Kwame Boateng', ${newReference()}),
      (${real.id}::uuid, 8000, 'send', 'completed', 'ECG Prepaid', ${newReference()}),
      (${real.id}::uuid, 1500, 'airtime', 'completed', 'MTN Airtime', ${newReference()}),
      (${real.id}::uuid, 12450, 'send', 'completed', 'Melcom Ghana', ${newReference()}),
      (${shadow.id}::uuid, 500, 'airtime', 'completed', 'MTN Airtime', ${newReference()}),
      (${shadow.id}::uuid, 1000, 'send', 'completed', 'Yaw Darko', ${newReference()})
  `
})

console.log(
  `Demo reset: ${DEMO.msisdn} (normal ${DEMO.primaryPin}, covert ${DEMO.covertPin}).`,
)
await sql.end()

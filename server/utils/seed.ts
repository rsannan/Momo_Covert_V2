import { hashPin } from './crypto'
import { newReference } from './money'
import { useDb } from './db'

export const DEMO = {
  msisdn: '0244123456',
  fullName: 'Ama Mensah',
  primaryPin: '1234',
  covertPin: '7419',
  realBalanceMinor: 124050,
  shadowBalanceMinor: 2450,
  displayKind: 'flat' as const,
  displayValue: 2450,
}

export async function seedDemoData(): Promise<'seeded' | 'present'> {
  const sql = useDb()
  const [existing] = await sql<{ id: string }[]>`
    SELECT id FROM users WHERE msisdn = ${DEMO.msisdn} LIMIT 1
  `
  if (existing) return 'present'

  const [primaryHash, covertHash] = await Promise.all([
    hashPin(DEMO.primaryPin),
    hashPin(DEMO.covertPin),
  ])

  await sql.begin(async (tx) => {
    const [user] = await tx<{ id: string }[]>`
      INSERT INTO users (msisdn, full_name)
      VALUES (${DEMO.msisdn}, ${DEMO.fullName})
      RETURNING id
    `
    if (!user) throw new Error('failed_to_create_user')

    const [real] = await tx<{ id: string }[]>`
      INSERT INTO wallets (user_id, kind, balance_minor)
      VALUES (${user.id}::uuid, 'real', ${DEMO.realBalanceMinor})
      RETURNING id
    `
    const [shadow] = await tx<{ id: string }[]>`
      INSERT INTO wallets (user_id, kind, balance_minor)
      VALUES (${user.id}::uuid, 'shadow', ${DEMO.shadowBalanceMinor})
      RETURNING id
    `
    if (!real || !shadow) throw new Error('failed_to_create_wallets')

    await tx`
      INSERT INTO credentials (user_id, slot, hash)
      VALUES
        (${user.id}::uuid, 'primary', ${primaryHash}),
        (${user.id}::uuid, 'covert', ${covertHash})
    `

    await tx`
      INSERT INTO safety_settings (user_id, active, plan, display_kind, display_value)
      VALUES (${user.id}::uuid, true, '3', ${DEMO.displayKind}, ${DEMO.displayValue})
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

  return 'seeded'
}

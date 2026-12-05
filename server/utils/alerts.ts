import { formatGhs } from './money'
import { withDb } from './db'
import type { SessionRow, UserRow } from './types'

export async function logAlert(input: {
  session: SessionRow
  user: UserRow
  kind: 'covert_login' | 'covert_send' | 'covert_safety'
  body: string
}) {
  // Own short-lived client — may run after the HTTP response closes the request DB.
  await withDb(async (sql) => {
    await sql`
      INSERT INTO alerts (session_id, user_id, kind, status, body)
      VALUES (
        ${input.session.id}::uuid,
        ${input.user.id}::uuid,
        ${input.kind},
        'simulated',
        ${input.body}
      )
    `
  })
}

export function covertLoginBody(user: UserRow, session: SessionRow): string {
  return `MoMo safety alert: ${user.full_name} (${user.msisdn}) opened the wallet with the Safety PIN at ${new Date(session.started_at).toISOString()}.`
}

export function covertSendBody(
  user: UserRow,
  amountMinor: number,
  counterparty: string,
  reference: string,
): string {
  return `MoMo safety alert: ${user.full_name} sent ${formatGhs(amountMinor)} to ${counterparty} (ref ${reference}) while in Safety mode.`
}

export function covertSafetyBody(user: UserRow): string {
  return `MoMo safety alert: ${user.full_name} completed the MoMo Safety flow under duress. PIN/decoy changes were discarded.`
}

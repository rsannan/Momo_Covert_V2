import { useDb } from '../../utils/db'
import type { AlertRow } from '../../utils/types'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const token =
    getHeader(event, 'x-console-token') ||
    getQuery(event).token ||
    getCookie(event, 'momo_console')

  if (!token || token !== config.consoleToken) {
    throw createError({ statusCode: 401, statusMessage: 'unauthorized' })
  }

  const sql = useDb()
  const rows = await sql<(AlertRow & { msisdn: string; full_name: string })[]>`
    SELECT a.*, u.msisdn, u.full_name
    FROM alerts a
    JOIN users u ON u.id = a.user_id
    ORDER BY a.created_at DESC
    LIMIT 100
  `

  return {
    alerts: rows.map((row) => ({
      id: row.id,
      kind: row.kind,
      status: row.status,
      body: row.body,
      msisdn: row.msisdn,
      fullName: row.full_name,
      createdAt: new Date(row.created_at).toISOString(),
    })),
  }
})

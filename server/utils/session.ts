import type { H3Event } from 'h3'
import { useDb } from './db'
import type { SessionRow, UserRow } from './types'

const COOKIE = 'momo_session'

export async function createSession(input: {
  userId: string
  mode: 'normal' | 'covert'
  device?: string | null
  ip?: string | null
}): Promise<SessionRow> {
  const sql = useDb()
  const [row] = await sql<SessionRow[]>`
    INSERT INTO sessions (user_id, mode, device, ip)
    VALUES (${input.userId}, ${input.mode}, ${input.device ?? null}, ${input.ip ?? null})
    RETURNING *
  `
  if (!row) throw createError({ statusCode: 500, statusMessage: 'session_failed' })
  return row
}

export function setSessionCookie(event: H3Event, sessionId: string) {
  setCookie(event, COOKIE, sessionId, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 7,
  })
}

export function clearSessionCookie(event: H3Event) {
  deleteCookie(event, COOKIE, { path: '/' })
}

export async function requireAuth(event: H3Event): Promise<{
  session: SessionRow
  user: UserRow
}> {
  const sessionId = getCookie(event, COOKIE)
  if (!sessionId) {
    throw createError({ statusCode: 401, statusMessage: 'unauthorized' })
  }

  const sql = useDb()
  const [session] = await sql<SessionRow[]>`
    SELECT * FROM sessions
    WHERE id = ${sessionId}::uuid AND ended_at IS NULL
    LIMIT 1
  `
  if (!session) {
    clearSessionCookie(event)
    throw createError({ statusCode: 401, statusMessage: 'unauthorized' })
  }

  const [user] = await sql<UserRow[]>`
    SELECT * FROM users WHERE id = ${session.user_id}::uuid LIMIT 1
  `
  if (!user) {
    throw createError({ statusCode: 401, statusMessage: 'unauthorized' })
  }

  return { session, user }
}

export async function endSession(sessionId: string) {
  const sql = useDb()
  await sql`
    UPDATE sessions SET ended_at = now()
    WHERE id = ${sessionId}::uuid AND ended_at IS NULL
  `
}

import type { H3Event } from 'h3'
import postgres from 'postgres'

export type Sql = ReturnType<typeof postgres>

type DbContext = {
  sql?: Sql
  _closeSql?: () => Promise<void>
}

function isLocalHost(hostname: string) {
  return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1'
}

function resolveDatabaseUrl(): string {
  const config = useRuntimeConfig()
  const url = config.databaseUrl || process.env.NUXT_DATABASE_URL || process.env.DATABASE_URL
  if (!url) {
    throw createError({ statusCode: 500, statusMessage: 'database_not_configured' })
  }
  try {
    void new URL(url)
  } catch {
    throw createError({ statusCode: 500, statusMessage: 'database_url_invalid' })
  }
  return url
}

function createSql(url: string): Sql {
  const hostname = new URL(url).hostname
  const local = isLocalHost(hostname)
  return postgres(url, {
    // One connection per client instance — pooler handles fan-out across isolates.
    max: local ? 10 : 1,
    prepare: false,
    // Serverless: release pooler slots quickly when idle.
    idle_timeout: local ? 0 : 5,
    max_lifetime: local ? 0 : 60 * 2,
    connect_timeout: 8,
    ssl: local ? false : 'require',
    // Skip startup type fetch — fewer round-trips on cold connect via PgBouncer.
    fetch_types: false,
    connection: {
      // Fail hung queries instead of pinning a pooler slot indefinitely.
      statement_timeout: '12s',
    },
  })
}

async function endSql(client: Sql | undefined) {
  if (!client) return
  await client.end({ timeout: 2 }).catch(() => {})
}

/** Short-lived client for background work (alerts) that may outlive the HTTP response. */
export async function withDb<T>(fn: (sql: Sql) => Promise<T>): Promise<T> {
  const sql = createSql(resolveDatabaseUrl())
  try {
    return await fn(sql)
  } finally {
    await endSql(sql)
  }
}

/**
 * Request-scoped DB client on Vercel: opened on first use, closed after the response
 * so warm isolates do not keep pooler slots forever.
 *
 * Outside a request (local seed), falls back to a process singleton.
 */
export function useDb(): Sql {
  const url = resolveDatabaseUrl()
  const local = isLocalHost(new URL(url).hostname)

  try {
    const event = useEvent()
    const ctx = event.context as DbContext
    if (!ctx.sql) {
      ctx.sql = createSql(url)
      ctx._closeSql = async () => {
        const client = ctx.sql
        ctx.sql = undefined
        ctx._closeSql = undefined
        await endSql(client)
      }
    }
    return ctx.sql
  } catch {
    // No request event (plugins / scripts).
  }

  if (local) {
    localSingleton ??= createSql(url)
    return localSingleton
  }

  // Production non-request callers should prefer withDb(); this still avoids a sticky singleton.
  return createSql(url)
}

export async function closeRequestDb(event: H3Event | undefined) {
  const close = (event?.context as DbContext | undefined)?._closeSql
  if (close) await close()
}

let localSingleton: Sql | null = null

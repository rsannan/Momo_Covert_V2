import postgres from 'postgres'

let sql: ReturnType<typeof postgres> | null = null

function isLocalHost(hostname: string) {
  return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1'
}

export function useDb() {
  if (sql) return sql
  const config = useRuntimeConfig()
  const url = config.databaseUrl || process.env.NUXT_DATABASE_URL || process.env.DATABASE_URL
  if (!url) {
    throw createError({ statusCode: 500, statusMessage: 'database_not_configured' })
  }

  let hostname = ''
  try {
    hostname = new URL(url).hostname
  } catch {
    throw createError({ statusCode: 500, statusMessage: 'database_url_invalid' })
  }

  // Vercel (and most serverless) is IPv4-only. Supabase direct hosts are IPv6-only,
  // so production must use the Transaction/Session pooler URI from Supabase Connect.
  const local = isLocalHost(hostname)
  sql = postgres(url, {
    // One connection per warm isolate — pooler handles fan-out.
    max: local ? 10 : 1,
    prepare: false,
    ssl: local ? false : 'require',
    connect_timeout: 10,
  })
  return sql
}

export type Sql = ReturnType<typeof useDb>

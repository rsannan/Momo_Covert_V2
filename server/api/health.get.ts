import { useDb } from '../utils/db'

export default defineEventHandler(async () => {
  const config = useRuntimeConfig()
  const url = config.databaseUrl || process.env.NUXT_DATABASE_URL || process.env.DATABASE_URL
  if (!url) {
    return {
      ok: false,
      databaseConfigured: false,
      database: 'missing',
      hint: 'Set NUXT_DATABASE_URL on Vercel to the Supabase Transaction pooler URI (Connect → Transaction).',
    }
  }

  let host = 'unknown'
  try {
    host = new URL(url).hostname
  } catch {
    return { ok: false, databaseConfigured: true, database: 'invalid_url', host }
  }

  try {
    const sql = useDb()
    await sql`select 1 as ok`
    return {
      ok: true,
      databaseConfigured: true,
      database: 'ok',
      host,
      pooler: host.includes('pooler.supabase.com'),
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'unknown'
    return {
      ok: false,
      databaseConfigured: true,
      database: 'error',
      host,
      pooler: host.includes('pooler.supabase.com'),
      // Safe: no credentials — helps distinguish IPv6/direct vs pooler/auth failures.
      error: message.slice(0, 180),
      hint: host.startsWith('db.')
        ? 'This looks like a direct Supabase host (IPv6-only). Vercel needs the shared pooler URI from Connect → Transaction.'
        : 'Check the pooler username (postgres.<project-ref>), password, and that NUXT_DATABASE_URL is set for Production.',
    }
  }
})

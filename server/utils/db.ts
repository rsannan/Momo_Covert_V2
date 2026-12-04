import postgres from 'postgres'

let sql: ReturnType<typeof postgres> | null = null

export function useDb() {
  if (sql) return sql
  const config = useRuntimeConfig()
  const url = config.databaseUrl || process.env.NUXT_DATABASE_URL || process.env.DATABASE_URL
  if (!url) {
    throw createError({ statusCode: 500, statusMessage: 'database_not_configured' })
  }
  sql = postgres(url, { max: 10, prepare: false })
  return sql
}

export type Sql = ReturnType<typeof useDb>

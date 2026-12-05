/**
 * Seed must not block Nitro startup. On Vercel, awaiting DB here pins the
 * isolate until the pooler answers — when the pool is busy that looks like
 * login/health hanging forever with 0 bytes.
 *
 * Production skips auto-seed unless NUXT_SEED_DEMO=1 (demo data should already exist).
 */
export default defineNitroPlugin(() => {
  if (!process.env.NUXT_DATABASE_URL && !process.env.DATABASE_URL) {
    console.warn('[db] No NUXT_DATABASE_URL — skip seed until configured.')
    return
  }

  const isProd = process.env.NODE_ENV === 'production' || process.env.VERCEL === '1'
  if (isProd && process.env.NUXT_SEED_DEMO !== '1') {
    return
  }

  void seedDemoData()
    .then((result) => {
      if (result === 'seeded') {
        console.log(
          `[db] Seeded demo user ${DEMO.msisdn} (normal PIN ${DEMO.primaryPin}, covert PIN ${DEMO.covertPin}).`,
        )
      } else {
        console.log('[db] Demo data already present.')
      }
    })
    .catch((error) => {
      console.error('[db] Seed failed:', error)
    })
})

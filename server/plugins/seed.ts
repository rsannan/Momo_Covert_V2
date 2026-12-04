export default defineNitroPlugin(async () => {
  if (!process.env.NUXT_DATABASE_URL && !process.env.DATABASE_URL) {
    console.warn('[db] No NUXT_DATABASE_URL — skip seed until configured.')
    return
  }

  try {
    const result = await seedDemoData()
    if (result === 'seeded') {
      console.log(
        `[db] Seeded demo user ${DEMO.msisdn} (normal PIN ${DEMO.primaryPin}, covert PIN ${DEMO.covertPin}).`,
      )
    } else {
      console.log('[db] Demo data already present.')
    }
  } catch (error) {
    console.error('[db] Seed failed:', error)
  }
})

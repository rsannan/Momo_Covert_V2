/**
 * Close the request-scoped Postgres client after every response/error so Vercel
 * warm isolates cannot accumulate Supabase pooler slots.
 */
export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('afterResponse', async (event) => {
    await closeRequestDb(event)
  })

  nitroApp.hooks.hook('error', async (_error, params) => {
    await closeRequestDb(params.event)
  })
})

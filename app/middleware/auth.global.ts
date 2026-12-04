export default defineNuxtRouteMiddleware(async (to) => {
  const publicPaths = new Set(['/', '/signup', '/console'])
  const { user, ready, refreshMe } = useSession()

  if (!ready.value) {
    await refreshMe()
  }

  if (publicPaths.has(to.path)) {
    if (user.value && (to.path === '/' || to.path === '/signup')) {
      return navigateTo('/home')
    }
    return
  }

  if (!user.value) {
    return navigateTo('/')
  }
})

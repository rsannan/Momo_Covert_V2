export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  css: ['~/assets/css/main.css'],
  runtimeConfig: {
    databaseUrl: '',
    consoleToken: 'console-dev-token',
  },
  app: {
    head: {
      title: 'MTN MoMo',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover' },
        { name: 'description', content: 'MTN MoMo — MoMo Safety PIN demo. Not affiliated with MTN.' },
        { name: 'theme-color', content: '#FFCC00' },
        { name: 'application-name', content: 'MTN MoMo' },
        { name: 'apple-mobile-web-app-title', content: 'MTN MoMo' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32.png' },
        { rel: 'apple-touch-icon', href: '/favicon-momo-covert.png' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&display=swap',
        },
      ],
    },
  },
})


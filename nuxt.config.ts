// PreOrderAni - Nuxt 3 using the `app/` directory convention (Nuxt 4 layout).
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  future: { compatibilityVersion: 4 },
  devtools: { enabled: false },

  runtimeConfig: {
    public: {
      apiBase: 'https://preorderani-backend-109.onrender.com/api',
    },
  },

  // The auth token and startup data are browser-managed, so run as an SPA.
  ssr: false,

  // Component folders are organizational only: <AppButton/> not <GlobalAppButton/>.
  components: [{ path: "~/components", pathPrefix: false }],

  modules: ['@pinia/nuxt', '@nuxtjs/tailwindcss'],
  tailwindcss: {
    cssPath: '~/assets/css/main.css',
    configPath: 'tailwind.config.ts',
  },

  app: {
    head: {
      title: 'PreOrderAni',
      htmlAttrs: { lang: 'en' },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Reserve fresh harvests directly from local farmers.' },
      ],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    },
  },

  typescript: { strict: true, typeCheck: false },
})

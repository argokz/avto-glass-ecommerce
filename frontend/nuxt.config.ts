// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  devtools: { enabled: true },

  modules: [
    '@nuxtjs/tailwindcss',
    '@pinia/nuxt',
    '@nuxt/image',
    '@vueuse/nuxt',
  ],

  // Runtime Config
  runtimeConfig: {
    // Серверные переменные (не доступны на клиенте)
    apiSecret: '',

    // Публичные переменные
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || 'http://localhost:9000',
      siteName: process.env.NUXT_PUBLIC_SITE_NAME || 'АвтоСтекло',
      siteUrl: process.env.NUXT_PUBLIC_SITE_URL || 'http://localhost:3000',
    },
  },

  // App Config
  app: {
    head: {
      title: 'АвтоСтекло — Интернет-магазин автомобильных стекол',
      htmlAttrs: {
        lang: 'ru',
      },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content:
            'Продажа автостекол оптом и в розницу. Подбор по марке и модели автомобиля. Доставка по Казахстану.',
        },
        { name: 'format-detection', content: 'telephone=no' },
        // Open Graph
        { property: 'og:type', content: 'website' },
        { property: 'og:locale', content: 'ru_RU' },
        {
          property: 'og:title',
          content: 'АвтоСтекло — Интернет-магазин автомобильных стекол',
        },
        {
          property: 'og:description',
          content: 'Продажа автостекол оптом и в розницу. Подбор по марке и модели.',
        },
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        // Fonts
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        {
          rel: 'preconnect',
          href: 'https://fonts.gstatic.com',
          crossorigin: '',
        },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&family=Open+Sans:wght@400;500;600&display=swap',
        },
      ],
    },
  },

  // SSR
  ssr: true,

  // Route Rules для гибридного рендеринга
  routeRules: {
    '/': { prerender: true },
    '/catalog/**': { swr: 3600 }, // Кэш 1 час
    '/product/**': { swr: 1800 }, // Кэш 30 минут
    '/account/**': { ssr: false }, // Только клиент
    '/checkout/**': { ssr: false },
    '/admin/**': { ssr: false },
  },

  // TypeScript
  typescript: {
    strict: true,
    shim: false,
  },

  // Tailwind
  tailwindcss: {
    cssPath: '~/assets/css/main.css',
    configPath: 'tailwind.config.ts',
  },

  // Pinia
  pinia: {
    storesDirs: ['./stores/**'],
  },

  // Image
  image: {
    domains: ['localhost', 'cdn.avtoglass.kz'],
    quality: 80,
    format: ['webp', 'jpg'],
  },

  // Build
  build: {
    transpile: [],
  },

  // Nitro
  nitro: {
    compressPublicAssets: true,
  },

  // Experimental
  experimental: {
    payloadExtraction: true,
  },

  compatibilityDate: '2024-12-19',
})



// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  srcDir: 'app/',

  devtools: { enabled: false },

  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      title: 'RALLY COACH — AI Motion Analysis for Racket Sports',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'theme-color', content: '#0A0D0F' },
        {
          name: 'description',
          content:
            'RALLY COACH is an AI-powered motion analysis platform for tennis, badminton, table tennis, pickleball and squash. Analyse your technique, track progress and train smarter.'
        },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' },
        { name: 'format-detection', content: 'telephone=no' }
      ],
      link: [
        { rel: 'icon', href: '/icons/favicon.svg', type: 'image/svg+xml' },
        { rel: 'manifest', href: '/manifest.webmanifest' },
        { rel: 'apple-touch-icon', href: '/icons/apple-touch-icon.png' }
      ]
    },
    pageTransition: { name: 'page', mode: 'out-in' },
    layoutTransition: { name: 'layout', mode: 'out-in' }
  },

  css: ['~/assets/css/main.css'],

  components: [{ path: '~/components', pathPrefix: false }],

  modules: ['@nuxtjs/tailwindcss', '@nuxtjs/color-mode', '@pinia/nuxt', '@vueuse/nuxt', '@vite-pwa/nuxt'],

  tailwindcss: {
    cssPath: '~/assets/css/main.css',
    configPath: 'tailwind.config',
    viewer: false
  },

  colorMode: {
    classSuffix: '',
    preference: 'dark',
    fallback: 'dark',
    storageKey: 'rally-coach-theme',
    dataValue: 'theme'
  },

  runtimeConfig: {
    public: {
      // Empty by default: the app runs against local fixtures until a backend exists.
      apiBaseUrl: process.env.NUXT_PUBLIC_API_BASE_URL || '',
      demoMode: true
    }
  },

  pwa: {
    registerType: 'autoUpdate',
    manifest: {
      name: 'RALLY COACH',
      short_name: 'Rally',
      description: 'AI-powered racket sport motion analysis.',
      theme_color: '#0A0D0F',
      background_color: '#0A0D0F',
      display: 'standalone',
      orientation: 'portrait',
      start_url: '/dashboard',
      scope: '/',
      icons: [
        { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
        { src: '/icons/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
      ]
    },
    workbox: {
      navigateFallback: '/',
      globPatterns: ['**/*.{js,css,html,png,svg,ico,woff2}'],
      runtimeCaching: [
        {
          urlPattern: ({ url }) => url.pathname.startsWith('/_nuxt/'),
          handler: 'CacheFirst',
          options: { cacheName: 'rally-static', expiration: { maxEntries: 120, maxAgeSeconds: 60 * 60 * 24 * 30 } }
        }
      ]
    },
    devOptions: { enabled: true, suppressWarnings: true },
    client: { installPrompt: true }
  },

  typescript: {
    strict: true,
    shim: false,
    typeCheck: false
  },

  experimental: {
    viewTransition: false,
    appManifest: true
  },
})

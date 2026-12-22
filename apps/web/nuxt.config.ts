// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  devtools: {
    enabled: true,
  },

  modules: [
    '@nuxt/ui',
    '@nuxtjs/mdc',
    '@pinia/nuxt',
    'pinia-plugin-persistedstate/nuxt',
    '@nuxt/image',
    '@nuxtjs/seo',
    '@vercel/speed-insights',
    '@vercel/analytics',
  ],

  ogImage: {
    enabled: false,
  },

  // Bundled with @nuxtjs/seo and on by default. AI Ready publishes llms.txt and Markdown
  // copies of every page, and signals in robots.txt that AI use of the content is allowed.
  aiReady: false,
  skewProtection: false,

  css: ['~/assets/css/main.css'],

  features: {
    // When styles are inlined, @nuxt/fonts also inlines every @font-face rule. The Chinese font has
    // hundreds of them, which would add about 700 kB to each page instead of one cached stylesheet.
    inlineStyles: false,
  },

  icon: {
    clientBundle: {
      scan: true,
      sizeLimitKb: 512,
    },
  },

  routeRules: {
    '/**': {
      isr: 1 * 60 * 60,
    },
    '/rpc/**': {
      isr: false,
    },
    '/about': {
      prerender: true,
    },
    '/art-activities': {
      prerender: true,
    },
    '/contact': {
      prerender: true,
    },
  },

  build: {
    // Inline so Nitro can replace __VUE_PROD_DEVTOOLS__ during prerender
    transpile: ['pinia'],
  },

  site: {
    name: 'Jiansheng Art',
    url: 'https://jiansheng.art',
    indexable: true,
  },

  compatibilityDate: '2025-12-14',
});

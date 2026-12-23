// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ['@nuxt/eslint'],
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  typescript: {
    strict: true,
    // The demo mock runs in the browser and lives outside `app/` and the layers (ADR 0226).
    tsConfig: { include: ['../demo/**/*'] },
    // Typecheck the Playwright files too (paths are relative to `.nuxt/`).
    nodeTsConfig: {
      compilerOptions: { types: ['node'] },
      include: [
        '../playwright.config.ts',
        '../playwright/**/*',
        '../layers/*/e2e/**/*',
      ],
    },
  },
})

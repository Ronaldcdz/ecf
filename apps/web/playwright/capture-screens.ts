/**
 * Takes the README screenshots (ADR 0231): two on desktop and three on a phone, with the sample data.
 * Run it again when one of those screens changes, against a published or built app:
 *
 *   node playwright/capture-screens.ts https://ecf-rd.vercel.app
 */
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium, devices, type BrowserContextOptions } from '@playwright/test'

const baseURL = process.argv[2]
if (!baseURL) {
  console.error('Usage: node playwright/capture-screens.ts <base URL>')
  process.exit(1)
}

const OUTPUT = fileURLToPath(new URL('../../../docs/demo/', import.meta.url))
mkdirSync(OUTPUT, { recursive: true })
const browser = await chromium.launch()

/** Signs in with the demo account and stops at the invoice list, with its data loaded. */
async function openDemo(options: BrowserContextOptions) {
  const context = await browser.newContext({
    baseURL,
    locale: 'es-DO',
    timezoneId: 'America/Santo_Domingo',
    ...options,
  })
  // Light mode: the GIF already shows the dark one.
  await context.addInitScript(() =>
    localStorage.setItem('nuxt-color-mode', 'light'),
  )
  const page = await context.newPage()
  await page.goto('/login', { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: 'Entrar como demo' }).click()
  await page.getByRole('button', { name: 'Entrar', exact: true }).click()
  await page.waitForURL((url) => url.pathname === '/facturas')
  await page
    .getByText(/^E3[12]\d{10}$/)
    .first()
    .waitFor()
  const capture = async (name: string) => {
    await page.mouse.move(0, 0)
    await page.waitForTimeout(500)
    await page.screenshot({
      path: join(OUTPUT, `${name}.png`),
      animations: 'disabled',
    })
  }
  return { page, capture }
}

const desktop = await openDemo({ viewport: { width: 1280, height: 800 } })
await desktop.capture('facturas-escritorio')
await desktop.page.goto('/clientes', { waitUntil: 'networkidle' })
await desktop.page.getByText('Ferretería El Progreso SRL').first().waitFor()
await desktop.capture('clientes-escritorio')

const phone = await openDemo(devices['iPhone 13'])
await phone.capture('facturas-movil')
await phone.page
  .getByRole('link')
  .filter({ hasText: 'Aceptado' })
  .first()
  .click()
await phone.page.getByText('Comprobante aceptado.').waitFor()
await phone.capture('factura-movil')
await phone.page.goto('/facturas/nueva', { waitUntil: 'networkidle' })
await phone.page
  .getByPlaceholder('Buscar por nombre, RNC o cédula')
  .fill('Ferreter')
await phone.page
  .getByRole('option', { name: 'Ferretería El Progreso SRL' })
  .click()
await phone.page.evaluate(() => scrollTo(0, 0))
await phone.capture('nueva-factura-movil')

await browser.close()

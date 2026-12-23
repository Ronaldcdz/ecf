/**
 * Records the GIF of the README (S10, ADR 0221): demo account, invoice 31, preview, emit and "Aceptado".
 * Run it again when one of those screens changes. It needs ffmpeg and a published or built app, because the
 * development server is slow and shows its own tools:
 *
 *   node playwright/record-demo.ts https://ecf-rd.vercel.app
 */
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium, type Locator } from '@playwright/test'

const baseUrl = process.argv[2]
if (!baseUrl) {
  console.error('Usage: node playwright/record-demo.ts <base URL>')
  process.exit(1)
}

const OUTPUT = fileURLToPath(
  new URL('../../../docs/demo/recorrido.gif', import.meta.url),
)
const SIZE = { width: 1280, height: 720 }
const GIF_WIDTH = 960
const FPS = 10

const videoDir = mkdtempSync(join(tmpdir(), 'ecf-demo-gif-'))
const browser = await chromium.launch()
const context = await browser.newContext({
  baseURL: baseUrl,
  viewport: SIZE,
  locale: 'es-DO',
  timezoneId: 'America/Santo_Domingo',
  recordVideo: { dir: videoDir, size: SIZE },
})

// Playwright records no mouse pointer: draw one that follows it, so the clicks can be understood.
await context.addInitScript(() => {
  addEventListener('DOMContentLoaded', () => {
    const pointer = document.createElement('div')
    pointer.style.cssText =
      'position:fixed;left:-40px;top:-40px;width:22px;height:22px;margin:-11px 0 0 -11px;z-index:2147483647;' +
      'border-radius:50%;background:rgb(250 204 21 / .55);border:2px solid rgb(250 204 21);pointer-events:none'
    // On <html>, outside what Vue controls.
    document.documentElement.append(pointer)
    addEventListener(
      'mousemove',
      (event) => {
        pointer.style.left = `${event.clientX}px`
        pointer.style.top = `${event.clientY}px`
      },
      true,
    )
  })
})

const startedAt = Date.now()
const page = await context.newPage()
page.setDefaultTimeout(30_000)

/** Waits that say nothing, in seconds of the video: they are cut from the GIF. */
const cuts: [from: number, to: number][] = []
const now = () => (Date.now() - startedAt) / 1000
const pause = (ms: number) => page.waitForTimeout(ms)

async function cutWhile(wait: () => Promise<unknown>) {
  const from = now()
  await wait()
  cuts.push([from, now()])
}

async function click(target: Locator) {
  await target.scrollIntoViewIfNeeded()
  const box = await target.boundingBox()
  if (!box) throw new Error(`Nothing to click: ${target}`)
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, {
    steps: 12,
  })
  await pause(250)
  await target.click()
}

async function type(target: Locator, text: string) {
  await click(target)
  await target.pressSequentially(text, { delay: 45 })
}

await cutWhile(() => page.goto('/login', { waitUntil: 'networkidle' }))
await pause(1500)
await click(page.getByRole('button', { name: 'Entrar como demo' }))
await pause(500)
await click(page.getByRole('button', { name: 'Entrar', exact: true }))
await cutWhile(async () => {
  await page.waitForURL((url) => url.pathname === '/facturas')
  await page.getByRole('table').waitFor()
})
await pause(1500)

await click(page.getByRole('link', { name: 'Nueva factura' }).last())
await cutWhile(async () => {
  await page.waitForURL((url) => url.pathname === '/facturas/nueva')
  await page.waitForLoadState('networkidle')
  await pause(800)
})
await pause(600)
await type(page.getByPlaceholder('Buscar por nombre, RNC o cédula'), 'Ferreter')
await click(page.getByRole('option', { name: 'Ferretería El Progreso SRL' }))
await pause(500)

const line = page
  .getByRole('table', { name: 'Líneas de la factura' })
  .locator('tbody tr')
  .first()
await type(
  line.getByRole('combobox', { name: 'Servicio', exact: true }),
  'Soporte técnico',
)
await pause(300)
await page.keyboard.press('Tab')
await type(line.getByRole('textbox', { name: 'Precio sin ITBIS' }), '4000')
await click(line.getByRole('combobox', { name: 'Tasa de ITBIS' }))
await click(page.getByRole('option', { name: '18 %', exact: true }))
await pause(800)

await click(page.getByRole('button', { name: 'Vista previa' }))
const preview = page.getByRole('dialog', { name: 'Vista previa' })
await preview.getByRole('article').first().waitFor()
await pause(2200)
await click(preview.getByRole('button', { name: 'Volver a editar' }).first())
await preview.waitFor({ state: 'hidden' })
await pause(300)

await click(page.getByRole('button', { name: 'Emitir factura' }))
await cutWhile(() => page.waitForURL(/\/facturas\/[0-9a-f-]{36}$/))
await pause(2000)
await cutWhile(() =>
  page
    .getByText(/^Aceptad[oa]\.?$/)
    .first()
    .waitFor(),
)
await pause(3000)

const video = page.video()
await context.close()
await browser.close()
if (!video) throw new Error('Playwright saved no video')

const dropped = cuts
  .map(([from, to]) => `between(t,${from.toFixed(2)},${to.toFixed(2)})`)
  .join('+')
mkdirSync(dirname(OUTPUT), { recursive: true })
execFileSync('ffmpeg', [
  ...['-y', '-loglevel', 'error', '-i', await video.path()],
  '-filter_complex',
  `select='not(${dropped})',setpts=N/FRAME_RATE/TB,fps=${FPS},scale=${GIF_WIDTH}:-1:flags=lanczos,` +
    'split[a][b];[a]palettegen=max_colors=128:stats_mode=diff[p];' +
    '[b][p]paletteuse=dither=none:diff_mode=rectangle',
  OUTPUT,
])
rmSync(videoDir, { recursive: true })

const seconds = execFileSync('ffprobe', [
  ...['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0'],
  OUTPUT,
])
console.log(
  `${OUTPUT}: ${Number(seconds).toFixed(1)} s, ${(statSync(OUTPUT).size / 1024 / 1024).toFixed(1)} MB`,
)

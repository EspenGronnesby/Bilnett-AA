// PNG-ene til nettsiden fra SVG-ene som lag_ikon.py lager. Trenger Playwright (npx playwright).
// Kjør: node tools/ikon/png.mjs <sti til playwright/index.mjs>
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const { chromium } = await import(process.argv[2] ?? 'playwright')
const jobs = [['web/public/icon.svg', 'web/public/icon-192.png', 192], ['web/public/icon.svg', 'web/public/icon-512.png', 512],
  ['tools/ikon/icon-maskable.svg', 'web/public/icon-maskable-512.png', 512], ['tools/ikon/icon-full.svg', 'web/public/apple-touch-icon.png', 180]]
const b = await chromium.launch()
for (const [src, out, size] of jobs) {
  const p = await b.newPage({ viewport: { width: size, height: size } })
  const svg = readFileSync(join(root, src), 'utf8').replace('<svg ', `<svg width="${size}" height="${size}" `)
  await p.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`)
  await p.screenshot({ path: join(root, out), omitBackground: true })
}
await b.close()
console.log('ok')

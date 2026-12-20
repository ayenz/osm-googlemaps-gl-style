// Usage: BASE_URL=https://host/path CHROME_BIN=... FONTS_DIR=... node src/build.mjs
import fs from 'node:fs'
import { createRequire } from 'node:module'
import { chromium } from 'playwright'
import { buildStyle } from './style.mjs'
import { writeSprites } from './sprite.mjs'
const { combine } = createRequire(import.meta.url)('@mapbox/glyph-pbf-composite')
const base = (process.env.BASE_URL || 'http://127.0.0.1:8099').replace(/\/$/, ''), fonts = process.env.FONTS_DIR || '.cache/fonts'
fs.mkdirSync('dist', { recursive: true })
// Roboto lacks many scripts, so every range is filled up with Noto Sans.
for (const [out, stack] of [['Roboto Regular', ['Roboto Regular', 'Noto Sans Regular']], ['Roboto Medium', ['Roboto Medium', 'Noto Sans Bold']]]) {
  if (fs.existsSync(`dist/fonts/${out}/65280-65535.pbf`)) continue
  fs.mkdirSync(`dist/fonts/${out}`, { recursive: true })
  for (let i = 0; i < 65536; i += 256) {
    const f = `${i}-${i + 255}.pbf`, parts = stack.map((s) => `${fonts}/${s}/${f}`).filter((p) => fs.existsSync(p)).map((p) => fs.readFileSync(p))
    if (parts.length) fs.writeFileSync(`dist/fonts/${out}/${f}`, parts.length > 1 ? combine(parts, out) : parts[0])
  }
}
const b = await chromium.launch({ executablePath: process.env.CHROME_BIN || undefined })
for (const [theme, file, sprite] of [['light', 'style.json', 'sprite'], ['dark', 'dark.json', 'sprite-dark']]) {
  await writeSprites(b, 'dist', theme, sprite)
  fs.writeFileSync(`dist/${file}`, JSON.stringify(buildStyle(base, theme, sprite)))
}
await b.close()
// Demo page with a local copy of MapLibre.
fs.mkdirSync('dist/lib', { recursive: true })
for (const f of ['maplibre-gl.mjs', 'maplibre-gl-shared.mjs', 'maplibre-gl-worker.mjs', 'maplibre-gl.css']) fs.copyFileSync(`node_modules/maplibre-gl/dist/${f}`, `dist/lib/${f}`)
fs.copyFileSync('src/index.html', 'dist/index.html')
fs.cpSync('licenses', 'dist/licenses', { recursive: true })
fs.writeFileSync('dist/.nojekyll', '')
console.log('built for', base)

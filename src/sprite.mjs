// Draws the sprite sheet in headless Chrome from Material icons (Apache-2.0).
import fs from 'node:fs'
import { POIS, TRANSIT } from './poi.mjs'
import { CATEGORIES, SPRITE } from './palettes.mjs'
const icon = (n) => fs.readFileSync(new URL(`../node_modules/@material-design-icons/svg/filled/${n}.svg`, import.meta.url), 'utf8').replace(/^[\s\S]*?<svg[^>]*>|<\/svg>\s*$/g, '')
const glyph = (name, x, y, s, ink) => name === 'dot' ? `<circle cx="${x + s / 2}" cy="${y + s / 2}" r="${s * 0.24}" fill="${ink}"/>`
  : name === null ? `<path d="M${x + s * .27} ${y + s * .2}v${s * .6}M${x + s * .73} ${y + s * .2}v${s * .6}M${x + s * .27} ${y + s * .5}h${s * .46}" stroke="${ink}" stroke-width="${s * .17}" fill="none"/>`
  : `<g transform="translate(${x} ${y}) scale(${s / 24})" fill="${ink}">${icon(name)}</g>`
const pin = (c, g, t) => [28, 32, `<path d="M14 30.4 L9.6 25.2 A12 12 0 1 1 18.4 25.2Z" fill="${t.ring}" stroke="${t.edge}" stroke-width=".8"/><path d="M14 28.4l-3.6-4.2h7.2z" fill="${c}"/><circle cx="14" cy="14" r="10.6" fill="${c}"/>${glyph(g, 7, 7, 14, t.glyph)}`]
export function icons(theme) {
  const o = {}, t = SPRITE[theme], colour = (c) => CATEGORIES[c][theme === 'dark' ? 2 : 0]
  for (const [n, c, g] of POIS) o[`pin-${n}`] = pin(colour(c), g, t)
  o['pin-airport'] = pin(colour('airport'), 'flight', t)
  for (const [n, g] of TRANSIT) o[`transit-${n}`] = [18, 18, `<rect x=".75" y=".75" width="16.5" height="16.5" rx="4" fill="${t.transit}" stroke="${t.transitRing}" stroke-width="1.5"/>${glyph(g, 3, 3, 12, t.transitGlyph)}`]
  o.shield = [20, 16, `<rect x=".75" y=".75" width="18.5" height="14.5" rx="4" fill="${t.shield}" stroke="${t.shieldLine}" stroke-width="1.2"/>`, { stretchX: [[7, 13]], stretchY: [[6, 10]], content: [4, 3, 16, 13] }]
  o.oneway = [16, 10, `<path d="M1 4.2h9V1.4L15 5l-5 3.6V5.8H1z" fill="${t.arrow}"/>`]
  return o
}
export async function writeSprites(browser, dir, theme, name) {
  const items = Object.entries(icons(theme))
  for (const ratio of [1, 2]) {
    const W = 256, json = {}; let x = 0, y = 0, row = 0, body = ''
    for (const [n, [w, h, svg, extra]] of items) {
      if (x + w + 2 > W) { x = 0; y += row + 2; row = 0 }
      json[n] = { x: x * ratio, y: y * ratio, width: w * ratio, height: h * ratio, pixelRatio: ratio }
      if (extra) for (const [k, v] of Object.entries(extra)) json[n][k] = JSON.parse(JSON.stringify(v), (_, a) => typeof a === 'number' ? a * ratio : a)
      body += `<g transform="translate(${x} ${y})">${svg}</g>`; x += w + 2; row = Math.max(row, h)
    }
    const H = y + row, page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: ratio })
    await page.setContent(`<style>*{margin:0}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${body}</svg>`)
    const s = ratio === 2 ? '@2x' : ''
    await page.screenshot({ path: `${dir}/${name}${s}.png`, omitBackground: true }); await page.close()
    fs.writeFileSync(`${dir}/${name}${s}.json`, JSON.stringify(json))
  }
}

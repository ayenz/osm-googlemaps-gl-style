// Renders a built style at fixed places. Usage: [STYLE=dark.json] node tools/shots.mjs OUT_DIR [name...]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'
import { chromium } from 'playwright'
const [out, ...only] = process.argv.slice(2), root = path.resolve('.')
const srv = http.createServer((q, r) => {
  const p = decodeURIComponent(new URL(q.url, 'http://x').pathname)
  const f = p.startsWith('/lib/') ? `${root}/node_modules/maplibre-gl/dist/${path.basename(p)}` : path.join(root, 'dist', path.normalize(p))
  if (p === '/') { r.setHeader('content-type', 'text/html'); return r.end('<link rel=stylesheet href=/lib/maplibre-gl.css><style>*{margin:0}#m{height:100vh}</style><div id=m></div>') }
  if (!fs.existsSync(f)) { r.statusCode = 404; return r.end() }
  r.setHeader('content-type', { '.mjs': 'text/javascript', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png' }[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(r)
}).listen(8099, '127.0.0.1')
// Zoom is one lower than the raster zoom used by Google-style URLs.
const V = { 'jakarta-15': [106.823, -6.2, 14], 'jakarta-12': [106.823, -6.2, 11], 'jakarta-17': [106.823, -6.1945, 16], 'tokyo-16': [139.7016, 35.659, 15], 'indonesia-5': [113, -3.5, 4], 'bandarlampung-14': [105.2605, -5.428, 13], 'paris-15': [2.335, 48.862, 14] }
const b = await chromium.launch({ executablePath: process.env.CHROME_BIN || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
for (const [n, [lng, lat, zoom]] of Object.entries(V)) {
  if (only.length && !only.includes(n)) continue
  const p = await b.newPage({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: Number(process.env.DPR || 1) })
  p.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log(n, m.text().slice(0, 250))); p.on('pageerror', (e) => console.log(n, e.message))
  await p.goto('http://127.0.0.1:8099/')
  await p.evaluate(async ([c, z, s]) => {
    const g = window.maplibregl ?? await import('/lib/maplibre-gl.mjs').catch(() => null)
    const m = new g.Map({ container: 'm', style: s, center: c, zoom: z, fadeDuration: 0, attributionControl: { compact: false } })
    m.on('error', (e) => console.error(e.error?.message)); await new Promise((r) => { m.once('idle', r); setTimeout(r, 60000) })
  }, [[lng, lat], zoom, '/' + (process.env.STYLE || 'style.json')])
  await p.screenshot({ path: `${out}/${n}.png` }); await p.close()
}
await b.close(); srv.close()

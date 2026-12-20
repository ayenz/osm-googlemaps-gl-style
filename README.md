# osm-googlemaps-gl-style

A Google Maps-like style for [MapLibre GL](https://maplibre.org/), drawn from OpenStreetMap data served by [OpenFreeMap](https://openfreemap.org/). Light and dark. Free, no API key, no account.

**[Live demo](https://ayenz.github.io/osm-googlemaps-gl-style/)**

| Light | Dark |
|---|---|
| ![Central Jakarta, light](docs/jakarta-15.jpg) | ![Central Jakarta, dark](docs/jakarta-15-dark.jpg) |
| ![Shibuya, Tokyo, light](docs/tokyo-16.jpg) | ![Shibuya, Tokyo, dark](docs/tokyo-16-dark.jpg) |

| Street level | Paris | Country level |
|---|---|---|
| ![Jakarta, street level](docs/jakarta-17.jpg) | ![Paris](docs/paris-15.jpg) | ![Indonesia](docs/indonesia-5.jpg) |

## Use it

| Theme | Style URL |
|---|---|
| Light | `https://ayenz.github.io/osm-googlemaps-gl-style/style.json` |
| Dark | `https://ayenz.github.io/osm-googlemaps-gl-style/dark.json` |

```js
new maplibregl.Map({
  container: 'map',
  style: 'https://ayenz.github.io/osm-googlemaps-gl-style/style.json',
  center: [106.823, -6.2],
  zoom: 14,
})
```

To switch themes at runtime, call `map.setStyle(url, { diff: false })`.

The style, icons and fonts come from GitHub Pages, the map tiles from OpenFreeMap. For heavy traffic, host your own copy (see below).

## What you get

- Familiar colours for roads, water, parks and commercial areas
- Coloured pins per category: hotels, food, shops, hospitals, museums, parks, places of worship and more
- Landmarks, hotels and malls take priority when labels compete for space
- Roboto labels, with Noto Sans for scripts Roboto does not cover
- English names with the local name below where the script differs

## Limits

- Place data is OpenStreetMap's, so coverage varies by area
- Place pins start at about zoom 14, the first zoom where the tiles contain them
- No traffic, ratings or Street View

## Build your own copy

Needs Node.js and Chrome or Chromium (it draws the icon sheet).

```sh
npm install
npm run fonts
BASE_URL=https://example.com/map CHROME_BIN=/path/to/chrome npm run build
```

Serve `dist/` as static files with CORS enabled. Colours are in `src/palettes.mjs`, layers in `src/style.mjs`, pin categories in `src/poi.mjs`. To render the previews, build without `BASE_URL` and run `node tools/shots.mjs OUT_DIR` (`STYLE=dark.json` for the dark theme).

## Credits and licence

The code and style are [MIT](LICENSE). Bundled parts keep their own licences, see [licenses/](licenses): Material Icons and Roboto (Apache 2.0), Noto Sans (OFL 1.1), MapLibre GL JS (BSD 3-Clause).

Map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, schema © [OpenMapTiles](https://openmaptiles.org/), tiles by [OpenFreeMap](https://openfreemap.org/). Keep the attribution visible on your map.

Not affiliated with or endorsed by Google. Google Maps is a trademark of Google LLC. This project contains no Google Maps data, tiles or logos.

import { POIS } from './poi.mjs'
// Palette sampled from the current default Google Maps look.
const P = {
  landFar: '#f7f7f7', land: '#f5f3f3', water: '#90daee', waterText: '#2a7f97',
  park: '#c3f1d5', wood: '#cdf3dc', sand: '#f8f0de', commercial: '#f8f0de', hospital: '#fdebec',
  airport: '#dce5f6', industrial: '#f0f0f1', building: '#e6e8ee', buildingLine: '#d5d9e1',
  minor: '#d8e0e7', arterial: '#cfd9e3', primary: '#c3d0dd', trunk: '#abbcd6', motorway: '#8fa4c6', motorwayCase: '#7189b0',
  rail: '#cdd0d4', border: '#8a8f94', text: '#202124', sub: '#4d5156', road: '#3c4043', halo: '#ffffff',
}
const REG = ['Roboto Regular'], MED = ['Roboto Medium']
const src = { source: 'openmaptiles' }
const get = (k) => ['get', k]
const any = (k, v) => ['match', get(k), v, true, false]
const all = (...f) => ['all', ...f]
const exp = (base, ...s) => ['interpolate', ['exponential', base], ['zoom'], ...s]
const lin = (...s) => ['interpolate', ['linear'], ['zoom'], ...s]
// Two lines only when there really is a separate Latin name.
const local = (sep) => ['case', ['all', ['has', 'name:nonlatin'], ['!=', ['coalesce', get('name_en'), get('name:latin'), get('name:nonlatin')], get('name:nonlatin')]],
  ['concat', ['coalesce', get('name_en'), get('name:latin')], sep, get('name:nonlatin')],
  ['coalesce', get('name_en'), get('name')]]
const isLine = ['match', ['geometry-type'], ['LineString', 'MultiLineString'], true, false]
const isPoly = ['match', ['geometry-type'], ['Polygon', 'MultiPolygon'], true, false]
const notRamp = ['!=', get('ramp'), 1], ramp = ['==', get('ramp'), 1]

const fill = (id, sl, filter, color, extra = {}) =>
  ({ id, type: 'fill', ...src, 'source-layer': sl, ...(filter && { filter }), ...extra, paint: { 'fill-color': color, ...extra.paint } })

// Road classes from bottom to top: [id, filter, minzoom, colour, casing, width stops]
const ROADS = [
  ['service', any('class', ['service', 'track']), 14, '#e1e7ed', null, [14, 0.6, 16, 3, 18, 9, 20, 22]],
  ['minor', all(any('class', ['minor', 'raceway']), notRamp), 11.5, P.minor, null, [11.5, 0.4, 13, 1.2, 14, 2.4, 16, 7, 18, 20, 20, 60]],
  ['link', all(any('class', ['trunk', 'primary', 'secondary', 'tertiary']), ramp), 12, P.arterial, null, [12, 0.8, 14, 2.5, 16, 7, 18, 18, 20, 48]],
  ['tertiary', all(any('class', ['tertiary']), notRamp), 10, P.minor, null, [10, 0.5, 12, 1.3, 14, 4, 16, 10, 18, 26, 20, 76]],
  ['secondary', all(any('class', ['secondary']), notRamp), 8.5, P.arterial, null, [8.5, 0.5, 11, 1.3, 14, 5.5, 16, 13, 18, 32, 20, 90]],
  ['primary', all(any('class', ['primary']), notRamp), 7, P.primary, null, [7, 0.5, 11, 1.7, 14, 6.5, 16, 15, 18, 36, 20, 100]],
  ['trunk', all(any('class', ['trunk']), notRamp), 5, P.trunk, '#97abc9', [5, 0.5, 8, 1.2, 11, 2.2, 14, 6.5, 16, 15, 18, 36, 20, 100]],
  ['motorway-link', all(any('class', ['motorway']), ramp), 10, P.motorway, P.motorwayCase, [10, 0.7, 12, 1.5, 14, 3.5, 16, 8, 18, 20, 20, 50]],
  ['motorway', all(any('class', ['motorway']), notRamp), 4, P.motorway, P.motorwayCase, [4, 0.5, 7, 1.2, 9, 1.8, 11, 3, 14, 7, 16, 15, 18, 36, 20, 100]],
]
function roads(level) {
  const lvl = level === 'surface' ? ['match', get('brunnel'), ['bridge', 'tunnel'], false, true] : ['==', get('brunnel'), level]
  const mk = (kind) => ROADS.flatMap(([id, f, min, color, casing, w]) => {
    const edge = casing ?? (level === 'bridge' ? '#bccad8' : null)
    if (kind === 'case' && !edge) return []
    const width = kind === 'case' ? w.map((v, i) => (i % 2 ? v + Math.min(2.4, 0.5 + v * 0.14) : v)) : w
    return [{
      id: `${level}-${id}${kind === 'case' ? '-case' : ''}`, type: 'line', ...src, 'source-layer': 'transportation',
      minzoom: kind === 'case' ? Math.max(min, casing ? 8 : 14) : min, filter: all(isLine, lvl, f),
      layout: { 'line-cap': level === 'bridge' ? 'butt' : 'round', 'line-join': 'round' },
      paint: { 'line-color': kind === 'case' ? edge : color, 'line-width': exp(1.4, ...width), ...(level === 'tunnel' && { 'line-opacity': 0.5 }) },
    }]
  })
  const path = {
    id: `${level}-path`, type: 'line', ...src, 'source-layer': 'transportation', minzoom: 15,
    filter: all(isLine, lvl, any('class', ['path', 'pedestrian'])),
    paint: { 'line-color': '#cfd6dc', 'line-width': exp(1.4, 15, 0.8, 18, 3, 20, 8), 'line-dasharray': [3, 1.5] },
  }
  return [path, ...mk('case'), ...mk('fill')]
}

const label = (id, sl, filter, layout, paint, extra = {}) => ({
  id, type: 'symbol', ...src, 'source-layer': sl, ...(filter && { filter }), ...extra,
  layout: { 'text-font': REG, 'text-field': local('\n'), 'text-max-width': 8, ...layout },
  paint: { 'text-color': P.text, 'text-halo-color': P.halo, 'text-halo-width': 1.5, ...paint },
})

const poiCase = (pick) => ['case', ...POIS.flatMap((p) => {
  const m = []
  if (p[3].class) m.push(any('class', p[3].class))
  if (p[3].subclass) m.push(any('subclass', p[3].subclass))
  return [m.length > 1 ? ['any', ...m] : m[0], pick(p)]
}), pick(POIS.at(-1))]
// "religion" is not in the tiles, so faith specific pins come from subclass where present.
const CLINIC = all(any('class', ['hospital']), ['!=', get('subclass'), 'hospital'])
const LANDMARK = any('class', ['lodging', 'museum', 'attraction', 'castle', 'monument', 'stadium', 'zoo', 'amusement_park', 'aquarium', 'theatre', 'art_gallery'])
const BIG_SHOP = any('subclass', ['mall', 'department_store', 'marketplace'])
const EVERYDAY = any('class', ['school', 'parking', 'fuel', 'office', 'pharmacy', 'dentist', 'doctors', 'police', 'post', 'cemetery', 'pitch', 'playground', 'laundry', 'hairdresser', 'bank'])
// Landmarks, hotels and malls win collisions; everyday amenities come last.
const PRIORITY = ['+', get('rank'), ['case', ['any', LANDMARK, BIG_SHOP], -100, ['any', CLINIC, EVERYDAY], 100, 0]]
const poi = (id, minzoom, filter) => label(id, 'poi',
  all(['has', 'name'], filter,
    ['!', any('class', ['bus', 'railway', 'aerialway', 'entrance', 'ferry_terminal', 'airport', 'toilets', 'waste_basket', 'bicycle_rental', 'atm', 'gate', 'motorcycle_parking', 'bicycle_parking', 'bollard', 'lift_gate'])],
    ['!', any('subclass', ['atm', 'toilets', 'bicycle_parking', 'motorcycle_parking', 'charging_station'])]),
  {
    'icon-image': poiCase((p) => `pin-${p[0]}`), 'icon-anchor': 'bottom', 'icon-offset': [0, 4], 'icon-padding': 4,
    'text-size': 13, 'text-max-width': 9, 'text-variable-anchor-offset': ['left', [1.1, -0.95], 'right', [-1.1, -0.95]],
    'text-justify': 'auto', 'text-optional': minzoom >= 16, 'symbol-sort-key': PRIORITY, 'text-padding': 4,
  },
  { 'text-color': poiCase((p) => p[1][1]) }, { minzoom })

export function buildStyle(base) {
  return {
    version: 8, name: 'OSM Google Maps-like',
    metadata: { note: 'Google Maps-like style for OpenMapTiles data. Not affiliated with Google.' },
    sources: {
      openmaptiles: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' },
    },
    sprite: `${base}/sprite`, glyphs: `${base}/fonts/{fontstack}/{range}.pbf`,
    layers: [
      { id: 'background', type: 'background', paint: { 'background-color': lin(11, P.landFar, 13.5, P.land) } },
      fill('landcover-ice', 'landcover', any('class', ['ice']), '#ffffff'),
      fill('landcover-wood', 'landcover', any('class', ['wood']), P.wood, { paint: { 'fill-opacity': lin(4, 0.45, 9, 0.85) } }),
      fill('landcover-grass', 'landcover', any('class', ['grass', 'wetland']), P.park, { paint: { 'fill-opacity': lin(6, 0.3, 12, 0.8) } }),
      fill('landcover-sand', 'landcover', any('class', ['sand']), P.sand),
      fill('park', 'park', isPoly, P.wood, { paint: { 'fill-opacity': lin(4, 0.35, 10, 0.7) } }),
      fill('commercial', 'landuse', any('class', ['commercial', 'retail']), P.commercial, { minzoom: 11 }),
      fill('industrial', 'landuse', any('class', ['industrial', 'railway']), P.industrial, { minzoom: 11 }),
      fill('hospital', 'landuse', any('class', ['hospital']), P.hospital, { minzoom: 12 }),
      fill('school', 'landuse', any('class', ['school', 'university', 'college']), '#f0f1f3', { minzoom: 13 }),
      fill('green', 'landuse', any('class', ['cemetery', 'zoo', 'theme_park', 'stadium']), P.park, { minzoom: 10, paint: { 'fill-opacity': 0.8 } }),
      fill('pitch', 'landuse', any('class', ['pitch', 'playground', 'track']), '#a9eac2', { minzoom: 13 }),
      fill('aeroway', 'aeroway', isPoly, P.airport, { minzoom: 10 }),
      { id: 'waterway', type: 'line', ...src, 'source-layer': 'waterway', filter: ['!=', get('brunnel'), 'tunnel'], minzoom: 8,
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: { 'line-color': P.water, 'line-width': ['interpolate', ['exponential', 1.3], ['zoom'], 8, 0.5, 13, ['match', get('class'), 'river', 2, 1], 20, ['match', get('class'), 'river', 14, 7]] } },
      fill('water', 'water', ['!=', get('brunnel'), 'tunnel'], P.water),
      { id: 'runway', type: 'line', ...src, 'source-layer': 'aeroway', minzoom: 10, filter: all(isLine, any('class', ['runway', 'taxiway'])),
        paint: { 'line-color': '#c3d1ea', 'line-width': ['interpolate', ['exponential', 1.5], ['zoom'], 10, ['match', get('class'), 'runway', 1.5, 0.3], 14, ['match', get('class'), 'runway', 12, 3], 18, ['match', get('class'), 'runway', 90, 26]] } },
      ...roads('tunnel'),
      { id: 'building', type: 'fill', ...src, 'source-layer': 'building', minzoom: 14,
        paint: { 'fill-color': lin(15, '#eeeef1', 16.5, P.building), 'fill-outline-color': P.buildingLine, 'fill-opacity': lin(14, 0, 15, 1) } },
      fill('road-area', 'transportation', isPoly, '#e6eaee', { minzoom: 14 }),
      ...roads('surface'),
      { id: 'rail', type: 'line', ...src, 'source-layer': 'transportation', minzoom: 10, filter: all(any('class', ['rail', 'transit']), ['!=', get('brunnel'), 'tunnel']),
        paint: { 'line-color': P.rail, 'line-width': exp(1.4, 10, 0.5, 14, 1.2, 18, 4) } },
      ...roads('bridge'),
      // Extruded very lightly: gives the flat, slightly raised block look without hiding streets.
      { id: 'building-3d', type: 'fill-extrusion', ...src, 'source-layer': 'building', minzoom: 16, filter: ['!', ['has', 'hide_3d']],
        paint: { 'fill-extrusion-color': P.building, 'fill-extrusion-height': lin(16, 0, 17, get('render_height')), 'fill-extrusion-base': lin(16, 0, 17, get('render_min_height')), 'fill-extrusion-opacity': 0.55 } },
      { id: 'ferry', type: 'line', ...src, 'source-layer': 'transportation', filter: any('class', ['ferry']), minzoom: 7, paint: { 'line-color': '#62b5cf', 'line-width': 1, 'line-dasharray': [4, 3] } },
      { id: 'border-state', type: 'line', ...src, 'source-layer': 'boundary', minzoom: 4,
        filter: all(['>=', get('admin_level'), 3], ['<=', get('admin_level'), 4], ['!=', get('maritime'), 1]),
        paint: { 'line-color': '#9aa0a6', 'line-width': lin(4, 0.5, 12, 1.1), 'line-dasharray': [4, 3] } },
      { id: 'border-country', type: 'line', ...src, 'source-layer': 'boundary', filter: all(['==', get('admin_level'), 2], ['!=', get('maritime'), 1], ['!=', get('disputed'), 1]),
        paint: { 'line-color': P.border, 'line-width': lin(1, 0.6, 5, 1, 12, 2) } },
      { id: 'border-disputed', type: 'line', ...src, 'source-layer': 'boundary', filter: all(['==', get('disputed'), 1], ['!=', get('maritime'), 1]),
        paint: { 'line-color': P.border, 'line-width': lin(1, 0.6, 5, 1, 12, 2), 'line-dasharray': [3, 2] } },

      { id: 'oneway', type: 'symbol', ...src, 'source-layer': 'transportation', minzoom: 15.5, filter: all(isLine, any('oneway', [1, -1]), ['!', any('class', ['rail', 'transit', 'path'])]),
        layout: { 'symbol-placement': 'line', 'symbol-spacing': 160, 'icon-image': 'oneway', 'icon-size': lin(15.5, 0.6, 19, 1), 'icon-rotate': ['match', get('oneway'), -1, 180, 0] } },
      label('road-name-minor', 'transportation_name', all(isLine, any('class', ['minor', 'service', 'track', 'path'])),
        { 'symbol-placement': 'line', 'text-field': local(' '), 'text-size': lin(14, 11, 18, 13.5), 'symbol-spacing': 300 }, { 'text-color': P.sub }, { minzoom: 14.5 }),
      label('road-name-major', 'transportation_name', all(isLine, any('class', ['motorway', 'trunk', 'primary', 'secondary', 'tertiary'])),
        { 'symbol-placement': 'line', 'text-field': local(' '), 'text-size': lin(11, 11, 14, 12.5, 18, 15), 'symbol-spacing': 350 }, { 'text-color': P.road }, { minzoom: 11 }),
      label('road-shield', 'transportation_name', all(isLine, ['has', 'ref'], ['<=', get('ref_length'), 5], any('class', ['motorway', 'trunk', 'primary'])),
        { 'text-field': get('ref'), 'text-font': MED, 'text-size': 10, 'icon-image': 'shield', 'icon-text-fit': 'both', 'icon-text-fit-padding': [2, 4, 2, 4],
          'symbol-placement': ['step', ['zoom'], 'point', 11, 'line'], 'symbol-spacing': 450, 'text-rotation-alignment': 'viewport', 'icon-rotation-alignment': 'viewport', 'text-padding': 30 },
        { 'text-color': '#3c4043', 'text-halo-width': 0 }, { minzoom: 8 }),
      label('waterway-name', 'waterway', isLine, { 'symbol-placement': 'line', 'text-field': local(' '), 'text-size': 12, 'symbol-spacing': 400 }, { 'text-color': P.waterText, 'text-halo-color': '#d3f1f9' }, { minzoom: 12 }),
      label('water-name-line', 'water_name', isLine, { 'symbol-placement': 'line', 'text-field': local(' '), 'text-size': 13 }, { 'text-color': P.waterText, 'text-halo-width': 0 }),
      label('water-name', 'water_name', ['match', ['geometry-type'], ['Point', 'MultiPoint'], true, false], { 'text-size': lin(1, 11, 6, 14), 'text-letter-spacing': 0.05 }, { 'text-color': P.waterText, 'text-halo-width': 0 }),
      // One layer, so priorities apply across all ranks; the zoom step lets more in as you get closer.
      poi('poi', 13.8, ['step', ['zoom'],
        ['any', all(['any', LANDMARK, BIG_SHOP], ['<', get('rank'), 25]), all(['<', get('rank'), 4], ['!', CLINIC], ['!', EVERYDAY])],
        15, ['any', LANDMARK, BIG_SHOP, all(['<', get('rank'), 12], ['!', CLINIC], ['!', EVERYDAY])],
        16, ['<', get('rank'), 30],
        17, true]),
      label('transit', 'poi', all(['has', 'name'], any('class', ['railway', 'bus', 'ferry_terminal']), ['!', any('subclass', ['subway_entrance'])],
        ['any', ['!=', get('class'), 'bus'], all(['==', get('subclass'), 'bus_station'], ['>=', ['zoom'], 15]), ['>=', ['zoom'], 17]]),
        { 'icon-image': ['match', get('subclass'), ['subway'], 'transit-subway', ['tram_stop'], 'transit-tram', ['bus_stop', 'bus_station'], 'transit-bus', ['ferry_terminal'], 'transit-ferry', 'transit-train'],
          'text-size': 12.5, 'text-max-width': 9, 'text-variable-anchor': ['left', 'right'], 'text-radial-offset': 0.85, 'text-justify': 'auto' },
        { 'text-color': '#33475b' }, { minzoom: 13 }),
      label('airport', 'aerodrome_label', ['has', 'iata'], { 'icon-image': 'pin-airport', 'icon-anchor': 'bottom', 'icon-offset': [0, 4], 'text-size': 13, 'text-max-width': 10, 'text-variable-anchor-offset': ['left', [1.1, -0.95], 'right', [-1.1, -0.95]], 'text-justify': 'auto' }, { 'text-color': '#1a5fc9' }, { minzoom: 9 }),
      label('place-small', 'place', any('class', ['suburb', 'quarter', 'neighbourhood', 'hamlet', 'isolated_dwelling', 'borough']),
        { 'text-transform': 'uppercase', 'text-letter-spacing': 0.06, 'text-size': lin(11, 10.5, 15, 13), 'text-max-width': 9, 'symbol-sort-key': get('rank') }, { 'text-color': P.sub }, { minzoom: 11, maxzoom: 17 }),
      label('place-village', 'place', any('class', ['village']), { 'text-size': lin(9, 11, 14, 15), 'text-padding': lin(9, 18, 13, 8), 'symbol-sort-key': get('rank') }, { 'text-color': P.sub }, { minzoom: 9.5, maxzoom: 16 }),
      label('place-town', 'place', any('class', ['town']), { 'text-size': lin(7, 11.5, 13, 18), 'symbol-sort-key': get('rank') }, {}, { minzoom: 7, maxzoom: 16 }),
      label('place-state', 'place', any('class', ['state', 'province']), { 'text-size': lin(4, 10.5, 8, 14), 'text-transform': 'uppercase', 'text-letter-spacing': 0.08 }, { 'text-color': '#70757a' }, { minzoom: 4.5, maxzoom: 8 }),
      label('place-city', 'place', any('class', ['city']), { 'text-font': MED, 'text-size': ['interpolate', ['linear'], ['zoom'], 4, ['case', ['<=', get('rank'), 4], 13, 11], 10, ['case', ['<=', get('rank'), 6], 22, 17], 13, ['case', ['<=', get('rank'), 6], 28, 21]], 'symbol-sort-key': get('rank') }, {}, { minzoom: 3.5, maxzoom: 14 }),
      label('place-country', 'place', any('class', ['country']), { 'text-font': MED, 'text-size': ['interpolate', ['linear'], ['zoom'], 1, ['case', ['<=', get('rank'), 2], 12, 9.5], 6, ['case', ['<=', get('rank'), 2], 19, 14]], 'symbol-sort-key': get('rank'), 'text-max-width': 6 }, {}, { maxzoom: 8 }),
    ],
  }
}

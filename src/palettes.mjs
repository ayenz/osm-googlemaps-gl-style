// Every colour of the two themes. Both follow the look of Google Maps: the web map (light) and the mobile app (dark).
export const PALETTES = {
  light: {
    landFar: '#f7f7f7', land: '#f5f3f3', water: '#90daee', waterText: '#2a7f97', waterHalo: '#d3f1f9',
    park: '#c3f1d5', wood: '#cdf3dc', pitch: '#a9eac2', ice: '#ffffff', sand: '#f8f0de', commercial: '#f8f0de',
    hospital: '#fdebec', school: '#f0f1f3', airport: '#dce5f6', runway: '#c3d1ea', industrial: '#f0f0f1',
    buildingFar: '#eeeef1', building: '#e6e8ee', buildingLine: '#d5d9e1',
    service: '#e1e7ed', minor: '#d8e0e7', arterial: '#cfd9e3', primary: '#c3d0dd', trunk: '#abbcd6', trunkCase: '#97abc9',
    motorway: '#8fa4c6', motorwayCase: '#7189b0', bridgeCase: '#bccad8', path: '#cfd6dc', roadArea: '#e6eaee',
    rail: '#cdd0d4', ferry: '#62b5cf', border: '#8a8f94', stateBorder: '#9aa0a6',
    text: '#202124', sub: '#4d5156', road: '#3c4043', state: '#70757a', transitText: '#33475b', shieldText: '#3c4043', halo: '#ffffff',
  },
  dark: {
    landFar: '#1b2638', land: '#1e293d', water: '#02112b', waterText: '#7f9fd6', waterHalo: '#02112b',
    park: '#24484f', wood: '#203f47', pitch: '#2b565b', ice: '#33425a', sand: '#2f3a4a', commercial: '#26304f',
    hospital: '#3c3a56', school: '#232f46', airport: '#27365a', runway: '#3a4d78', industrial: '#222d40',
    buildingFar: '#222d45', building: '#263150', buildingLine: '#34405f',
    service: '#2d3a52', minor: '#36455e', arterial: '#445670', primary: '#4b5f7b', trunk: '#56708f', trunkCase: '#1c283a',
    motorway: '#6482a8', motorwayCase: '#1b2740', bridgeCase: '#1c283a', path: '#35445c', roadArea: '#2a374e',
    rail: '#444d74', ferry: '#33518a', border: '#8b97ab', stateBorder: '#5f6d84',
    text: '#e3e7ee', sub: '#a9b3c2', road: '#c3cbd7', state: '#8390a5', transitText: '#b5c6e0', shieldText: '#dfe5ee', halo: '#172133',
  },
}
// Pin categories: [light pin, light label, dark pin, dark label].
export const CATEGORIES = {
  hotel: ['#f848c7', '#d81ba8', '#f49ad9', '#ee9fd6'],
  food: ['#ff8126', '#c7600c', '#f5b471', '#eab27c'],
  shop: ['#0597ff', '#1a73d9', '#86bcf8', '#8db9f0'],
  health: ['#f74a55', '#d3323d', '#f59a9c', '#ee9d9f'],
  fun: ['#a668ff', '#8e44e0', '#cfa0f2', '#c79ee8'],
  park: ['#14a878', '#0f7f5c', '#8fcf9f', '#8fc59c'],
  civic: ['#738995', '#5b6f7b', '#a8bccb', '#9fb0bf'],
  airport: ['#1a6fe8', '#1a5fc9', '#8ab4f8', '#8ab4f8'],
}
// Drawing colours of the sprite.
export const SPRITE = {
  light: { glyph: '#fff', ring: '#fff', edge: '#00000033', transit: '#4a627a', transitGlyph: '#fff', transitRing: '#fff', shield: '#fff', shieldLine: '#7b8794', arrow: '#93a5b6' },
  dark: { glyph: '#1a2436', ring: '#e6ebf3', edge: '#00000066', transit: '#b5c6e0', transitGlyph: '#1a2436', transitRing: '#1a2436', shield: '#33435f', shieldLine: '#8da3c4', arrow: '#8497b3' },
}

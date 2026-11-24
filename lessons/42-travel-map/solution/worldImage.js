import { ISLANDS, MAP, REGIONS } from './world.js'

// The drawn map of the Huebloom Isles is not here yet, so the app draws a simple one in code:
// an SVG picture (sky, islands, the grid of squares and the names), turned into a data URL that
// Leaflet's ImageOverlay can show just like an image file.

const COLORS = {
  sky: '#EAF3FA',
  shadow: '#CFDDEA', // the underside of a floating island
  land: '#FFFBF2',
  coast: '#9DB0C3',
  grid: '#0B1220',
  label: '#3D4A5C',
  soft: '#5B6576',
}

// Text inside SVG markup: <, > and & must be escaped.
const escapeXml = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const pointsOf = (ring, dy = 0) => ring.map(([x, y]) => `${x},${y + dy}`).join(' ')

export const drawWorldImage = (lang) => {
  const { width, height, square } = MAP
  const parts = [`<rect width="${width}" height="${height}" fill="${COLORS.sky}"/>`]

  for (const { geometry } of ISLANDS.features) {
    const ring = geometry.coordinates[0]
    parts.push(`<polygon points="${pointsOf(ring, 12)}" fill="${COLORS.shadow}"/>`)
    parts.push(`<polygon points="${pointsOf(ring)}" fill="${COLORS.land}" stroke="${COLORS.coast}" stroke-width="2"/>`)
  }

  // The grid of 100-unit squares, with the column letters along the bottom and the row numbers on the right
  // (the zoom buttons sit in the top-left corner).
  const grid = []
  for (let x = square; x < width; x += square) grid.push(`<line x1="${x}" y1="0" x2="${x}" y2="${height}"/>`)
  for (let y = square; y < height; y += square) grid.push(`<line x1="0" y1="${y}" x2="${width}" y2="${y}"/>`)
  parts.push(`<g stroke="${COLORS.grid}" stroke-opacity="0.1" stroke-width="1.5">${grid.join('')}</g>`)

  const text = (x, y, content, attrs) => `<text x="${x}" y="${y}" ${attrs}>${escapeXml(content)}</text>`
  const font = 'font-family="system-ui, Segoe UI, sans-serif" text-anchor="middle"'
  const gridLabel = `${font} font-size="18" font-weight="700" fill="${COLORS.soft}"`
  for (let c = 0; c < width / square; c++) {
    parts.push(text(c * square + square / 2, height - 10, String.fromCharCode(65 + c), gridLabel))
  }
  for (let r = 0; r < height / square; r++) {
    parts.push(text(width - 14, r * square + square / 2 + 6, String(r + 1), gridLabel))
  }
  for (const region of REGIONS) {
    const [x, y] = region.label
    parts.push(text(x, y, region.name[lang].toUpperCase(), `${font} font-size="17" font-weight="700" letter-spacing="3" fill="${COLORS.soft}"`))
  }
  for (const { properties } of ISLANDS.features) {
    const [x, y] = properties.label
    parts.push(text(x, y, properties.name[lang], `${font} font-size="16" font-weight="600" fill="${COLORS.label}"`))
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${parts.join('')}</svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

// The made-up world "Cloudreach": 12 sky islands in 4 regions, on a sheet of 800 x 520 units.
// This is the same idea as GeoJSON (shapes as data); the shapes here are generated from a centre and a radius.
export const MAP_W = 800
export const MAP_H = 520

export const REGIONS = [
  { id: 'drift', name: 'Northern Drift', color: '#7fb5a0' },
  { id: 'amber', name: 'Amber Reach', color: '#e3b45c' },
  { id: 'mistral', name: 'Mistral Chain', color: '#b79ad8' },
  { id: 'lantern', name: 'Southern Lanterns', color: '#e8837c' },
]

export const ISLANDS = [
  { id: 'frostpetal', name: 'Frostpetal', region: 'drift', cx: 150, cy: 110, r: 52 },
  { id: 'kettle', name: 'Kettle Cloud', region: 'drift', cx: 270, cy: 70, r: 38 },
  { id: 'spire', name: 'Whisper Spire', region: 'drift', cx: 230, cy: 170, r: 34 },
  { id: 'honeycomb', name: 'Honeycomb Isle', region: 'amber', cx: 560, cy: 100, r: 56 },
  { id: 'marmalade', name: 'Marmalade Rock', region: 'amber', cx: 680, cy: 150, r: 40 },
  { id: 'sunbeam', name: 'Sunbeam Key', region: 'amber', cx: 620, cy: 210, r: 32 },
  { id: 'gale', name: 'Gale Harbor', region: 'mistral', cx: 170, cy: 340, r: 50 },
  { id: 'kite', name: 'Kite Hill', region: 'mistral', cx: 300, cy: 300, r: 36 },
  { id: 'thread', name: 'Thread Isle', region: 'mistral', cx: 110, cy: 450, r: 30 },
  { id: 'lantern', name: 'Lantern Cove', region: 'lantern', cx: 520, cy: 370, r: 58 },
  { id: 'glowmoss', name: 'Glowmoss', region: 'lantern', cx: 650, cy: 430, r: 40 },
  { id: 'ember', name: 'Last Ember', region: 'lantern', cx: 430, cy: 460, r: 32 },
]

// A soft, uneven blob around a centre: 12 points on a circle with a slightly different radius each, joined by smooth curves.
export const blobPath = (cx, cy, r, seed) => {
  const n = 12
  const points = Array.from({ length: n }, (_, i) => {
    const angle = (i / n) * Math.PI * 2
    const radius = r * (0.8 + 0.2 * Math.sin(seed * 12.9 + i * 2.7))
    return [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius]
  })
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  const [sx, sy] = mid(points[0], points[1])
  let d = `M${sx.toFixed(1)} ${sy.toFixed(1)}`
  for (let i = 1; i <= n; i++) {
    const p = points[i % n]
    const [mx, my] = mid(p, points[(i + 1) % n])
    d += ` Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`
  }
  return `${d}Z`
}

// Which island is under a point? (none = the sea)
export const islandAt = (x, y) =>
  ISLANDS.find((island) => Math.hypot(x - island.cx, y - island.cy) <= island.r * 1.05) ?? null

export const islandById = (id) => ISLANDS.find((island) => island.id === id)
export const regionById = (id) => REGIONS.find((region) => region.id === id)

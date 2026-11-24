// The world of the travel map: the Huebloom Isles, the made-up sky islands of the Fan Wiki lesson.
// A made-up world has no latitude or longitude, so everything uses the map's own units:
// x from the left edge, y from the top edge. The whole map is MAP.width × MAP.height units,
// divided into 100-unit squares: columns A–J from the left, rows 1–7 from the top.
export const MAP = { width: 1000, height: 700, square: 100 }

export const isOnMap = ({ x, y }) => x >= 0 && y >= 0 && x <= MAP.width && y <= MAP.height

// C4: the column letter and the row number of the square a point is in.
export const gridSquare = ({ x, y }) => {
  const col = Math.min(MAP.width / MAP.square - 1, Math.max(0, Math.floor(x / MAP.square)))
  const row = Math.min(MAP.height / MAP.square - 1, Math.max(0, Math.floor(y / MAP.square)))
  return `${String.fromCharCode(65 + col)}${row + 1}`
}

// The three island groups of the Huebloom Isles.
export const REGIONS = [
  { id: 'upper', name: { en: 'Upper Isles', hu: 'Felső-szigetek' }, label: [560, 215] },
  { id: 'middle', name: { en: 'Middle Isles', hu: 'Középső-szigetek' }, label: [690, 462] },
  { id: 'lower', name: { en: 'Lower Isles', hu: 'Alsó-szigetek' }, label: [170, 600] },
]

// One GeoJSON Feature per island. GeoJSON keeps a polygon as a list of rings, each ring a list of
// [x, y] positions whose last position repeats the first one (here: map units, not longitude and latitude).
// `label` is where the code-drawn map writes the island's name.
const island = (id, region, name, label, outline) => ({
  type: 'Feature',
  properties: { id, region, name, label },
  geometry: { type: 'Polygon', coordinates: [[...outline, outline[0]]] },
})

// When the drawn map arrives, these outlines are redrawn to follow its coastlines.
export const ISLANDS = {
  type: 'FeatureCollection',
  features: [
    island('plumage', 'upper', { en: 'Plumage Isle', hu: 'Tollazat-sziget' }, [165, 196], [
      [90, 160], [95, 128], [120, 95], [170, 80], [220, 95], [245, 135], [236, 180], [195, 212], [140, 216], [105, 192],
    ]),
    island('harbour', 'upper', { en: 'Harbour Isle', hu: 'Kikötő-sziget' }, [455, 107], [
      [380, 72], [400, 42], [450, 28], [505, 38], [532, 70], [516, 106], [470, 124], [415, 118], [388, 98],
    ]),
    island('violet', 'upper', { en: 'Violet Isle', hu: 'Ibolya-sziget' }, [765, 202], [
      [670, 142], [690, 102], [740, 80], [800, 85], [850, 110], [862, 160], [832, 206], [770, 222], [710, 212], [680, 182],
    ]),
    island('marigold', 'middle', { en: 'Marigold Isle', hu: 'Körömvirág-sziget' }, [440, 390], [
      [265, 332], [290, 286], [350, 270], [420, 286], [480, 268], [560, 262], [615, 290], [626, 345], [596, 396],
      [530, 416], [450, 404], [380, 422], [310, 406], [276, 376],
    ]),
    island('cobalt', 'middle', { en: 'Cobalt Isle', hu: 'Kobalt-sziget' }, [840, 390], [
      [760, 322], [790, 280], [850, 270], [905, 295], [920, 345], [896, 396], [840, 412], [786, 392], [760, 356],
    ]),
    island('lemon', 'middle', { en: 'Lemon Isle', hu: 'Citrom-sziget' }, [155, 490], [
      [80, 442], [100, 402], [150, 386], [205, 400], [230, 446], [215, 490], [165, 512], [110, 502], [86, 476],
    ]),
    island('crayon', 'lower', { en: 'Crayon Isle', hu: 'Zsírkréta-sziget' }, [372, 598], [
      [290, 546], [315, 506], [370, 495], [430, 510], [455, 556], [436, 602], [380, 622], [320, 612], [295, 582],
    ]),
    island('mintwater', 'lower', { en: 'Mintwater Isle', hu: 'Mentavíz-sziget' }, [655, 598], [
      [575, 562], [595, 516], [650, 500], [710, 515], [736, 560], [716, 606], [660, 626], [605, 612],
    ]),
    island('rosepetal', 'lower', { en: 'Rosepetal Isle', hu: 'Rózsaszirom-sziget' }, [868, 588], [
      [790, 542], [815, 502], [870, 490], [925, 510], [946, 556], [920, 596], [865, 612], [815, 598],
    ]),
  ],
}

// Is the point inside the ring? Cast a ray from the point to the right and count the edges it crosses:
// an odd number means inside ("ray casting").
const insideRing = ({ x, y }, ring) => {
  let inside = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]
    const [xj, yj] = ring[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}

// The island a point is on, or null out in the cloud sea.
export const islandAt = (point) => ISLANDS.features.find((f) => insideRing(point, f.geometry.coordinates[0])) ?? null

export const regionById = (id) => REGIONS.find((r) => r.id === id)

// Where a point is, in words: its square, its island and the island's region (both null in the cloud sea).
export const describeSpot = (point, lang) => {
  const island = islandAt(point)
  return {
    square: gridSquare(point),
    island: island ? island.properties.name[lang] : null,
    region: island ? regionById(island.properties.region).name[lang] : null,
  }
}

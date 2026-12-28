// Twelve pictures drawn by code: each one is a little SVG (gradient sky, a sun, two hills) turned into a data address,
// so the gallery needs no image files and no internet. Swap in your own photos any time: { id, title, src }.
const TITLES = [
  'Peacock dusk',
  'Teal harbor',
  'Gold hour',
  'Violet fields',
  'Night market',
  'Coral reef',
  'Pine ridge',
  'Lantern street',
  'Misty pier',
  'Orange sails',
  'Blue canyon',
  'Soft snow',
]

function makePicture(index) {
  const hue = (index * 47) % 360
  const hue2 = (hue + 70) % 360
  const sunX = 120 + ((index * 131) % 560)
  const ridge = 330 + ((index * 23) % 90)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
<defs><linearGradient id="sky" x1="0" y1="0" x2="0.6" y2="1">
<stop offset="0" stop-color="hsl(${hue} 70% 58%)"/><stop offset="1" stop-color="hsl(${hue2} 75% 28%)"/>
</linearGradient></defs>
<rect width="800" height="600" fill="url(#sky)"/>
<circle cx="${sunX}" cy="170" r="72" fill="hsl(${hue2} 95% 82%)" opacity="0.9"/>
<path d="M0 ${ridge} Q 200 ${ridge - 120} 400 ${ridge - 20} T 800 ${ridge - 60} V600 H0Z" fill="hsl(${hue} 55% 22%)" opacity="0.85"/>
<path d="M0 ${ridge + 110} Q 260 ${ridge + 20} 520 ${ridge + 100} T 800 ${ridge + 60} V600 H0Z" fill="hsl(${hue2} 60% 14%)"/>
</svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

export const IMAGES = TITLES.map((title, index) => ({ id: index + 1, title, src: makePicture(index) }))

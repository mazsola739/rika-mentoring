// Three pictures drawn in code (no image files needed): a colour field with a label.
const picture = (label, hue) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue} 60% 35%)"/><stop offset="1" stop-color="hsl(${(hue + 50) % 360} 70% 60%)"/></linearGradient></defs><rect width="500" height="500" fill="url(#g)"/><text x="50%" y="50%" fill="#fff" font-family="sans-serif" font-size="40" text-anchor="middle" dominant-baseline="middle">${label}</text></svg>`,
  )}`

export const TEMPLATES = [
  { id: 'sunrise', name: 'Sunrise', url: picture('Sunrise', 30) },
  { id: 'ocean', name: 'Ocean', url: picture('Ocean', 200) },
  { id: 'forest', name: 'Forest', url: picture('Forest', 130) },
]

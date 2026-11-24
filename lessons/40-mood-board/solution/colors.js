import { PEACOCK } from '@shared/ui/palette.js'

// Bilingual names for the peacock colors, used in labels such as "Add color tile: Gold".
// Colors without a name (the ones found in pictures) are called by their hex code.
const NAMES = {
  [PEACOCK.night]: { en: 'Night blue', hu: 'Éjkék' },
  [PEACOCK.teal]: { en: 'Peacock green', hu: 'Pávazöld' },
  [PEACOCK.tealLight]: { en: 'Turquoise', hu: 'Türkiz' },
  [PEACOCK.blue]: { en: 'Peacock blue', hu: 'Pávakék' },
  [PEACOCK.plum]: { en: 'Violet', hu: 'Ibolya' },
  [PEACOCK.ruby]: { en: 'Magenta', hu: 'Magenta' },
  [PEACOCK.gold]: { en: 'Gold', hu: 'Arany' },
  [PEACOCK.orange]: { en: 'Orange', hu: 'Narancs' },
  [PEACOCK.sky]: { en: 'Sky blue', hu: 'Égkék' },
  '#FFFFFF': { en: 'White', hu: 'Fehér' },
}

export const colorName = (hex, lang) => NAMES[hex?.toUpperCase()]?.[lang] ?? hex?.toUpperCase()

// [r, g, b] → '#RRGGBB'
export const toHex = (rgb) => '#' + rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase()

// Dark text on light colors, white text on dark ones (a simple brightness formula).
export const inkFor = (hex) => {
  const n = parseInt(hex.slice(1), 16)
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]
  return 0.299 * r + 0.587 * g + 0.114 * b > 150 ? '#1d1a16' : '#ffffff'
}

// Only #RRGGBB colors are accepted from storage and from share links.
export const isHexColor = (value) => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)

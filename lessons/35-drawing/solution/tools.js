import { PEACOCK_PALETTE } from '@shared/ui/palette.js'

// The tools and their keyboard shortcuts.
export const TOOLS = [
  { name: 'brush', key: 'b' },
  { name: 'eraser', key: 'e' },
  { name: 'line', key: 'l' },
  { name: 'rect', key: 'r' },
  { name: 'ellipse', key: 'o' },
]

// Brush sizes in pixels of the 1200 × 900 picture.
export const MIN_SIZE = 2
export const MAX_SIZE = 80
export const SIZE_STEP = 2

export const MAX_LAYERS = 5

// The site's peacock colors (without its two dark background shades), with their names.
export const COLORS = PEACOCK_PALETTE.filter((color) => !['surface', 'deepTeal'].includes(color.key))
export const DEFAULT_COLOR = COLORS[0].hex

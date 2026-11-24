// Each filter is a list of steps. The same list becomes a CSS filter string (for the live preview
// and for the canvas's ctx.filter) and, in browsers without ctx.filter, pixel-by-pixel work.
export const FILTERS = {
  none: [],
  grayscale: [['grayscale', 1]],
  sepia: [['sepia', 0.85]],
  warm: [
    ['sepia', 0.25],
    ['saturate', 1.35],
    ['brightness', 1.05],
  ],
  contrast: [
    ['contrast', 1.55],
    ['saturate', 1.15],
  ],
}

export const FILTER_KEYS = Object.keys(FILTERS)

// 'warm' → 'sepia(0.25) saturate(1.35) brightness(1.05)'
export const cssFilter = (key) =>
  FILTERS[key].length ? FILTERS[key].map(([name, amount]) => `${name}(${amount})`).join(' ') : 'none'

// Not every browser can filter while drawing on a canvas, so we check before using it.
export const canvasSupportsFilter =
  typeof CanvasRenderingContext2D !== 'undefined' && 'filter' in CanvasRenderingContext2D.prototype

// 3×3 color matrices from the Filter Effects spec: new red, green and blue from the old ones.
const colorMatrix = (name, a) => {
  const k = 1 - a
  switch (name) {
    case 'grayscale':
      return [
        [0.2126 + 0.7874 * k, 0.7152 - 0.7152 * k, 0.0722 - 0.0722 * k],
        [0.2126 - 0.2126 * k, 0.7152 + 0.2848 * k, 0.0722 - 0.0722 * k],
        [0.2126 - 0.2126 * k, 0.7152 - 0.7152 * k, 0.0722 + 0.9278 * k],
      ]
    case 'sepia':
      return [
        [0.393 + 0.607 * k, 0.769 - 0.769 * k, 0.189 - 0.189 * k],
        [0.349 - 0.349 * k, 0.686 + 0.314 * k, 0.168 - 0.168 * k],
        [0.272 - 0.272 * k, 0.534 - 0.534 * k, 0.131 + 0.869 * k],
      ]
    case 'saturate':
      return [
        [0.213 + 0.787 * a, 0.715 - 0.715 * a, 0.072 - 0.072 * a],
        [0.213 - 0.213 * a, 0.715 + 0.285 * a, 0.072 - 0.072 * a],
        [0.213 - 0.213 * a, 0.715 - 0.715 * a, 0.072 + 0.928 * a],
      ]
    default:
      return null
  }
}

// One filter step on one pixel: [r, g, b] in, [r, g, b] out.
const applyStep = ([r, g, b], [name, a]) => {
  if (name === 'brightness') return [r * a, g * a, b * a]
  if (name === 'contrast') {
    const offset = 127.5 * (1 - a)
    return [r * a + offset, g * a + offset, b * a + offset]
  }
  const [m1, m2, m3] = colorMatrix(name, a)
  return [m1[0] * r + m1[1] * g + m1[2] * b, m2[0] * r + m2[1] * g + m2[2] * b, m3[0] * r + m3[1] * g + m3[2] * b]
}

// Pixel work: read every pixel of the canvas, change its color, write it back.
// getImageData gives 4 numbers per pixel (red, green, blue, alpha), each 0–255.
export const applyFilterPixels = (ctx, width, height, key) => {
  const steps = FILTERS[key]
  if (!steps.length) return
  const image = ctx.getImageData(0, 0, width, height)
  const data = image.data
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b] = steps.reduce(applyStep, [data[i], data[i + 1], data[i + 2]])
    data[i] = r // a Uint8ClampedArray keeps the values between 0 and 255 by itself
    data[i + 1] = g
    data[i + 2] = b
  }
  ctx.putImageData(image, 0, 0)
}

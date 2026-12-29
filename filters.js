// Each filter changes one pixel: `d` is the list of numbers [r, g, b, a, r, g, b, a, …] and `i` the start of the pixel.
const PIXEL = {
  none: null,
  mono: (d, i) => {
    const gray = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]
    d[i] = d[i + 1] = d[i + 2] = gray
  },
  sepia: (d, i) => {
    const [r, g, b] = [d[i], d[i + 1], d[i + 2]]
    d[i] = 0.393 * r + 0.769 * g + 0.189 * b
    d[i + 1] = 0.349 * r + 0.686 * g + 0.168 * b
    d[i + 2] = 0.272 * r + 0.534 * g + 0.131 * b
  },
  invert: (d, i) => {
    d[i] = 255 - d[i]
    d[i + 1] = 255 - d[i + 1]
    d[i + 2] = 255 - d[i + 2]
  },
  pop: (d, i) => {
    // More contrast: push every color away from the middle gray.
    for (let c = 0; c < 3; c++) d[i + c] = (d[i + c] - 128) * 1.5 + 128
  },
  dusk: (d, i) => {
    d[i] *= 1.15
    d[i + 1] *= 0.85
    d[i + 2] *= 1.25
  },
}

export const FILTERS = Object.keys(PIXEL)

export const applyFilter = (ctx, width, height, name) => {
  const change = PIXEL[name]
  if (!change) return
  const image = ctx.getImageData(0, 0, width, height)
  for (let i = 0; i < image.data.length; i += 4) change(image.data, i)
  ctx.putImageData(image, 0, 0)
}

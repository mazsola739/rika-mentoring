import loadImage from './loadImage.js'
import { toHex } from './colors.js'

const SIZE = 64 // 64 × 64 = 4096 pixels are plenty to find the main colors
const STEP = 32 // each channel (0–255) falls into one of 8 groups: 0–31, 32–63, …
const MIN_DISTANCE = 48 // two palette colors must differ at least this much

const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])

// The main colors of a picture, most common first, as '#RRGGBB' codes.
// 1. Draw the picture small onto a canvas and read its pixels with getImageData.
// 2. Put every pixel into a group of similar colors and count the groups.
// 3. Take the biggest groups (their average color), skipping ones too close to a color we already have.
const extractPalette = async (src, count = 5) => {
  const img = await loadImage(src)
  const canvas = document.createElement('canvas')
  canvas.width = SIZE
  canvas.height = SIZE
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(img, 0, 0, SIZE, SIZE)
  const { data } = ctx.getImageData(0, 0, SIZE, SIZE) // [r, g, b, a, r, g, b, a, …]

  const groups = new Map()
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b, a] = [data[i], data[i + 1], data[i + 2], data[i + 3]]
    if (a < 128) continue // skip see-through pixels
    const key = `${Math.floor(r / STEP)}-${Math.floor(g / STEP)}-${Math.floor(b / STEP)}`
    const group = groups.get(key) ?? { r: 0, g: 0, b: 0, count: 0 }
    group.r += r
    group.g += g
    group.b += b
    group.count += 1
    groups.set(key, group)
  }

  const averages = [...groups.values()]
    .sort((a, b) => b.count - a.count)
    .map((group) => [group.r / group.count, group.g / group.count, group.b / group.count])

  const palette = []
  for (const color of averages) {
    if (palette.every((picked) => distance(picked, color) >= MIN_DISTANCE)) palette.push(color)
    if (palette.length === count) break
  }
  return palette.map(toHex)
}

export default extractPalette

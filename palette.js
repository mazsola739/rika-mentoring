// The main colors of a picture: shrink it, count how many pixels fall into each rough color bucket, take the most common ones.
const hex = (n) => n.toString(16).padStart(2, '0')

export const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = reject
    image.src = src
  })

export const extractPalette = async (src, count = 5) => {
  const image = await loadImage(src)
  const canvas = document.createElement('canvas')
  canvas.width = 40
  canvas.height = 40
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(image, 0, 0, 40, 40)
  const { data } = ctx.getImageData(0, 0, 40, 40)

  const buckets = new Map()
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue // skip see-through pixels
    // Keep only the top 3 bits of each color: 8 x 8 x 8 buckets of similar colors.
    const key = ((data[i] >> 5) << 6) | ((data[i + 1] >> 5) << 3) | (data[i + 2] >> 5)
    const bucket = buckets.get(key) ?? { n: 0, r: 0, g: 0, b: 0 }
    bucket.n++
    bucket.r += data[i]
    bucket.g += data[i + 1]
    bucket.b += data[i + 2]
    buckets.set(key, bucket)
  }

  // The average color of each bucket, the biggest buckets first.
  return [...buckets.values()]
    .sort((a, b) => b.n - a.n)
    .slice(0, count)
    .map((b) => `#${hex(Math.round(b.r / b.n))}${hex(Math.round(b.g / b.n))}${hex(Math.round(b.b / b.n))}`)
}

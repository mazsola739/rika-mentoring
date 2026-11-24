// Loads an image from a URL (an object URL or a data URL) and waits until it can be drawn.
const loadImage = async (src) => {
  const img = new Image()
  img.src = src
  await img.decode()
  return img
}

// Shrinks a photo so its longer side is at most `maxSize` px and returns a JPEG data URL.
// Small images fit into localStorage; a phone photo would be several megabytes.
export const downscaleImage = async (file, maxSize = 400, quality = 0.82) => {
  if (!file.type.startsWith('image/')) throw new Error('not-an-image')
  const url = URL.createObjectURL(file)
  try {
    const img = await loadImage(url)
    const scale = Math.min(1, maxSize / Math.max(img.naturalWidth, img.naturalHeight))
    const width = Math.max(1, Math.round(img.naturalWidth * scale))
    const height = Math.max(1, Math.round(img.naturalHeight * scale))
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#fff' // JPEG has no transparency
    ctx.fillRect(0, 0, width, height)
    ctx.drawImage(img, 0, 0, width, height)
    return canvas.toDataURL('image/jpeg', quality)
  } finally {
    // The temporary object URL is only needed while decoding.
    URL.revokeObjectURL(url)
  }
}

// The pixels of an image as ImageData: width, height and a flat list of R, G, B, A values (0–255).
export const readPixels = async (src) => {
  const img = await loadImage(src)
  const canvas = document.createElement('canvas')
  canvas.width = img.naturalWidth
  canvas.height = img.naturalHeight
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(img, 0, 0)
  return ctx.getImageData(0, 0, canvas.width, canvas.height)
}

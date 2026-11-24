import loadImage from './loadImage.js'

// Turns an uploaded file into a smaller JPEG data URL (longer side at most `maxSize` px), so it fits
// into localStorage, and reports its aspect ratio (height / width) so the board keeps its shape.
const readImage = async (file, maxSize = 800, quality = 0.82) => {
  const url = URL.createObjectURL(file) // a temporary address for the file, only inside this page
  try {
    const img = await loadImage(url)
    const scale = Math.min(1, maxSize / Math.max(img.naturalWidth, img.naturalHeight))
    const width = Math.max(1, Math.round(img.naturalWidth * scale))
    const height = Math.max(1, Math.round(img.naturalHeight * scale))
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#fff' // JPEG has no transparency: see-through parts become white
    ctx.fillRect(0, 0, width, height)
    ctx.drawImage(img, 0, 0, width, height)
    return { src: canvas.toDataURL('image/jpeg', quality), ratio: height / width }
  } finally {
    URL.revokeObjectURL(url)
  }
}

export default readImage

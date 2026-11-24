import { applyFilterPixels, canvasSupportsFilter, cssFilter } from './filters.js'

export const PHOTO_RATIO = 3 / 4 // height / width, the same shape as the preview box

// The largest 4:3 rectangle in the middle of the video picture. The preview (object-fit: cover)
// shows exactly this part, so the photo matches what the user saw.
export const frameCrop = (video) => {
  const vw = video.videoWidth
  const vh = video.videoHeight
  const sw = Math.min(vw, vh / PHOTO_RATIO)
  const sh = sw * PHOTO_RATIO
  return { sx: (vw - sw) / 2, sy: (vh - sh) / 2, sw, sh }
}

// Draws the current video frame on a new canvas: cropped, mirrored like the preview and filtered.
// Then the stickers go on top, without the filter, just like in the preview.
// stickers: [{ kind, x, y, size }] – centre and width as shares of the photo (0–1)
// images: a Map from sticker kind to its loaded <img>
export const capturePhoto = (video, { filter, stickers = [], images, maxWidth = 960 }) => {
  const { sx, sy, sw, sh } = frameCrop(video)
  const width = Math.round(Math.min(sw, maxWidth))
  const height = Math.round(width * PHOTO_RATIO)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d', { willReadFrequently: !canvasSupportsFilter })

  ctx.save()
  if (canvasSupportsFilter) ctx.filter = cssFilter(filter)
  // Mirror: move the origin to the right edge, then flip the x axis.
  ctx.translate(width, 0)
  ctx.scale(-1, 1)
  ctx.drawImage(video, sx, sy, sw, sh, 0, 0, width, height)
  ctx.restore()
  // No ctx.filter in this browser: change the pixels one by one instead.
  if (!canvasSupportsFilter) applyFilterPixels(ctx, width, height, filter)

  stickers.forEach(({ kind, x, y, size }) => {
    const image = images.get(kind)
    const w = size * width
    const h = (w * image.naturalHeight) / image.naturalWidth
    ctx.drawImage(image, x * width - w / 2, y * height - h / 2, w, h)
  })
  return canvas
}

// canvas.toBlob() with a callback, turned into a Promise. JPEG keeps the gallery small.
export const canvasToBlob = (canvas, type = 'image/jpeg', quality = 0.92) =>
  new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('export-failed'))), type, quality)
  })

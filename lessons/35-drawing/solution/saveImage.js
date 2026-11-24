import { HEIGHT, PAPER, WIDTH, paintLayer } from './render.js'

const makeCanvas = () => Object.assign(document.createElement('canvas'), { width: WIDTH, height: HEIGHT })

// Builds the PNG from the drawing itself: white paper, then every visible layer from the bottom up.
// Each layer is painted on a sheet of its own first, so its eraser marks cut only that layer.
export const drawingToPng = (layers, entries) => {
  const image = makeCanvas()
  const ctx = image.getContext('2d')
  ctx.fillStyle = PAPER
  ctx.fillRect(0, 0, WIDTH, HEIGHT)
  layers.forEach((layer) => {
    const sheet = makeCanvas()
    const layerEntries = entries.filter((entry) => entry.layer === layer.id)
    paintLayer(sheet.getContext('2d'), layerEntries)
    ctx.drawImage(sheet, 0, 0)
  })
  return new Promise((resolve, reject) => {
    image.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('The canvas could not be exported'))), 'image/png')
  })
}

// A download needs a link: point it at the file in memory, click it, then free the memory.
export const downloadFile = (blob, fileName) => {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 2000) // give the browser a moment to start the download
}

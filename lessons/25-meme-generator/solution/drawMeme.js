// System fonts only: no font files to load.
export const FONTS = {
  impact: 'Impact, "Arial Black", sans-serif',
  sans: 'system-ui, sans-serif',
  serif: 'Georgia, serif',
  mono: 'ui-monospace, Consolas, monospace',
}

const WIDTH = 600

// Loads a picture; resolves with the <img> once it is ready to be drawn.
export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('The picture could not be loaded.'))
    image.src = src
  })
}

function setFont(ctx, layer, font) {
  ctx.font = `bold ${layer.size}px ${font}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
}

// Draws the picture, then every text layer on top. x and y are fractions (0 to 1) of the width and height.
export function drawMeme(canvas, image, layers, font) {
  const ratio = image.naturalWidth ? image.naturalHeight / image.naturalWidth : 1
  canvas.width = WIDTH
  canvas.height = Math.round(WIDTH * ratio)
  const ctx = canvas.getContext('2d')
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height)

  ctx.lineJoin = 'round'
  ctx.strokeStyle = '#000'
  for (const layer of layers) {
    setFont(ctx, layer, font)
    ctx.lineWidth = layer.size / 6
    const text = layer.text.toUpperCase()
    const x = layer.x * canvas.width
    const y = layer.y * canvas.height
    ctx.strokeText(text, x, y)
    ctx.fillStyle = layer.color
    ctx.fillText(text, x, y)
  }
}

// Which layer is under the point (fx, fy), given as fractions of the canvas? The top-most one, or null.
export function hitLayer(canvas, layers, font, fx, fy) {
  const ctx = canvas.getContext('2d')
  for (let i = layers.length - 1; i >= 0; i--) {
    const layer = layers[i]
    setFont(ctx, layer, font)
    const halfWidth = ctx.measureText(layer.text.toUpperCase()).width / 2
    const halfHeight = layer.size / 2
    const dx = Math.abs(fx - layer.x) * canvas.width
    const dy = Math.abs(fy - layer.y) * canvas.height
    if (dx <= halfWidth && dy <= halfHeight) return layer.id
  }
  return null
}

import { PHOTO_RATIO } from './capture.js'

// Frames around the photos. A frame is { style, color, title, dateText, colors }:
// the style, the color the user picked, the caption, the date (or '') and the colors of the confetti.
export const FRAME_STYLES = ['instant', 'color', 'film', 'confetti']

// The styles where the user picks the color.
export const usesColor = (style) => style === 'color' || style === 'confetti'

const PAPER = { instant: '#fbfaf6', film: '#141417' }

// The background of a frame (also shown around the live preview).
export const frameBackground = ({ style, color }) => PAPER[style] ?? color

// Dark text on light backgrounds, white text on dark ones.
const inkFor = (hex) => {
  const n = parseInt(hex.slice(1), 16)
  const lightness = 0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)
  return lightness > 150 ? '#1f2430' : '#ffffff'
}

const newCanvas = (width, height, background) => {
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(width)
  canvas.height = Math.round(height)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = background
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  return { canvas, ctx }
}

// Confetti dots in the palette's colors. A fixed seed draws the same pattern on every photo.
const drawConfetti = (ctx, width, height, colors, background) => {
  let seed = 7
  const random = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  const dots = colors.filter((c) => c.toLowerCase() !== background.toLowerCase())
  const unit = width / 100
  const count = Math.round((width * height) / (unit * unit) / 100)
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = dots[i % dots.length]
    ctx.beginPath()
    ctx.arc(random() * width, random() * height, unit * (0.6 + random() * 1.4), 0, Math.PI * 2)
    ctx.fill()
  }
}

// Film holes in two bands of `band` px: along the top and bottom edges ('x') or the left and right ones ('y').
const drawFilmHoles = (ctx, width, height, band, along) => {
  const length = along === 'x' ? width : height
  const step = band * 0.9
  const count = Math.floor(length / step)
  const start = (length - count * step) / 2 + step / 2
  const [long, short] = [band * 0.42, band * 0.3]
  const near = band / 2
  const far = (along === 'x' ? height : width) - band / 2
  ctx.fillStyle = '#ece8df'
  ctx.beginPath()
  for (let i = 0; i < count; i++) {
    const c = start + i * step
    for (const edge of [near, far]) {
      if (along === 'x') ctx.roundRect(c - long / 2, edge - short / 2, long, short, short / 4)
      else ctx.roundRect(edge - short / 2, c - long / 2, short, long, short / 4)
    }
  }
  ctx.fill()
}

// The caption: the title and, under it, the date. `size` is the title's font size in pixels.
// The outline in the background color keeps the text readable on confetti.
const drawCaption = (ctx, frame, centerX, centerY, maxWidth, size) => {
  const background = frameBackground(frame)
  const write = (text, font, y) => {
    ctx.font = font
    ctx.lineWidth = size * 0.22
    ctx.strokeText(text, centerX, y, maxWidth) // maxWidth: a long text is squeezed to fit
    ctx.fillText(text, centerX, y, maxWidth)
  }
  ctx.save()
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineJoin = 'round'
  ctx.strokeStyle = background
  ctx.fillStyle = inkFor(background)
  write(frame.title, `700 ${size}px "Plus Jakarta Sans", system-ui, sans-serif`, frame.dateText ? centerY - size * 0.4 : centerY)
  if (frame.dateText) {
    ctx.globalAlpha = 0.8
    write(frame.dateText, `500 ${size * 0.48}px Inter, system-ui, sans-serif`, centerY + size * 0.62)
  }
  ctx.restore()
}

// One photo with a wide bottom edge for the caption: the shape of an instant camera photo.
export const frameSingle = (photo, frame) => {
  const unit = photo.width / 100
  const film = frame.style === 'film'
  const side = unit * (film ? 4 : 6)
  const top = unit * (film ? 12 : 6)
  const captionHeight = unit * 22
  const bottom = captionHeight + (film ? top : 0)
  const background = frameBackground(frame)
  const { canvas, ctx } = newCanvas(photo.width + side * 2, top + photo.height + bottom, background)

  if (frame.style === 'confetti') drawConfetti(ctx, canvas.width, canvas.height, frame.colors, background)
  if (film) drawFilmHoles(ctx, canvas.width, canvas.height, top, 'x')
  ctx.drawImage(photo, side, top)
  drawCaption(ctx, frame, canvas.width / 2, top + photo.height + captionHeight / 2, photo.width, unit * 7)
  return canvas
}

// Four photos under each other, like the strip from a photo booth machine.
export const frameStrip = (photos, frame) => {
  const width = 480 // every photo is drawn 480 px wide
  const height = width * PHOTO_RATIO
  const unit = width / 100
  const film = frame.style === 'film'
  const side = unit * (film ? 14 : 5.5)
  const top = unit * 5.5
  const gap = unit * 3.5
  const captionHeight = unit * 26
  const background = frameBackground(frame)
  const { canvas, ctx } = newCanvas(
    width + side * 2,
    top + photos.length * (height + gap) - gap + captionHeight,
    background,
  )

  if (frame.style === 'confetti') drawConfetti(ctx, canvas.width, canvas.height, frame.colors, background)
  if (film) drawFilmHoles(ctx, canvas.width, canvas.height, side, 'y')
  photos.forEach((photo, i) => ctx.drawImage(photo, side, top + i * (height + gap), width, height))
  drawCaption(ctx, frame, canvas.width / 2, canvas.height - captionHeight / 2, width, unit * 8)
  return canvas
}

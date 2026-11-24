import { BOARD_HEIGHT } from './boardGeometry.js'
import { inkFor } from './colors.js'
import { inLang } from './text.js'
import loadImage from './loadImage.js'

// The board drawn again, item by item, onto a canvas: a canvas can be saved as a PNG file.
// The same numbers as on the screen (fractions of the board width), multiplied by the image width.

// Splits a note's text into lines that fit maxWidth, keeping its own line breaks (like CSS pre-wrap).
const wrapLines = (ctx, text, maxWidth) => {
  const lines = []
  for (const paragraph of text.split('\n')) {
    let line = ''
    for (const word of paragraph.split(' ')) {
      const longer = line ? `${line} ${word}` : word
      if (!line || ctx.measureText(longer).width <= maxWidth) line = longer
      else {
        lines.push(line)
        line = word
      }
    }
    lines.push(line)
  }
  return lines
}

// Fills the box with the picture and cuts off what does not fit (what CSS object-fit: cover does).
const drawCover = (ctx, img, x, y, w, h) => {
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight)
  const sw = w / scale
  const sh = h / scale
  ctx.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, x, y, w, h)
}

const drawNote = (ctx, item, [x, y, w, h], width, fontFamily, lang) => {
  const size = width * 0.019 // the note's font size on the screen is 1.9cqw
  const padX = width * 0.016
  const padY = width * 0.014
  const lineHeight = size * 1.35
  ctx.fillStyle = inkFor(item.color)
  ctx.font = `${size}px ${fontFamily}`
  ctx.textBaseline = 'top'
  let lineY = y + padY
  for (const line of wrapLines(ctx, inLang(item.text, lang), w - padX * 2)) {
    if (lineY + lineHeight > y + h - padY / 2) break // the rest is hidden on the screen too
    ctx.fillText(line, x + padX, lineY + (lineHeight - size) / 2)
    lineY += lineHeight
  }
}

export const drawBoard = async (items, { width = 1600, background, fontFamily, lang }) => {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = Math.round(width * BOARD_HEIGHT)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = background
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  const layers = [...items].sort((a, b) => a.z - b.z)
  // Load every picture first, all at the same time; one that fails is drawn as an empty white card.
  const pictures = await Promise.all(layers.map((item) => (item.type === 'image' ? loadImage(item.src).catch(() => null) : null)))

  layers.forEach((item, i) => {
    const box = [item.x, item.y, item.w, item.h].map((value) => value * width)
    const [x, y, w, h] = box
    ctx.save()
    // the soft shadow the items have on the screen
    ctx.shadowColor = 'rgba(29, 26, 22, 0.18)'
    ctx.shadowBlur = width * 0.012
    ctx.shadowOffsetY = width * 0.004
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, width * 0.008)
    ctx.fillStyle = item.type === 'image' ? '#ffffff' : item.color
    ctx.fill()
    ctx.shadowColor = 'transparent'
    ctx.clip() // nothing may spill out of the rounded box
    if (item.type === 'image' && pictures[i]) drawCover(ctx, pictures[i], x, y, w, h)
    if (item.type === 'note') drawNote(ctx, item, box, width, fontFamily, lang)
    ctx.restore()
  })
  return canvas
}

// "Summer trip!" → "summer-trip.png"
export const fileNameFor = (name) => {
  const slug = name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return `${slug || 'mood-board'}.png`
}

// Saves the canvas as a file: toBlob makes the PNG, a temporary link with `download` saves it.
export const downloadCanvas = (canvas, fileName) =>
  new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) return reject(new Error('The image could not be made'))
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = fileName
      document.body.append(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1000) // give the browser time to start the download
      resolve(blob)
    }, 'image/png')
  })

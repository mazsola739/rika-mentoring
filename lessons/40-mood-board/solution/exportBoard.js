import { loadImage } from './palette.js'
import { BOARD_H, BOARD_W } from './seed.js'

// Cuts a text into lines that fit a width.
const wrap = (ctx, text, width) => {
  const lines = []
  let line = ''
  for (const word of text.split(/\s+/)) {
    const test = line ? `${line} ${word}` : word
    if (line && ctx.measureText(test).width > width) {
      lines.push(line)
      line = word
    } else {
      line = test
    }
  }
  if (line) lines.push(line)
  return lines
}

// Draws the whole board on a canvas, back to front, and returns it as a PNG data URL.
export const exportBoard = async (items) => {
  const canvas = document.createElement('canvas')
  canvas.width = BOARD_W
  canvas.height = BOARD_H
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#faf6ee'
  ctx.fillRect(0, 0, BOARD_W, BOARD_H)

  for (const item of [...items].sort((a, b) => a.z - b.z)) {
    if (item.type === 'color') {
      ctx.fillStyle = item.color
      ctx.fillRect(item.x, item.y, item.w, item.h)
    } else if (item.type === 'note') {
      ctx.fillStyle = '#fff3a3'
      ctx.fillRect(item.x, item.y, item.w, item.h)
      ctx.fillStyle = '#1c2333'
      ctx.font = '16px system-ui, sans-serif'
      wrap(ctx, item.text, item.w - 20).forEach((line, i) => ctx.fillText(line, item.x + 10, item.y + 28 + i * 22, item.w - 20))
    } else {
      const image = await loadImage(item.src)
      // Like object-fit: cover: crop the middle of the picture so it fills the box without stretching.
      const scale = Math.max(item.w / image.width, item.h / image.height)
      const sw = item.w / scale
      const sh = item.h / scale
      ctx.drawImage(image, (image.width - sw) / 2, (image.height - sh) / 2, sw, sh, item.x, item.y, item.w, item.h)
    }
  }
  return canvas.toDataURL('image/png')
}

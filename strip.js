// Builds the finished picture from the four shots: a photo strip, a film strip or a 2x2 polaroid.
export const SHOTS = 4
export const FRAMES = ['plain', 'film', 'polaroid']

const paper = (width, height, color) => {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = color
  ctx.fillRect(0, 0, width, height)
  return [canvas, ctx]
}

// A copy of what the stage shows right now (the filter is already in it).
export const snapshot = (source) => {
  const copy = document.createElement('canvas')
  copy.width = source.width
  copy.height = source.height
  copy.getContext('2d').drawImage(source, 0, 0)
  return copy
}

const column = (shots, caption, dark) => {
  const W = 300
  const H = 225
  const PAD = 24
  const GAP = 16
  const FOOTER = 56
  const [canvas, ctx] = paper(W + PAD * 2, PAD + shots.length * H + (shots.length - 1) * GAP + FOOTER, dark ? '#111' : '#fff')
  shots.forEach((shot, i) => ctx.drawImage(shot, PAD, PAD + i * (H + GAP), W, H))
  if (dark) {
    // The little holes along both edges of a film strip.
    ctx.fillStyle = '#f0e6d2'
    for (let y = 10; y < canvas.height - 10; y += 28) {
      ctx.fillRect(7, y, 10, 14)
      ctx.fillRect(canvas.width - 17, y, 10, 14)
    }
  }
  ctx.fillStyle = dark ? '#f0e6d2' : '#1c2333'
  ctx.font = 'italic 20px system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(caption, canvas.width / 2, canvas.height - 24)
  return canvas
}

const polaroid = (shots, caption) => {
  const W = 220
  const H = 165
  const PAD = 20
  const [canvas, ctx] = paper(PAD * 3 + W * 2, PAD * 3 + H * 2 + 70, '#fffdf6')
  shots.forEach((shot, i) => ctx.drawImage(shot, PAD + (i % 2) * (W + PAD), PAD + Math.floor(i / 2) * (H + PAD), W, H))
  ctx.fillStyle = '#1c2333'
  ctx.font = 'italic 24px system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(caption, canvas.width / 2, canvas.height - 28)
  return canvas
}

export const buildStrip = (shots, frame, caption) => {
  if (frame === 'polaroid') return polaroid(shots, caption)
  return column(shots, caption, frame === 'film')
}

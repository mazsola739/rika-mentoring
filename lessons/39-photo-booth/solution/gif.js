import { GIFEncoder, applyPalette, quantize } from 'gifenc'
import wait from './wait.js'

// Takes `count` frames, `interval` ms apart. grab() makes one frame (a canvas).
export const recordFrames = async (grab, { count, interval, signal }) => {
  const frames = []
  for (let i = 0; i < count; i++) {
    frames.push(grab())
    if (i < count - 1) await wait(interval, signal)
  }
  return frames
}

// Encodes canvases into a looping GIF with the gifenc library.
// A GIF frame can only have 256 colors: quantize() picks them, applyPalette() maps every pixel to one.
// The frames play forwards, then backwards (a "boomerang"), so the loop has no jump.
export const encodeGif = async (canvases, delay) => {
  const frames = []
  for (const canvas of canvases) {
    const { data, width, height } = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height)
    const palette = quantize(data, 256)
    frames.push({ index: applyPalette(data, palette), palette, width, height })
    await wait(0) // a short break after every frame keeps the page responsive
  }

  const gif = GIFEncoder()
  const boomerang = [...frames, ...frames.slice(1, -1).reverse()]
  boomerang.forEach(({ index, palette, width, height }) => gif.writeFrame(index, width, height, { palette, delay }))
  gif.finish()
  return new Blob([gif.bytes()], { type: 'image/gif' })
}

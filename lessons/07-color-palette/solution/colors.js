// A random color like '#a3f0c2': a # and six hex digits (0-9, a-f), two for red, green and blue.
export function randomColor() {
  const number = Math.floor(Math.random() * 0x1000000)
  return `#${number.toString(16).padStart(6, '0')}`
}

// White or dark text, whichever is easier to read on this background.
export function readableOn(hex) {
  const [r, g, b] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16))
  const brightness = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return brightness > 0.6 ? '#0b1220' : '#ffffff'
}

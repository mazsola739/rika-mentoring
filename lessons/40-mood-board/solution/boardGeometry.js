// Every position and size on a board is a fraction of the board's width, not pixels.
// So a board looks the same on a phone and on a wide screen, and the numbers can be saved as they are.
// The board is 4:3, so its height is 0.75 of its width.
export const BOARD_HEIGHT = 0.75
export const MIN_SIZE = 0.06

export const clamp = (value, min, max) => Math.min(Math.max(value, min), Math.max(min, max))

// Keeps a box inside the board and not smaller than MIN_SIZE.
// `ratio` (height / width) is given for pictures: they keep their shape while resizing.
export const fitBox = ({ x, y, w, h }, ratio) => {
  w = clamp(w, MIN_SIZE, 1)
  if (ratio) h = w * ratio
  if (h > BOARD_HEIGHT) {
    h = BOARD_HEIGHT
    if (ratio) w = h / ratio
  }
  h = Math.max(h, MIN_SIZE * 0.75)
  return { x: clamp(x, 0, 1 - w), y: clamp(y, 0, BOARD_HEIGHT - h), w, h }
}

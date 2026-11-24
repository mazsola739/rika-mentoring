// The levels. Obstacles are written as rectangles of cells, [x, y, width, height],
// counted from the top-left corner of the 20 × 20 board.
// Row 10 stays free on every level, because the snake starts there heading right.
const BLOCKS = {
  open: [],
  pillars: [
    [4, 4, 2, 2],
    [9, 4, 2, 2],
    [14, 4, 2, 2],
    [4, 14, 2, 2],
    [9, 14, 2, 2],
    [14, 14, 2, 2],
  ],
  corridors: [
    [3, 5, 14, 1],
    [3, 14, 14, 1],
  ],
  rooms: [
    // four L-shaped walls, one around each corner
    [2, 6, 5, 1],
    [6, 2, 1, 4],
    [13, 6, 5, 1],
    [13, 2, 1, 4],
    [2, 13, 5, 1],
    [6, 14, 1, 4],
    [13, 13, 5, 1],
    [13, 14, 1, 4],
  ],
}

// Every cell of one rectangle.
const cellsOf = ([x, y, width, height]) =>
  Array.from({ length: width * height }, (_, i) => ({ x: x + (i % width), y: y + Math.floor(i / width) }))

export const LEVELS = Object.entries(BLOCKS).map(([id, blocks]) => ({ id, obstacles: blocks.flatMap(cellsOf) }))

export const levelById = (id) => LEVELS.find((level) => level.id === id) ?? LEVELS[0]

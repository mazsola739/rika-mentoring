// The rules of Minesweeper, with no React in it: plain functions on a plain array. A cell is
// { mine, open, flag, count } where `count` is the number of mines around it. The board is a flat array
// of COLS * ROWS cells, so the cell at row r, column c is cells[r * COLS + c].
export const ROWS = 9
export const COLS = 9
export const MINES = 10

const empty = () => Array.from({ length: ROWS * COLS }, () => ({ mine: false, open: false, flag: false, count: 0 }))

// The indexes of the (up to 8) cells around cell `i`.
export const around = (i) => {
  const row = Math.floor(i / COLS)
  const col = i % COLS
  const out = []
  for (let r = row - 1; r <= row + 1; r++) {
    for (let c = col - 1; c <= col + 1; c++) {
      if ((r !== row || c !== col) && r >= 0 && r < ROWS && c >= 0 && c < COLS) out.push(r * COLS + c)
    }
  }
  return out
}

export const newBoard = () => empty()

// Mines are placed on the first click, so the first click is never a mine (nor its neighbours).
export const placeMines = (cells, safe) => {
  const banned = new Set([safe, ...around(safe)])
  const free = cells.map((_, i) => i).filter((i) => !banned.has(i))
  for (let k = free.length - 1; k > 0; k--) {
    const j = Math.floor(Math.random() * (k + 1))
    ;[free[k], free[j]] = [free[j], free[k]]
  }
  const next = cells.map((cell) => ({ ...cell }))
  for (const i of free.slice(0, MINES)) next[i].mine = true
  next.forEach((cell, i) => {
    cell.count = around(i).filter((n) => next[n].mine).length
  })
  return next
}

// Opens cell `i`. A cell with no mines around it opens its neighbours too (a flood fill, with a stack).
export const reveal = (cells, i) => {
  const next = cells.map((cell) => ({ ...cell }))
  const stack = [i]
  while (stack.length > 0) {
    const index = stack.pop()
    const cell = next[index]
    if (cell.open || cell.flag) continue
    cell.open = true
    if (cell.count === 0 && !cell.mine) stack.push(...around(index))
  }
  return next
}

export const toggleFlag = (cells, i) => cells.map((cell, index) => (index === i && !cell.open ? { ...cell, flag: !cell.flag } : cell))

export const openAllMines = (cells) => cells.map((cell) => (cell.mine ? { ...cell, open: true } : cell))

// Won when every cell without a mine is open.
export const isWon = (cells) => cells.every((cell) => cell.mine || cell.open)

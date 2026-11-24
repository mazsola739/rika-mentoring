import { DIRS, GRID } from './engine.js'

const hexToRgb = (hex) => {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

// Blends two hex colours: t = 0 gives `a`, t = 1 gives `b`.
const mix = (a, b, t) => {
  const ca = hexToRgb(a)
  const cb = hexToRgb(b)
  return `rgb(${ca.map((v, i) => Math.round(v + (cb[i] - v) * t)).join(', ')})`
}

// A filled square with rounded corners.
const roundSquare = (ctx, x, y, size, radius) => {
  ctx.beginPath()
  if (ctx.roundRect) ctx.roundRect(x, y, size, size, radius)
  else ctx.rect(x, y, size, size) // older browsers
  ctx.fill()
}

const circle = (ctx, x, y, radius) => {
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, Math.PI * 2)
  ctx.fill()
}

const drawBoard = (ctx, cell, colors) => {
  ctx.fillStyle = colors.board
  ctx.fillRect(0, 0, GRID * cell, GRID * cell)
  // A very light checkerboard helps to judge distances.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.04)'
  for (let y = 0; y < GRID; y++) {
    for (let x = y % 2; x < GRID; x += 2) ctx.fillRect(x * cell, y * cell, cell, cell)
  }
}

const drawObstacles = (ctx, obstacles, cell, colors) => {
  const inner = mix(colors.obstacle, colors.board, 0.35)
  for (const { x, y } of obstacles) {
    ctx.fillStyle = colors.obstacle
    roundSquare(ctx, x * cell + cell * 0.06, y * cell + cell * 0.06, cell * 0.88, cell * 0.2)
    ctx.fillStyle = inner
    roundSquare(ctx, x * cell + cell * 0.3, y * cell + cell * 0.3, cell * 0.4, cell * 0.1)
  }
}

const drawFood = (ctx, food, cell, colors) => {
  const cx = (food.x + 0.5) * cell
  const cy = (food.y + 0.5) * cell
  ctx.save()
  ctx.shadowColor = colors.food
  ctx.shadowBlur = cell * 0.8 // the glow
  ctx.fillStyle = colors.food
  circle(ctx, cx, cy, cell * 0.36)
  ctx.restore()
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)'
  circle(ctx, cx - cell * 0.12, cy - cell * 0.12, cell * 0.09)
}

const drawSnake = (ctx, snake, cell, colors) => {
  const last = Math.max(1, snake.length - 1)
  // Tail first, so the head is painted on top. The colour fades from the head to the tail.
  for (let i = snake.length - 1; i >= 0; i--) {
    const { x, y } = snake[i]
    const inset = i === 0 ? cell * 0.04 : cell * 0.1
    ctx.fillStyle = mix(colors.head, colors.tail, i / last)
    roundSquare(ctx, x * cell + inset, y * cell + inset, cell - inset * 2, cell * 0.3)
  }
}

// The eyes look where the snake is going. After a crash they turn into little crosses.
const drawEyes = (ctx, game, cell, colors) => {
  const head = game.snake[0]
  const d = DIRS[game.dir]
  const side = { x: -d.y, y: d.x }
  for (const sign of [-1, 1]) {
    const ex = (head.x + 0.5) * cell + d.x * cell * 0.14 + side.x * sign * cell * 0.2
    const ey = (head.y + 0.5) * cell + d.y * cell * 0.14 + side.y * sign * cell * 0.2
    if (game.crash) {
      const r = cell * 0.1
      ctx.strokeStyle = colors.board
      ctx.lineWidth = Math.max(1.5, cell * 0.07)
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(ex - r, ey - r)
      ctx.lineTo(ex + r, ey + r)
      ctx.moveTo(ex + r, ey - r)
      ctx.lineTo(ex - r, ey + r)
      ctx.stroke()
    } else {
      ctx.fillStyle = '#fff'
      circle(ctx, ex, ey, cell * 0.12)
      ctx.fillStyle = colors.board
      circle(ctx, ex + d.x * cell * 0.04, ey + d.y * cell * 0.04, cell * 0.06)
    }
  }
}

// Draws one picture of the game. The whole canvas is redrawn from the game object every time.
export const drawGame = (ctx, game, colors) => {
  const cell = ctx.canvas.width / GRID
  drawBoard(ctx, cell, colors)
  drawObstacles(ctx, game.obstacles, cell, colors)
  if (game.food) drawFood(ctx, game.food, cell, colors)
  drawSnake(ctx, game.snake, cell, colors)
  drawEyes(ctx, game, cell, colors)
}

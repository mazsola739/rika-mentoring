import { SIZE } from './game.js'

export const CELL = 20 // pixels per cell

export const draw = (ctx, game, walls) => {
  ctx.fillStyle = '#070b1a'
  ctx.fillRect(0, 0, SIZE * CELL, SIZE * CELL)

  ctx.fillStyle = '#5b6b8c'
  walls.forEach((wall) => ctx.fillRect(wall.x * CELL, wall.y * CELL, CELL, CELL))

  ctx.fillStyle = '#f70677'
  ctx.beginPath()
  ctx.arc((game.food.x + 0.5) * CELL, (game.food.y + 0.5) * CELL, CELL / 2 - 3, 0, Math.PI * 2)
  ctx.fill()

  game.snake.forEach((cell, index) => {
    ctx.fillStyle = index === 0 ? '#01c5ac' : '#017b6b'
    ctx.fillRect(cell.x * CELL + 1, cell.y * CELL + 1, CELL - 2, CELL - 2)
  })
}

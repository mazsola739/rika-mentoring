import { LEVELS, levelOf } from './levels.js'

export const SIZE = 16 // the board is SIZE × SIZE cells

const same = (a, b) => a.x === b.x && a.y === b.y
const RIGHT = { x: 1, y: 0 }

// A random free cell for the food: not on the snake and not on a wall.
export const randomFood = (blocked) => {
  let cell
  do {
    cell = { x: Math.floor(Math.random() * SIZE), y: Math.floor(Math.random() * SIZE) }
  } while (blocked.some((other) => same(other, cell)))
  return cell
}

export const newGame = () => {
  const snake = [{ x: 8, y: 8 }, { x: 7, y: 8 }, { x: 6, y: 8 }]
  return { snake, dir: RIGHT, next: RIGHT, food: randomFood(snake), score: 0, over: false }
}

// Asks for a new direction. Turning back into itself is not allowed.
export const turn = (game, dir) => (dir.x === -game.dir.x && dir.y === -game.dir.y ? game : { ...game, next: dir })

// One step of the game: returns the next game, and `over: true` if the snake crashed.
export const step = (game, walls = []) => {
  const dir = game.next
  const head = { x: game.snake[0].x + dir.x, y: game.snake[0].y + dir.y }
  const ate = same(head, game.food)
  const body = ate ? game.snake : game.snake.slice(0, -1) // the tail moves away, unless we grow
  const crashed =
    head.x < 0 || head.y < 0 || head.x >= SIZE || head.y >= SIZE || body.some((cell) => same(cell, head)) || walls.some((cell) => same(cell, head))
  if (crashed) return { ...game, over: true }
  const snake = [head, ...body]
  const score = ate ? game.score + 1 : game.score
  // The new food must avoid the walls of the next level too.
  const food = ate ? randomFood([...snake, ...LEVELS[levelOf(score)]]) : game.food
  return { ...game, dir, snake, food, score }
}

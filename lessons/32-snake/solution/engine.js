// The rules of the game as plain functions: each one takes a game object and returns a new one.
// There is no React in here, so the same rules work with any kind of drawing (DOM cells or a canvas).
export const GRID = 20 // the board is GRID × GRID cells
export const MAX_SPEED = 10

export const DIRS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
}
const OPPOSITE = { up: 'down', down: 'up', left: 'right', right: 'left' }

const same = (a, b) => a.x === b.x && a.y === b.y
const isOn = (cells, cell) => cells.some((c) => same(c, cell))
const isOutside = (cell) => cell.x < 0 || cell.y < 0 || cell.x >= GRID || cell.y >= GRID

// A random free cell for the next piece of food, or null when the board is full.
export const placeFood = (snake, obstacles) => {
  const free = []
  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      const cell = { x, y }
      if (!isOn(snake, cell) && !isOn(obstacles, cell)) free.push(cell)
    }
  }
  return free.length ? free[Math.floor(Math.random() * free.length)] : null
}

// A new game. The snake starts in row 10, three cells long, heading right.
export const createGame = (obstacles = []) => {
  const snake = [
    { x: 7, y: 10 },
    { x: 6, y: 10 },
    { x: 5, y: 10 },
  ]
  return {
    snake, // snake[0] is the head
    dir: 'right',
    queue: [], // turns waiting for the next moves
    obstacles,
    food: placeFood(snake, obstacles),
    score: 0,
    eaten: 0,
    over: false,
    crash: null, // 'wall' | 'obstacle' | 'self' once the snake has crashed
  }
}

// Every third bite makes the snake one step faster: 150 ms per move at speed 1, 60 ms at speed 10.
export const speedOf = (game) => Math.min(MAX_SPEED, 1 + Math.floor(game.eaten / 3))
export const tickMs = (game) => 150 - (speedOf(game) - 1) * 10

// Turns wait in a short queue (at most 2), so two quick key presses inside one move both count.
// Turning straight back into your own neck is ignored.
export const turn = (game, dir) => {
  const last = game.queue.at(-1) ?? game.dir
  if (!DIRS[dir] || dir === last || OPPOSITE[dir] === last || game.queue.length >= 2) return game
  return { ...game, queue: [...game.queue, dir] }
}

// Collision detection: what the head would hit on this cell, or null when the cell is free.
const crashAt = (cell, body, obstacles) => {
  if (isOutside(cell)) return 'wall'
  if (isOn(obstacles, cell)) return 'obstacle'
  if (isOn(body, cell)) return 'self'
  return null
}

// One move: the head goes one cell forward and the tail follows, unless the snake has just eaten.
export const step = (game) => {
  if (game.over) return game
  const [dir, ...queue] = game.queue.length ? game.queue : [game.dir]
  const head = game.snake[0]
  const next = { x: head.x + DIRS[dir].x, y: head.y + DIRS[dir].y }
  const eats = game.food !== null && same(next, game.food)

  // The tail leaves its cell in the same move, so the head may go where the tail just was.
  const body = eats ? game.snake : game.snake.slice(0, -1)
  const crash = crashAt(next, body, game.obstacles)
  if (crash) return { ...game, dir, queue, over: true, crash }

  const snake = [next, ...body]
  if (!eats) return { ...game, snake, dir, queue }

  const food = placeFood(snake, game.obstacles)
  return {
    ...game,
    snake,
    dir,
    queue,
    food,
    eaten: game.eaten + 1,
    score: game.score + 10 * speedOf(game),
    over: food === null, // the whole board is full: nothing left to eat, the player has won
  }
}

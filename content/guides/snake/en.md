# What we build

The classic snake game: a snake glides over a board, you steer it with the arrow keys, it eats the food and grows, and the game ends when
it hits a wall or itself. It looks small, but it holds the heart of every game: a **game loop**, a clock that moves everything one step at a
time. The tricky part for a React developer is that a loop keeps running *outside* React, so it must always see the latest state. The answer
is `useRef`. The board is drawn on a **canvas**.

:::levels
- The snake moves with the arrow keys, eats food and grows. | about 2 hours
- Crashes into walls and itself, a score, a faster pace, pause and restart. | about 1.5 hours
- Best score saved, levels with walls, and swipe controls for phones. | about 1.5 hours
:::

**Helpful to know (recommended, not required):** components, state, `useEffect` with cleanup, `useRef`. Each is explained briefly where it appears.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 32-snake/start https://github.com/mazsola739/rika-mentoring.git snake
cd snake
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `snake` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows the title "Snake". `src/App.css` is ready (class names `snake`, `snake__canvas`, `snake__stats`, …), and `src/useLocalStorage.js`
is there for the advanced level.
:::

### The game is plain data

The whole game is one [[object]], and the rules are plain functions with no React in them. The board is a grid of `SIZE` × `SIZE` cells; a cell is
`{ x, y }`; the snake is an [[array]] of cells, **head first**. Create `src/game.js`:

```js file=src/game.js
export const SIZE = 16 // the board is SIZE × SIZE cells

const same = (a, b) => a.x === b.x && a.y === b.y
const RIGHT = { x: 1, y: 0 }

// A random free cell for the food: not on the snake.
export const randomFood = (blocked) => {
  let cell
  do {
    cell = { x: Math.floor(Math.random() * SIZE), y: Math.floor(Math.random() * SIZE) }
  } while (blocked.some((other) => same(other, cell)))
  return cell
}

export const newGame = () => {
  const snake = [{ x: 8, y: 8 }, { x: 7, y: 8 }, { x: 6, y: 8 }]
  return { snake, dir: RIGHT, next: RIGHT, food: randomFood(snake), score: 0 }
}

// Asks for a new direction. Turning back into itself is not allowed.
export const turn = (game, dir) => (dir.x === -game.dir.x && dir.y === -game.dir.y ? game : { ...game, next: dir })

// One step of the game: returns the next game.
export const step = (game) => {
  const dir = game.next
  const head = {
    x: (game.snake[0].x + dir.x + SIZE) % SIZE, // leaving one edge brings the snake back on the other
    y: (game.snake[0].y + dir.y + SIZE) % SIZE,
  }
  const ate = same(head, game.food)
  const body = ate ? game.snake : game.snake.slice(0, -1) // the tail moves away, unless we grow
  const snake = [head, ...body]
  return { ...game, dir, snake, food: ate ? randomFood(snake) : game.food, score: ate ? game.score + 1 : game.score }
}
```

How does a snake move? A new head is added in front, and the tail is dropped at the back: the whole snake slides one cell. When it eats, the tail
is **kept**, so the snake is one longer. `dir` is where it moved last, and `next` is what the player asked for: the key press only sets `next`,
and `step` uses it. That way two quick presses inside one step cannot turn the snake back into itself (`turn` refuses a direction opposite to `dir`).
The `+ SIZE` before `% SIZE` makes the wrap-around work for negative positions (`-1 % 16` is `-1` in JavaScript, but `(-1 + 16) % 16` is 15).
The `do … while` repeats until it finds a free cell.

### Drawing on a canvas

A `<canvas>` is a blank rectangle that you paint with commands, like a tiny drawing program: `fillStyle` picks the colour, `fillRect(x, y, w, h)` paints
a rectangle. Everything is redrawn from scratch each step. Create `src/draw.js`:

```js file=src/draw.js
import { SIZE } from './game.js'

export const CELL = 20 // pixels per cell

export const draw = (ctx, game) => {
  ctx.fillStyle = '#070b1a'
  ctx.fillRect(0, 0, SIZE * CELL, SIZE * CELL)

  ctx.fillStyle = '#f70677'
  ctx.beginPath()
  ctx.arc((game.food.x + 0.5) * CELL, (game.food.y + 0.5) * CELL, CELL / 2 - 3, 0, Math.PI * 2)
  ctx.fill()

  game.snake.forEach((cell, index) => {
    ctx.fillStyle = index === 0 ? '#01c5ac' : '#017b6b'
    ctx.fillRect(cell.x * CELL + 1, cell.y * CELL + 1, CELL - 2, CELL - 2)
  })
}
```

The food is a circle: `arc(centreX, centreY, radius, startAngle, endAngle)` between `beginPath` and `fill`. The `+ 1` and `- 2` leave a thin gap between the cells, so
the snake looks segmented. `ctx` is the "drawing context" of the canvas, the object that has all these commands.

### Why `useRef`

The loop is a `setInterval`, which calls our function every 150 milliseconds. A function made during one draw of the component **remembers the
state of that draw** (the closure): if the loop read `game` from `useState`, it would see the same old game forever. A **[[ref]]** is a box
(`ref.current`) that stays the same box across draws, and whatever we put in it is always the latest. So the **game lives in a ref**, and the loop reads and
writes `gameRef.current`. A ref also does not cause a new draw when it changes, which is what we want: the canvas is painted by hand, not by React.

```jsx file=src/App.jsx
import { useEffect, useRef } from 'react'
import './App.css'
import { CELL, draw } from './draw.js'
import { SIZE, newGame, step, turn } from './game.js'

const KEYS = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
}

const App = () => {
  const canvasRef = useRef(null)
  const gameRef = useRef(newGame())

  const redraw = () => draw(canvasRef.current.getContext('2d'), gameRef.current)

  useEffect(redraw, [])

  useEffect(() => {
    const id = setInterval(() => {
      gameRef.current = step(gameRef.current)
      redraw()
    }, 150)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    const onKey = (event) => {
      const dir = KEYS[event.key]
      if (!dir) return
      event.preventDefault()
      gameRef.current = turn(gameRef.current, dir)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <main className="snake">
      <h1 className="snake__title">Snake</h1>
      <div className="snake__board">
        <canvas ref={canvasRef} className="snake__canvas" width={SIZE * CELL} height={SIZE * CELL} />
      </div>
    </main>
  )
}

export default App
```

`ref={canvasRef}` fills `canvasRef.current` with the real canvas element once it is on the page. Three effects, three jobs: draw the first picture, run the
loop, listen to the keys; each one **cleans up** after itself (stops the timer, removes the listener). `event.preventDefault()` keeps the arrow keys from
scrolling the page. The canvas has a `width` and `height` in pixels (its drawing resolution), and the CSS scales it to fit the screen. `const App = () => { … }` is the component written as an arrow function; it does the same as `function App() { … }`. `useEffect(fn, [])` runs `fn` once, after the component appears on the page, and a function that `fn` returns is its cleanup.

:::check Check
A snake moves right across a dark board. The arrow keys turn it, but not straight back. A pink dot is the food: eat it and the snake grows by one. At the edge
the snake reappears on the opposite side. The beginner level is done: commit it.
:::

:::mistake Common mistake
Keeping the game in `useState` and reading it inside `setInterval`. The loop keeps using the game from the draw where the effect started, so the snake never
seems to turn or grow. State is for what **React draws**, a ref is for what a **loop reads**.
:::

## Intermediate level {level=2}

### Crashing

Now the walls are deadly, and so is the snake's own body. In `step`, instead of wrapping, check whether the new head is out of the board or on the
body, and if so return the game with `over: true`. Change those parts of `src/game.js`:

```js file=src/game.js
// …newGame gets one more field: { snake, dir: RIGHT, next: RIGHT, food: randomFood(snake), score: 0, over: false }

export const step = (game) => {
  const dir = game.next
  const head = { x: game.snake[0].x + dir.x, y: game.snake[0].y + dir.y }
  const ate = same(head, game.food)
  const body = ate ? game.snake : game.snake.slice(0, -1)
  const crashed = head.x < 0 || head.y < 0 || head.x >= SIZE || head.y >= SIZE || body.some((cell) => same(cell, head))
  if (crashed) return { ...game, over: true }
  const snake = [head, ...body]
  return { ...game, dir, snake, food: ate ? randomFood(snake) : game.food, score: ate ? game.score + 1 : game.score }
}
```

Look at `body`: when the snake does not eat, its tail is about to leave, so the head may safely move into the tail's cell; that is why the tail is
left out of the check.

### Score, status, pause

The loop must now be able to stop. What the player **sees** is [[state]] (`useState`: a value React remembers; changing it with its setter draws the page again): `status` (`'ready'`, `'playing'`, `'paused'` or `'over'`) and `score`. The game
itself stays in the ref, and the loop copies the score into state, so the page redraws the number:

```jsx file=src/App.jsx
import { useEffect, useRef, useState } from 'react'

// …in App, below canvasRef and gameRef:
const [status, setStatus] = useState('ready')
const [score, setScore] = useState(0)

// …the const redraw line stays; below it, this replaces the old useEffect(redraw, []) and the old loop effect:
useEffect(redraw, [status])

useEffect(() => {
  if (status !== 'playing') return
  const id = setInterval(() => {
    gameRef.current = step(gameRef.current)
    setScore(gameRef.current.score)
    redraw()
    if (gameRef.current.over) setStatus('over')
  }, 150)
  return () => clearInterval(id)
}, [status])

const start = () => {
  gameRef.current = newGame()
  setScore(0)
  setStatus('playing')
}
const togglePause = () => setStatus(status === 'playing' ? 'paused' : 'playing')

// …this replaces the old keyboard effect:
useEffect(() => {
  const onKey = (event) => {
    if (event.key === ' ' && (status === 'playing' || status === 'paused')) {
      event.preventDefault()
      togglePause()
      return
    }
    const dir = KEYS[event.key]
    if (!dir) return
    event.preventDefault()
    gameRef.current = turn(gameRef.current, dir)
  }
  window.addEventListener('keydown', onKey)
  return () => window.removeEventListener('keydown', onKey)
}, [status])
```

The loop effect now depends on `status`: when it becomes `'paused'` or `'over'`, the cleanup stops the timer, and nothing new starts. The game in the
ref survives the pause untouched, which is exactly why it lives there. Now add the stats and the buttons to the JSX:

```jsx file=src/App.jsx
<div className="snake__board">
  <div className="snake__stats">
    <span>Score: {score}</span>
  </div>
  <canvas ref={canvasRef} className="snake__canvas" width={SIZE * CELL} height={SIZE * CELL} />
  {status === 'over' && <p className="snake__over">Game over!</p>}
  <div className="snake__actions">
    {(status === 'ready' || status === 'over') && (
      <button type="button" className="snake__button" onClick={start}>
        {status === 'over' ? 'Play again' : 'Start'}
      </button>
    )}
    {(status === 'playing' || status === 'paused') && (
      <button type="button" className="snake__button snake__button--ghost" onClick={togglePause}>
        {status === 'paused' ? 'Resume' : 'Pause'}
      </button>
    )}
  </div>
</div>
```

This is the whole `snake__board` div, replacing the old one: the stats sit above the canvas, the buttons below it. In the key handler the space check comes before `KEYS` (space is not in `KEYS`, so after it we would never get there), and the dependency list is `[status]` because it reads `status`.

### A faster pace

The more you eat, the faster the snake goes: the delay shrinks with the score, but never below 60 ms. The delay joins the loop effect's dependencies, so
the interval restarts with the new speed:

```jsx file=src/App.jsx
// …below the score state (it has to be above the loop effect):
const delay = Math.max(60, 150 - score * 5)

// …in the loop effect: the number 150 becomes delay, and the dependency list [status, delay]
```

:::check Check
Press "Start". Hitting a wall or your own body ends the game with "Game over!". Eating raises the score and the snake speeds up. Space or the button pauses (the snake
stands still, the keys do not move it), and "Resume" continues from the same spot. "Play again" starts a fresh game. The intermediate level is done: commit it.
:::

## Advanced level {level=3}

### The best score

The best score is kept with `useLocalStorage`, ready in `src/useLocalStorage.js`: it works like `useState`, but also saves the value in the browser, so it survives a refresh. A detail worth noticing: the loop runs inside an interval, so a plain `setBest(Math.max(best, score))` would use a stale
`best`. The **updater form** of the setter fixes it: it gets the latest value, and the score comes from the ref:

```jsx file=src/App.jsx
import { useLocalStorage } from './useLocalStorage.js'

// …inside App:
const [best, setBest] = useLocalStorage('snake-best', 0)

// …in the loop, where the game is over:
if (gameRef.current.over) {
  setBest((old) => Math.max(old, gameRef.current.score))
  setStatus('over')
}

// …in the stats:
<span>Best: {best}</span>
```

### Levels with walls

A level is a list of wall cells. Every 6 points the next level starts, with more walls. Create `src/levels.js`:

```js file=src/levels.js
const bar = (y, from, to) => Array.from({ length: to - from + 1 }, (_, i) => ({ x: from + i, y }))

// The walls of each level. The score decides the level.
export const LEVELS = [[], bar(4, 3, 12), [...bar(4, 3, 12), ...bar(11, 3, 12)]]
export const levelOf = (score) => Math.min(LEVELS.length - 1, Math.floor(score / 6))
```

The walls matter in three places: the snake crashes into them, the food must not appear on them, and they must be drawn. In `game.js`, `step` and
`randomFood` take the walls:

```js file=src/game.js
// …at the top of the file:
import { LEVELS, levelOf } from './levels.js'

// …this replaces the whole step function:
export const step = (game, walls = []) => {
  const dir = game.next
  const head = { x: game.snake[0].x + dir.x, y: game.snake[0].y + dir.y }
  const ate = same(head, game.food)
  const body = ate ? game.snake : game.snake.slice(0, -1)
  const crashed =
    head.x < 0 || head.y < 0 || head.x >= SIZE || head.y >= SIZE || body.some((cell) => same(cell, head)) || walls.some((cell) => same(cell, head))
  if (crashed) return { ...game, over: true }
  const snake = [head, ...body]
  const score = ate ? game.score + 1 : game.score
  // the new food must avoid the walls of the next level too
  const food = ate ? randomFood([...snake, ...LEVELS[levelOf(score)]]) : game.food
  return { ...game, dir, snake, food, score }
}
```

In `draw.js`, add the parameter `walls` to `draw(ctx, game, walls)` and paint them before the food:

```js file=src/draw.js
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
```

`App` passes the walls of the current level to both `step` and `draw`, and shows the level number. `step` already picks the food's place using `LEVELS`, so it stays off the walls even at the moment the level changes.

```jsx file=src/App.jsx
import { LEVELS, levelOf } from './levels.js'

// …this replaces the old const redraw line:
const redraw = () => {
  const game = gameRef.current
  draw(canvasRef.current.getContext('2d'), game, LEVELS[levelOf(game.score)])
}

// …in the loop, this replaces the line that calls step:
gameRef.current = step(gameRef.current, LEVELS[levelOf(gameRef.current.score)])

// …in the stats:
<span>Level: {levelOf(score) + 1}</span>
```

:::check Check
Reach 6 points: a wall bar appears across the board, and the snake crashes into it if it is careless. At 12 a second bar appears. The food never lands on a wall.
:::

### Swipe controls

On a phone there is no keyboard. **Pointer events** work for a mouse, a finger and a pen alike: on `pointerdown` remember where the finger touched, on
`pointerup` compare. A long enough move (20 pixels) in the mostly horizontal or vertical direction is a swipe. The CSS (`touch-action: none` on the canvas) already tells the
browser not to scroll when a finger moves over it:

```jsx file=src/App.jsx
const swipeRef = useRef(null)

const onPointerDown = (event) => {
  swipeRef.current = { x: event.clientX, y: event.clientY }
}

const onPointerUp = (event) => {
  if (!swipeRef.current) return
  const dx = event.clientX - swipeRef.current.x
  const dy = event.clientY - swipeRef.current.y
  swipeRef.current = null
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return
  const dir = Math.abs(dx) > Math.abs(dy) ? { x: Math.sign(dx), y: 0 } : { x: 0, y: Math.sign(dy) }
  gameRef.current = turn(gameRef.current, dir)
}

// …on the canvas element:
// onPointerDown={onPointerDown} onPointerUp={onPointerUp}
```

`Math.sign` gives -1, 0 or 1, exactly the direction numbers the game uses. A ref is the right place for the start point of the swipe too: nothing needs to be drawn for it.

:::check Check
In the browser's device mode (++F12++, then the phone icon) swipe on the board with the mouse: the snake turns. Your best score survives a refresh. The lesson is done: commit it.
:::

:::try Try it
Add a bonus food that appears now and then and disappears after 5 seconds, worth three points (a second food object in the game with a timer: count steps, not seconds).
Or give the snake a head with eyes that look in the direction `dir`.
:::

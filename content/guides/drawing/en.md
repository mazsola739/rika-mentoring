# What we build

A drawing app: a white sheet you draw on with the mouse, a finger or a pen, with colours, a brush size, an eraser, **undo**, shapes and a button that saves your picture as an image. It
is the lesson where the **Canvas API** and **pointer events** meet: the mouse, the touch screen and the stylus all report through the same events, so one piece of code serves all three. The
undo works by keeping **snapshots** of the picture in a stack.

:::levels
- Draw with the pointer and pick a colour. | about 1.5 hours
- Brush size, an eraser, undo and saving the picture as a PNG file. | about 2 hours
- Redo, lines, rectangles and ellipses with a live preview, and pen pressure. | about 1.5 hours
:::

**Helpful to know (recommended, not required):** components, state, `useRef`, `useEffect`, the canvas. Each is explained briefly where it appears.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 35-drawing/start https://github.com/mazsola739/rika-mentoring.git drawing
cd drawing
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `drawing` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows the title "Drawing App". `src/App.css` is ready (class names `paint`, `paint__canvas`, `paint__swatch`, `paint__tool`, …). Nothing else is needed: no pictures, no libraries.
:::

### A canvas to draw on

A `<canvas>` is a blank rectangle that is painted with commands through its 2D **context**, and we reach the element with a [[ref]] (`useRef`: a box whose `.current` stays the same across draws). A canvas has a resolution (`width` and `height` in its own pixels) and a
size on the page (the CSS makes it fill the width): if the two differ, positions need converting, which we will do in a moment. A new canvas is **transparent**, so we paint it white first, which also makes
the saved picture white instead of see-through:

```jsx file=src/App.jsx
import { useEffect, useRef } from 'react'
import './App.css'

const WIDTH = 600
const HEIGHT = 400

const App = () => {
  const canvasRef = useRef(null)

  useEffect(() => {
    const ctx = canvasRef.current.getContext('2d')
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, WIDTH, HEIGHT)
  }, [])

  return (
    <main className="paint">
      <h1 className="paint__title">Drawing App</h1>
      <canvas ref={canvasRef} className="paint__canvas" width={WIDTH} height={HEIGHT} />
    </main>
  )
}

export default App
```

`const App = () => { … }` is the component written as an arrow function (the same as `function App() { … }`), and `useEffect(…, [])` runs once, after the canvas is on the page.

### Pointer events

The **pointer events** (`onPointerDown`, `onPointerMove`, `onPointerUp`) are the one family of events for mouse, touch and pen. A stroke is: press down, move while pressed, lift. While a stroke
is going on we remember where the last point was, in a ref (the page does not need to redraw because of it). Each small move draws a short line from the last point to the new one, and many short lines look like a curve:

```jsx file=src/App.jsx
const stroke = useRef(null) // the stroke being drawn: its last point, or null when no pointer is down

// From the pointer position on the page to a position on the canvas (the canvas is scaled by CSS).
const point = (event) => {
  const rect = canvasRef.current.getBoundingClientRect()
  return { x: ((event.clientX - rect.left) * WIDTH) / rect.width, y: ((event.clientY - rect.top) * HEIGHT) / rect.height }
}

const onPointerDown = (event) => {
  event.currentTarget.setPointerCapture(event.pointerId)
  const here = point(event)
  stroke.current = { last: here }
  const ctx = canvasRef.current.getContext('2d')
  ctx.lineCap = 'round'
  ctx.strokeStyle = '#1c2333'
  ctx.lineWidth = 6
  ctx.beginPath()
  ctx.moveTo(here.x, here.y)
  ctx.lineTo(here.x + 0.01, here.y) // a click without moving leaves a dot
  ctx.stroke()
}

const onPointerMove = (event) => {
  if (!stroke.current) return
  const here = point(event)
  const ctx = canvasRef.current.getContext('2d')
  ctx.beginPath()
  ctx.moveTo(stroke.current.last.x, stroke.current.last.y)
  ctx.lineTo(here.x, here.y)
  ctx.stroke()
  stroke.current.last = here
}

const onPointerUp = () => {
  stroke.current = null
}

// …on the canvas element:
// onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}
```

`getBoundingClientRect()` tells where the canvas is on the page and how big it is *on the screen*; the proportion `WIDTH / rect.width` converts a screen position into the canvas's own
pixels. `setPointerCapture` makes the canvas keep getting the moves even when the finger leaves it, so a stroke does not break at the edge. `onPointerCancel` ends the stroke if the browser takes the touch away
(for example for scrolling). The CSS (`touch-action: none`) already tells the browser not to scroll when a finger moves over the canvas. A line is drawn with `beginPath`, `moveTo`, `lineTo` and `stroke`:
a path is described first, then painted.

:::check Check
Draw on the white sheet with the mouse: a smooth line follows. Click once without moving: a dot. On a touch screen (or the browser's device mode, ++F12++) a finger draws too, and the page does not scroll.
:::

### Choosing a colour

The colour is [[state]] (`useState`: a value React remembers; setting it draws again), a row of round buttons chooses it, and the drawing reads it. Add a list of colours and the swatches:

```jsx file=src/App.jsx
import { useState } from 'react'

const COLORS = ['#1c2333', '#f70677', '#fd7701', '#feb800', '#017b6b', '#0197d8', '#9a03b7']

// …inside App:
const [color, setColor] = useState(COLORS[0])

// …in onPointerDown: ctx.strokeStyle = color

// …in the JSX, above the canvas:
<div className="paint__swatches" role="group" aria-label="Colour">
  {COLORS.map((value) => (
    <button
      key={value}
      type="button"
      className={color === value ? 'paint__swatch is-active' : 'paint__swatch'}
      style={{ background: value }}
      aria-label={value}
      aria-pressed={color === value}
      onClick={() => setColor(value)}
    />
  ))}
</div>
```

Set the colour in `onPointerMove` as well (`ctx.strokeStyle = color`): the context forgets nothing on its own, but a function that draws should say what it draws with. The beginner level is done: commit it.

:::mistake Common mistake
Using `event.offsetX` for the position and drawing at a different size than the canvas shows. The line then appears away from the pointer. Always convert from the screen position to the canvas pixels, as
`point` does.
:::

## Intermediate level {level=2}

### One place for the pen

The brush, the eraser and (later) the shapes all set the same things on the context. Make one function for it, and use it in both handlers instead of the lines you have now. The eraser is simply a brush
that paints **white**, twice as thick:

```jsx file=src/App.jsx
const [size, setSize] = useState(6)
const [tool, setTool] = useState('brush')

const context = () => canvasRef.current.getContext('2d', { willReadFrequently: true })

// The context, set up for the current tool.
const pen = () => {
  const ctx = context()
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.strokeStyle = tool === 'eraser' ? '#fff' : color
  ctx.lineWidth = tool === 'eraser' ? size * 2 : size
  return ctx
}
```

`willReadFrequently: true` is a hint for the undo that comes next, which reads pixels often. In the handlers write `const ctx = pen()` instead of the lines that set `lineCap`, `strokeStyle` and `lineWidth`. The controls,
a slider and two tool buttons:

```jsx file=src/App.jsx
<div className="paint__toolbar">
  <label className="paint__size">
    Size
    <input type="range" min="1" max="40" value={size} onChange={(event) => setSize(Number(event.target.value))} />
  </label>
  {['brush', 'eraser'].map((name) => (
    <button key={name} type="button" className={tool === name ? 'paint__tool is-active' : 'paint__tool'} aria-pressed={tool === name} onClick={() => setTool(name)}>
      {name === 'brush' ? 'Brush' : 'Eraser'}
    </button>
  ))}
</div>
```

### Undo: a stack of snapshots

The simplest honest undo: **before** each stroke, take a copy of all the pixels (`getImageData`), and put it on a **stack**. Undo takes the newest copy off the stack and paints it back (`putImageData`). A stack is an array
you only add to and remove from the end: `push` and `pop`. The stack is a ref, because the pictures are not something to draw on the page; a small piece of state only tells the Undo button whether it should be enabled:

```jsx file=src/App.jsx
const undoStack = useRef([]) // earlier pictures (ImageData), newest last
const [undoCount, setUndoCount] = useState(0) // only so that the button knows when to be disabled

// …at the start of onPointerDown:
const snapshot = context().getImageData(0, 0, WIDTH, HEIGHT)
undoStack.current = [...undoStack.current.slice(-29), snapshot] // keep the last 30 pictures
setUndoCount(undoStack.current.length)

const undo = () => {
  const previous = undoStack.current.pop()
  if (!previous) return
  context().putImageData(previous, 0, 0)
  setUndoCount(undoStack.current.length)
}

// …in the JSX:
<button type="button" className="paint__tool" disabled={undoCount === 0} onClick={undo}>
  Undo
</button>
```

`slice(-29)` keeps at most 29 old pictures, plus the new one is 30: a picture is 600 × 400 × 4 bytes (about 1 MB), so the stack must not grow without end. A "clear" button is an undoable action too: it pushes a
snapshot, then paints the background white again:

```jsx file=src/App.jsx
const clear = () => {
  undoStack.current.push(context().getImageData(0, 0, WIDTH, HEIGHT))
  setUndoCount(undoStack.current.length)
  const ctx = context()
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, WIDTH, HEIGHT)
}
// …in the JSX, next to Undo:
<button type="button" className="paint__tool" onClick={clear}>
  Clear
</button>
```

### Saving the picture

`toDataURL('image/png')` turns the canvas into a long text that is the PNG file. A link with a `download` name, clicked from code, makes the browser save it:

```jsx file=src/App.jsx
const save = () => {
  const link = document.createElement('a')
  link.href = canvasRef.current.toDataURL('image/png')
  link.download = 'drawing.png'
  link.click()
}

// …in the JSX:
<button type="button" className="paint__button" onClick={save}>
  Save as image
</button>
```

:::check Check
Draw something, change the colour and the size, erase a bit. Undo steps back through the strokes, one at a time, and the button is disabled when there is nothing left. "Clear" empties the sheet, and Undo brings it
back. "Save as image" downloads `drawing.png` with a white background. The intermediate level is done: commit it.
:::

## Advanced level {level=3}

### Redo

When you undo, the picture you left must not be lost: it goes onto a second stack, the **redo** stack. Redo is the mirror of undo. Any new stroke empties the redo stack (the future you undid is gone once you
draw something else), and each action keeps both counts for the buttons:

```jsx file=src/App.jsx
const redoStack = useRef([])
const [steps, setSteps] = useState({ undo: 0, redo: 0 })
const countSteps = () => setSteps({ undo: undoStack.current.length, redo: redoStack.current.length })

const undo = () => {
  const previous = undoStack.current.pop()
  if (!previous) return
  redoStack.current.push(context().getImageData(0, 0, WIDTH, HEIGHT)) // the current picture goes to the redo stack
  context().putImageData(previous, 0, 0)
  countSteps()
}

const redo = () => {
  const next = redoStack.current.pop()
  if (!next) return
  undoStack.current.push(context().getImageData(0, 0, WIDTH, HEIGHT))
  context().putImageData(next, 0, 0)
  countSteps()
}

// …in onPointerDown, where the snapshot is taken, and in clear as well: redoStack.current = []
```

Replace `undoCount` with `steps` (`disabled={steps.undo === 0}`, and a second button for redo with `steps.redo === 0`), and call `countSteps()` where `setUndoCount` was.

### Lines, rectangles and ellipses

A shape is drawn **while you drag**, so you see it grow, and the final one stays. The trick: on press, keep the snapshot (`stroke.current = { start, last, snapshot }`); on every move, **paint the snapshot back first**, then draw the
shape from the start point to the current one. The shape before it disappears, because the picture was reset. Extend the handlers:

```jsx file=src/App.jsx
// …in onPointerDown, instead of stroke.current = { last: here }:
const start = point(event)
stroke.current = { start, last: start, snapshot }
// and draw the first dot only when tool is 'brush' or 'eraser'

const onPointerMove = (event) => {
  if (!stroke.current) return
  const { start, last, snapshot } = stroke.current
  const here = point(event)
  const ctx = pen()
  if (tool === 'brush' || tool === 'eraser') {
    ctx.beginPath()
    ctx.moveTo(last.x, last.y)
    ctx.lineTo(here.x, here.y)
    ctx.stroke()
    stroke.current.last = here
    return
  }
  ctx.putImageData(snapshot, 0, 0)
  ctx.beginPath()
  if (tool === 'line') {
    ctx.moveTo(start.x, start.y)
    ctx.lineTo(here.x, here.y)
  } else if (tool === 'rect') {
    ctx.rect(start.x, start.y, here.x - start.x, here.y - start.y)
  } else {
    ctx.ellipse((start.x + here.x) / 2, (start.y + here.y) / 2, Math.abs(here.x - start.x) / 2, Math.abs(here.y - start.y) / 2, 0, 0, Math.PI * 2)
  }
  ctx.stroke()
}
```

The tool buttons now get five tools, each with its own label:

```jsx file=src/App.jsx
// …above App:
const TOOLS = { brush: 'Brush', eraser: 'Eraser', line: 'Line', rect: 'Rectangle', ellipse: 'Ellipse' }

// …in the JSX, instead of the loop that makes the two tool buttons:
{Object.entries(TOOLS).map(([name, label]) => (
  <button key={name} type="button" className={tool === name ? 'paint__tool is-active' : 'paint__tool'} aria-pressed={tool === name} onClick={() => setTool(name)}>
    {label}
  </button>
))}
```

An ellipse is drawn from its centre (the middle of the two points) and its two radii (half the width and half the height, never
negative: `Math.abs`). `rect` takes a corner and a size, which may be negative when you drag up and to the left, and that works.

### Pen pressure

A stylus, and some touch screens, report how hard you press: `event.pressure`, from 0 to 1. A mouse reports 0.5 while a button is down. One line in `pen` turns it into line width, thicker with more pressure, and the mouse
gets exactly the chosen size:

```jsx file=src/App.jsx
const pen = (event) => {
  const ctx = context()
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.strokeStyle = tool === 'eraser' ? '#fff' : color
  ctx.lineWidth = tool === 'eraser' ? size * 2 : size * (0.4 + event.pressure * 1.2) // 0.5 → exactly `size`
  return ctx
}

// …and call it with the event: const ctx = pen(event)
```

:::check Check
Draw three strokes, then Undo twice and Redo once: the picture moves back and forth through your work, and Redo is disabled after a new stroke. Choose "Rectangle" and drag: it grows with the pointer and stays when you let go;
the same for the line and the ellipse, and Undo removes a whole shape at once. With a pen on a tablet (if you have one) the line is thicker where you press harder. The lesson is done: commit it.
:::

:::try Try it
Add a "Fill background" colour picker (paint the whole sheet; make it undoable). Or add layers: a second canvas stacked on top with CSS (`position: absolute`), each with its own undo stack, and a switch for which one you draw on.
:::

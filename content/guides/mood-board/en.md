# What we build

An inspiration board, like a pinboard on a wall. You pin notes, colors and your own pictures on a big sheet, **drag them anywhere**, pull a corner to **resize** them, click one to bring it to the front, and keep several boards (a cabin, a logo idea, a trip). Pin a picture and the board reads its **main colors** for you, so you can pin them as swatches. At the end you save the whole board as one PNG. Everything stays in your browser.

:::levels
- A board with notes, colors and uploaded pictures, pinned in a cascade. | about 2 hours
- Free dragging and resizing with pointer events, bring to front, several boards. | about 2.5 hours
- A shelf of ready-made pictures, a palette read from a picture, export as an image. | about 2 hours
:::

**Helpful to know (recommended, not required):** state, refs, `useEffect`, the canvas, `localStorage`, reading files, fetching data. Each is explained briefly where it appears.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 40-mood-board/start https://github.com/mazsola739/rika-mentoring.git mood-board
cd mood-board
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `mood-board` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows the title "Mood Board". `src/App.css` is ready (class names `mood`, `mood__board`, `mood__item`, `mood__text`, …). Also in `src/`: `seed.js` (the starting board and two helpers), `photo.js` (`readPhoto`, which shrinks a chosen picture to at most 360 px), `useLocalStorage.js` and `fakeApi.js` (the fake server, for the last level).
:::

### The board is data

Open `src/seed.js`. The board is a sheet of a fixed size, `900 x 560` pixels, and **everything on it is one list of items**: `{ id, type, x, y, w, h, z, … }` where `x` and `y` are the position of the top left corner, `w` and `h` the size, `z` the stacking order (a bigger `z` lies on top), and the rest depends on the `type`: a `note` has a `text`, an `image` a `src`, a `color` a `color`. The position is **data**, not something the layout decides, and that is the whole trick of a free-form board. Many boards fit in one object: `{ current, boards: { id: { name, items } } }`.

### Pinning things

In `App`, the whole thing lives in the saving hook: `useLocalStorage` works like `useState` (a value React remembers; setting it draws again), and it also keeps the value in the browser’s `localStorage`. One helper, `setItems`, changes the items of the current board; everything else is built on it:

`pin` makes a new item at the next place of a cascade (`startSpot`, so a pile of new items does not hide each other), the top of the stack (`nextZ`), plus the fields of its type. `readPhoto` reads the chosen file and shrinks it to a small JPEG text, so a few pictures fit in `localStorage`. `event.target.value = ''` lets you choose the same file twice in a row. The "Upload image" button clicks a hidden `<input type="file">` through its [[ref]] (`useRef`: a box whose `.current` here holds the input element). Below it, the JSX has the buttons and the board. This is the whole `src/App.jsx`:

```jsx file=src/App.jsx
import { useRef } from 'react'
import './App.css'
import { readPhoto } from './photo.js'
import { BOARD_H, BOARD_W, nextZ, SEED, startSpot } from './seed.js'
import Item from './components/Item.jsx'
import { useLocalStorage } from './useLocalStorage.js'

const App = () => {
  const [data, setData] = useLocalStorage('mood-boards', SEED)
  const fileRef = useRef(null)
  const board = data.boards[data.current]

  // Every change goes through here: take the items of the current board, return the new items.
  const setItems = (change) => setData({ ...data, boards: { ...data.boards, [data.current]: { ...board, items: change(board.items) } } })

  const pin = (fields, size) => setItems((items) => [...items, { id: `i${Date.now()}`, ...startSpot(items.length), ...size, z: nextZ(items), ...fields }])
  const change = (id, changes) => setItems((items) => items.map((item) => (item.id === id ? { ...item, ...changes } : item)))
  const remove = (id) => setItems((items) => items.filter((item) => item.id !== id))

  const onFile = async (event) => {
    const file = event.target.files[0]
    event.target.value = ''
    if (file) pin({ type: 'image', src: await readPhoto(file) }, { w: 200, h: 200 })
  }

  return (
    <main className="mood">
      <h1 className="mood__title">Mood Board</h1>
      <div className="mood__row">
        <button type="button" className="mood__button" onClick={() => pin({ type: 'note', text: '' }, { w: 200, h: 130 })}>
          Note
        </button>
        <button type="button" className="mood__button" onClick={() => pin({ type: 'color', color: '#01c5ac' }, { w: 110, h: 110 })}>
          Color
        </button>
        <button type="button" className="mood__button" onClick={() => fileRef.current.click()}>
          Upload image
        </button>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />
      </div>
      <div className="mood__scroll">
        <div className="mood__board" style={{ width: BOARD_W, height: BOARD_H }}>
          {board.items.length === 0 && <p className="mood__empty">The board is empty. Pin a note, a color or a picture.</p>}
          {board.items.map((item) => (
            <Item key={item.id} item={item} onChange={change} onRemove={remove} />
          ))}
        </div>
      </div>
    </main>
  )
}

export default App
```

The board is `position: relative` in the CSS, and each item `position: absolute`, so `left` and `top` are measured from the board's corner: exactly our `x` and `y`. Now `src/components/Item.jsx`, for now without any dragging:

```jsx file=src/components/Item.jsx
const Item = ({ item, onChange, onRemove }) => (
  <div
    className={`mood__item mood__item--${item.type}`}
    style={{ left: item.x, top: item.y, width: item.w, height: item.h, zIndex: item.z, background: item.type === 'color' ? item.color : undefined }}
  >
    {item.type === 'image' && <img className="mood__img" src={item.src} alt="" />}
    {item.type === 'note' && <textarea className="mood__text" value={item.text} aria-label="Note text" placeholder="A new thought…" onChange={(event) => onChange(item.id, { text: event.target.value })} />}
    {item.type === 'color' && (
      <label className="mood__swatch">
        <input type="color" value={item.color} aria-label="Color" onChange={(event) => onChange(item.id, { color: event.target.value })} />
        <span>{item.color}</span>
      </label>
    )}
    <button type="button" className="mood__remove" aria-label="Delete" onClick={() => onRemove(item.id)}>
      ×
    </button>
  </div>
)

export default Item
```

One component for three kinds of item: an `item.type === '…' && …` line for each. `<input type="color">` is the browser's own color picker. `const Item = ({ … }) => …` is a component written as an arrow function, and what is in the braces are its [[props]], passed in by the parent.

:::check Check
The seed board shows three color squares and two notes on a dotted sheet. "Note" pins a new yellow note: type in it. "Color" pins a swatch: pick another color. "Upload image" pins your picture. The cross (when you hover an item) deletes. Reload: everything is still there. The beginner level is done: commit.
:::

:::mistake Common mistake
Storing the original photo. A phone picture is several megabytes as text, and `localStorage` holds only about five in total. That is why `readPhoto` shrinks it first, and why the guide never saves the file as it came.
:::

## Intermediate level {level=2}

### Dragging with pointer events

No library this time: free dragging is a small amount of code with **pointer events**, which work the same for the mouse, a finger and a pen. The recipe has three events on the item:

- `onPointerDown`: remember where the pointer was and where the item was, and ask the browser to **capture** the pointer, so the item keeps getting events even when the pointer leaves it.
- `onPointerMove`: the new position is the old position plus how far the pointer moved.
- `onPointerUp`: let go, and tell the board the final place.

Notice the last one: we do **not** tell the board on every move. The new place lives in the item's own `live` state while you drag (a few dozen updates per second would otherwise save every picture of the board again and again), and the board hears about it once, when you let go. Rewrite `Item`:

```jsx file=src/components/Item.jsx
import { useRef, useState } from 'react'
import { BOARD_H, BOARD_W } from '../seed.js'

const MIN = 70
const clamp = (value, low, high) => Math.min(Math.max(value, low), high)

// One thing on the board. While you drag, the new place lives only here (`live`); the board hears about it when you let go.
const Item = ({ item, onChange, onRemove }) => {
  const [live, setLive] = useState(null)
  const start = useRef(null)
  const now = live ?? item

  const down = (event) => {
    if (event.target.closest('[data-nodrag]')) return
    event.currentTarget.setPointerCapture(event.pointerId)
    start.current = { mode: event.target.dataset.handle ? 'resize' : 'move', px: event.clientX, py: event.clientY, ...item }
  }

  const move = (event) => {
    const s = start.current
    if (!s) return
    const dx = event.clientX - s.px
    const dy = event.clientY - s.py
    if (s.mode === 'move') {
      setLive({ ...item, x: clamp(s.x + dx, 0, BOARD_W - item.w), y: clamp(s.y + dy, 0, BOARD_H - item.h) })
    } else {
      setLive({ ...item, w: clamp(s.w + dx, MIN, BOARD_W - item.x), h: clamp(s.h + dy, MIN, BOARD_H - item.y) })
    }
  }

  const up = () => {
    if (live) onChange(item.id, { x: live.x, y: live.y, w: live.w, h: live.h })
    setLive(null)
    start.current = null
  }

  return (
    <div
      className={`mood__item mood__item--${item.type}${live ? ' is-moving' : ''}`}
      style={{ left: now.x, top: now.y, width: now.w, height: now.h, zIndex: item.z, background: item.type === 'color' ? item.color : undefined }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    >
      {item.type === 'image' && <img className="mood__img" src={item.src} alt="" />}
      {item.type === 'note' && <textarea data-nodrag className="mood__text" value={item.text} aria-label="Note text" placeholder="A new thought…" onChange={(event) => onChange(item.id, { text: event.target.value })} />}
      {item.type === 'color' && (
        <label data-nodrag className="mood__swatch">
          <input type="color" value={item.color} aria-label="Color" onChange={(event) => onChange(item.id, { color: event.target.value })} />
          <span>{item.color}</span>
        </label>
      )}
      <button type="button" data-nodrag className="mood__remove" aria-label="Delete" onClick={() => onRemove(item.id)}>
        ×
      </button>
      <span className="mood__grip" data-handle="resize" />
    </div>
  )
}

export default Item
```

The `return` puts the changes on the root `div`: `onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}`, the position from `now` instead of `item` (`left: now.x, top: now.y, width: now.w, height: now.h`), the class `is-moving` while `live` is set, and a little corner grip as the last child: `<span className="mood__grip" data-handle="resize" />`. Mark the parts that must **not** start a drag with `data-nodrag`: the textarea, the color label and the delete button. Their clicks and typing then work as normal (`event.target.closest('[data-nodrag]')` looks at the clicked element and its parents).

Dragging and resizing are the same code: the start copy remembers the size and the place; `move` changes `x, y` or `w, h`. `clamp` keeps the item on the sheet (and `MIN` stops it from shrinking to nothing). The CSS has `touch-action: none` on items, so a finger drags instead of scrolling.

### Bring to front, selection

The item you touch should come to the top. That is only the `z` field: set it to one more than the biggest. Selecting an item (the green outline) is a single id in state:

```jsx file=src/App.jsx
import { useState } from 'react'

// …in App:
const [selected, setSelected] = useState(null)
const front = (id) => setItems((items) => items.map((item) => (item.id === id && item.z < nextZ(items) - 1 ? { ...item, z: nextZ(items) } : item)))

// …on the board div, a click on the empty sheet clears the selection:
onPointerDown={(event) => event.target === event.currentTarget && setSelected(null)}

// …and the items:
<Item key={item.id} item={item} selected={item.id === selected} onChange={change} onFront={front} onSelect={setSelected} onRemove={remove} />
```

In `Item`, take the props `selected`, `onFront`, `onSelect`, call `onFront(item.id)` and `onSelect(item.id)` at the end of `down`, and add `${selected ? ' is-selected' : ''}` to the class. The condition `item.z < nextZ(items) - 1` skips an item that is already on top, so a click on it does not rewrite the data for nothing.

### Several boards

Two more pieces: a switch and a new board. The data shape was ready from the start. Keep `src/components/Tabs.jsx` simple: a button per board and a small form:

```jsx file=src/components/Tabs.jsx
import { useState } from 'react'

const Tabs = ({ data, onSwitch, onAdd }) => {
  const [name, setName] = useState('')

  const submit = (event) => {
    event.preventDefault()
    if (!name.trim()) return
    onAdd(name.trim())
    setName('')
  }

  return (
    <nav className="mood__tabs" aria-label="Boards">
      {Object.entries(data.boards).map(([id, board]) => (
        <button key={id} type="button" className={id === data.current ? 'mood__tab is-current' : 'mood__tab'} aria-pressed={id === data.current} onClick={() => onSwitch(id)}>
          {board.name}
        </button>
      ))}
      <form className="mood__form" onSubmit={submit}>
        <input className="mood__input" value={name} onChange={(event) => setName(event.target.value)} placeholder="New board name" aria-label="New board name" />
        <button type="submit" className="mood__button mood__button--ghost">
          New board
        </button>
      </form>
    </nav>
  )
}

export default Tabs
```

```jsx file=src/App.jsx
const addBoard = (name) => {
  const id = `b${Date.now()}`
  setData({ current: id, boards: { ...data.boards, [id]: { name, items: [] } } })
  setSelected(null)
}

// …at the top of the file: import Tabs from './components/Tabs.jsx'
// …in the JSX, under the title:
<Tabs data={data} onSwitch={(id) => { setData({ ...data, current: id }); setSelected(null) }} onAdd={addBoard} />
```

:::check Check
Grab a note anywhere (not on the text) and drag it: it follows the pointer and stays inside the sheet. Pull the dark corner: it resizes, down to a minimum. Click a hidden item: it jumps to the front, with a green outline. Typing in a note still works. Add a board "Trip": it is empty; switch back: the first board is as you left it. Reload: positions and sizes are saved. The intermediate level is done: commit.
:::

:::mistake Common mistake
Forgetting `setPointerCapture`. Without it, a quick drag runs ahead of the item, the pointer leaves it, the item stops getting `pointermove` and gets stuck. Also, do not save on every `pointermove`: keep the live place local and commit once on `pointerup`.
:::

## Advanced level {level=3}

### A shelf of ready-made pictures

You do not always have a picture ready, so offer a shelf. In the real world this is where an image search API would sit (Unsplash and the like): a search box, a request, a list. Those need a key and a network, so here the **fake server** plays that part, with `/api/memes` as the "search results". The shape of the code is the same as it would be for a real API. `src/components/Pictures.jsx`:

```jsx file=src/components/Pictures.jsx
import { useEffect, useState } from 'react'
import { fakeFetch } from '../fakeApi.js'

// A little shelf of ready-made pictures from the fake server, to pin on the board.
const Pictures = ({ onPin }) => {
  const [state, setState] = useState({ status: 'loading', items: [] })

  useEffect(() => {
    let cancelled = false
    fakeFetch('/api/memes')
      .then((response) => response.json())
      .then((data) => !cancelled && setState({ status: 'ready', items: data.results }))
      .catch(() => !cancelled && setState({ status: 'error', items: [] }))
    return () => {
      cancelled = true
    }
  }, [])

  if (state.status === 'loading') return <p className="mood__meta">Loading pictures…</p>
  if (state.status === 'error') return <p className="mood__meta">The pictures could not be loaded.</p>

  return (
    <ul className="mood__shelf" aria-label="Pictures from the API">
      {state.items.map((picture) => (
        <li key={picture.id}>
          <button type="button" className="mood__pic" aria-label={`Pin to the board: ${picture.name}`} onClick={() => onPin(picture.url)}>
            <img src={picture.url} alt="" />
          </button>
        </li>
      ))}
    </ul>
  )
}

export default Pictures
```

Three states (loading, ready, error), and the `cancelled` guard against an answer that arrives too late: the effect runs after the component appears, and its cleanup sets `cancelled`, so a late answer is ignored. Import it in `App` (`import Pictures from './components/Pictures.jsx'`) and show it under the board (after the `mood__scroll` `div`): `<Pictures onPin={(src) => pin({ type: 'image', src }, { w: 180, h: 180 })} />`.

### A palette from a picture

How do you find the main colors of a picture? Shrink it to 40 by 40 pixels (1600 pixels is plenty), and **count**. Counting every exact color would give 1600 different "colors" (every pixel is slightly different), so first sort the colors into rough **buckets**: keep only the top 3 bits of red, green and blue, which makes 8 x 8 x 8 buckets of similar colors. Then take the buckets with the most pixels, and average the real colors inside each. `src/palette.js`:

```js file=src/palette.js
// The main colors of a picture: shrink it, count how many pixels fall into each rough color bucket, take the most common ones.
const hex = (n) => n.toString(16).padStart(2, '0')

export const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = reject
    image.src = src
  })

export const extractPalette = async (src, count = 5) => {
  const image = await loadImage(src)
  const canvas = document.createElement('canvas')
  canvas.width = 40
  canvas.height = 40
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(image, 0, 0, 40, 40)
  const { data } = ctx.getImageData(0, 0, 40, 40)

  const buckets = new Map()
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue // skip see-through pixels
    // Keep only the top 3 bits of each color: 8 x 8 x 8 buckets of similar colors.
    const key = ((data[i] >> 5) << 6) | ((data[i + 1] >> 5) << 3) | (data[i + 2] >> 5)
    const bucket = buckets.get(key) ?? { n: 0, r: 0, g: 0, b: 0 }
    bucket.n++
    bucket.r += data[i]
    bucket.g += data[i + 1]
    bucket.b += data[i + 2]
    buckets.set(key, bucket)
  }

  // The average color of each bucket, the biggest buckets first.
  return [...buckets.values()]
    .sort((a, b) => b.n - a.n)
    .slice(0, count)
    .map((b) => `#${hex(Math.round(b.r / b.n))}${hex(Math.round(b.g / b.n))}${hex(Math.round(b.b / b.n))}`)
}
```

The line with `>>` and `<<` packs three small numbers (0 to 7) into one number, a key for the `Map`: `>> 5` drops the low 5 bits (keeps the top 3), `<< 6` and `<< 3` slide them to their places, `|` joins them. You do not need to remember the bit tricks; what matters is the idea: **group, count, average**. `toString(16)` writes a number in hexadecimal, as CSS colors are written.

The palette panel runs the extraction when the selected picture changes. `src/components/Palette.jsx`:

```jsx file=src/components/Palette.jsx
import { useEffect, useState } from 'react'
import { extractPalette } from '../palette.js'

const Palette = ({ src, onAdd }) => {
  const [colors, setColors] = useState([])

  useEffect(() => {
    if (!src) return
    let cancelled = false
    extractPalette(src).then((list) => !cancelled && setColors(list))
    return () => {
      cancelled = true
    }
  }, [src])

  return (
    <section className="mood__card">
      <h2 className="mood__heading">Palette of the selected picture</h2>
      {!src ? (
        <p className="mood__meta">Click a picture on the board to read its colors.</p>
      ) : (
        <ul className="mood__colors">
          {colors.map((color) => (
            <li key={color}>
              <button type="button" className="mood__chip" style={{ background: color }} aria-label={`Add color to the board: ${color}`} onClick={() => onAdd(color)}>
                {color}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default Palette
```

In `App`, the picked picture is derived from the selection: `const picked = board.items.find((item) => item.id === selected && item.type === 'image')`, and `<Palette src={picked?.src} onAdd={(color) => pin({ type: 'color', color }, { w: 110, h: 110 })} />` goes under the shelf (import it: `import Palette from './components/Palette.jsx'`). A click on a chip pins that color as a new swatch.

### Save the board as a picture

An export is the same as drawing: make a canvas the size of the sheet, draw the items **back to front** (sorted by `z`), and turn the canvas into a PNG. Notes need their text wrapped into lines by hand, because the canvas does not wrap, and pictures must be **cropped like `object-fit: cover`** so they look as on the board. `src/exportBoard.js`:

```js file=src/exportBoard.js
import { loadImage } from './palette.js'
import { BOARD_H, BOARD_W } from './seed.js'

// Cuts a text into lines that fit a width.
const wrap = (ctx, text, width) => {
  const lines = []
  let line = ''
  for (const word of text.split(/\s+/)) {
    const test = line ? `${line} ${word}` : word
    if (line && ctx.measureText(test).width > width) {
      lines.push(line)
      line = word
    } else {
      line = test
    }
  }
  if (line) lines.push(line)
  return lines
}

// Draws the whole board on a canvas, back to front, and returns it as a PNG data URL.
export const exportBoard = async (items) => {
  const canvas = document.createElement('canvas')
  canvas.width = BOARD_W
  canvas.height = BOARD_H
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#faf6ee'
  ctx.fillRect(0, 0, BOARD_W, BOARD_H)

  for (const item of [...items].sort((a, b) => a.z - b.z)) {
    if (item.type === 'color') {
      ctx.fillStyle = item.color
      ctx.fillRect(item.x, item.y, item.w, item.h)
    } else if (item.type === 'note') {
      ctx.fillStyle = '#fff3a3'
      ctx.fillRect(item.x, item.y, item.w, item.h)
      ctx.fillStyle = '#1c2333'
      ctx.font = '16px system-ui, sans-serif'
      wrap(ctx, item.text, item.w - 20).forEach((line, i) => ctx.fillText(line, item.x + 10, item.y + 28 + i * 22, item.w - 20))
    } else {
      const image = await loadImage(item.src)
      // Like object-fit: cover: crop the middle of the picture so it fills the box without stretching.
      const scale = Math.max(item.w / image.width, item.h / image.height)
      const sw = item.w / scale
      const sh = item.h / scale
      ctx.drawImage(image, (image.width - sw) / 2, (image.height - sh) / 2, sw, sh, item.x, item.y, item.w, item.h)
    }
  }
  return canvas.toDataURL('image/png')
}
```

`[...items].sort(…)` sorts a **copy** (a plain `sort` would reorder the real list in place). `for … of` with `await` inside draws the items one by one, waiting for each picture to load. The button in `App` makes a link, points it at the PNG and clicks it:

```jsx file=src/App.jsx
import { exportBoard } from './exportBoard.js'

const download = async () => {
  const link = document.createElement('a')
  link.href = await exportBoard(board.items)
  link.download = `${board.name}.png`
  link.click()
}

// …next to the other buttons:
<button type="button" className="mood__button mood__button--ghost" onClick={download}>
  Save as picture
</button>
```

:::check Check
The shelf shows a few pictures; a click pins one. Click a picture on the board: five colors appear below it; click a color and a swatch is pinned. "Save as picture" downloads a PNG that looks like your board, notes and pictures in the right order. The lesson is done: commit.
:::

:::try Try it
Give notes a color choice (four pastel buttons that set a `tint` field), or an undo for the last move (keep the old position in a list). A real image search (Unsplash) and a link to share a board with others need accounts, keys and a server, so we leave them out here.
:::

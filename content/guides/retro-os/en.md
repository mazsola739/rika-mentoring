# What we build

A little **retro desktop** in the browser, with a teal background, icons, a taskbar, a Start menu and a clock. Double-click an icon and a window opens: you can **drag** it by its title bar, **resize** it from the corner, minimize it to the taskbar, maximize it, and close it. The window you click always comes to the front. Inside the windows run three small apps: a notepad that remembers your text, a minesweeper and a pretend music player. Reload the page and the windows are where you left them.

Nothing here is borrowed from a real system: the look is a generic retro style (grey frames, a blue title bar), the names are made up, and the icons are drawn as [[SVG]] in the code. The real lesson is **window management**: a window is just a record of numbers (position, size, stacking order), and the whole desktop is a list of such records.

:::levels
- A desktop with icons, a Start menu, a clock, and one window that opens and closes. | about 1.5 hours
- Many windows in a reducer and Context: drag, close, the clicked one on top. | about 2.5 hours
- Resize, minimize and maximize, taskbar buttons, three mini apps, saved state. | about 3 hours
:::

**Helpful to know** (recommended, not required): state and effects, `useReducer` and Context.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 49-retro-os/start https://github.com/mazsola739/rika-mentoring.git retro-desktop
cd retro-desktop
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `retro-desktop` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows "Retro desktop". Three things are ready in `src/`: `App.css` (class names `os__screen`, `os__window`, `os__taskbar`, …), `icons.jsx` (four small SVG pictures and an `ICONS` object that looks one up by name: `ICONS.notepad`) and `minesweeper.js` (the rules of the game as plain functions, used in the advanced level).
:::

### The list of apps

The code here writes functions as [[arrow function|arrow functions]]: `const Name = () => { … }` does the same as `function Name() { … }`, and a body that is a single expression is returned without `return`.

The desktop is built from a list of apps; every icon, menu item and window comes from it. Make `src/apps.jsx`:

```jsx file=src/apps.jsx
// The list of mini apps. `w` and `h` are the size of the window when it opens.
export const APPS = [
  { id: 'notepad', title: 'Notepad', w: 380, h: 300 },
  { id: 'mines', title: 'Minesweeper', w: 320, h: 400 },
  { id: 'player', title: 'Player', w: 340, h: 380 },
  { id: 'about', title: 'About', w: 320, h: 200 },
]

export const findApp = (id) => APPS.find((app) => app.id === id)
```

Adding an app later means adding one line here. That is the idea of the lesson: the rest of the code does not know any app by name.

### The clock

`useState` keeps a value and draws the component again when it changes. `useEffect` runs code after the screen is drawn.

`src/components/Clock.jsx` shows the time and updates it. An interval is a side effect, so it lives in a [[useEffect]], and the **cleanup** function stops it when the clock goes away:

```jsx file=src/components/Clock.jsx
import { useEffect, useState } from 'react'

const Clock = () => {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 10_000)
    return () => clearInterval(timer)
  }, [])

  return (
    <time className="os__clock" dateTime={now.toISOString()}>
      {now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
    </time>
  )
}

export default Clock
```

Ten seconds is often enough for a clock that shows only minutes, and it keeps the page quiet.

### The taskbar and the Start menu

A component gets its inputs from its parent as [[props]]; `onOpen` below is one, a function to call.

`src/components/Taskbar.jsx`: a Start button that opens a menu, and the clock on the right. For now clicking a menu item calls `onOpen`:

```jsx file=src/components/Taskbar.jsx
import { useEffect, useRef, useState } from 'react'
import { APPS } from '../apps.jsx'
import { ICONS } from '../icons.jsx'
import Clock from './Clock.jsx'

const Taskbar = ({ onOpen }) => {
  const [menuOpen, setMenuOpen] = useState(false)
  const bar = useRef(null)

  // While the menu is open, a click anywhere outside the bar closes it.
  useEffect(() => {
    if (!menuOpen) return
    const close = (event) => {
      if (!bar.current.contains(event.target)) setMenuOpen(false)
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [menuOpen])

  const open = (app) => {
    onOpen(app)
    setMenuOpen(false)
  }

  return (
    <div className="os__taskbar" ref={bar}>
      <button type="button" className="os__start" aria-expanded={menuOpen} aria-haspopup="menu" onClick={() => setMenuOpen(!menuOpen)}>
        Start
      </button>
      {menuOpen && (
        <ul className="os__menu" role="menu" aria-label="Start menu">
          {APPS.map((app) => {
            const Icon = ICONS[app.id]
            return (
              <li key={app.id} role="none">
                <button type="button" role="menuitem" onClick={() => open(app)}>
                  <Icon />
                  {app.title}
                </button>
              </li>
            )
          })}
        </ul>
      )}
      <div className="os__tasks" />
      <Clock />
    </div>
  )
}

export default Taskbar
```

The effect is the pattern for "close on outside click": a listener on the whole `document` (so outside the component), added only while the menu is open, and removed in the cleanup. The [[ref]] on the bar answers "was the click inside it?" with `contains`. `ICONS[app.id]` gives a component, so it is rendered as `<Icon />` (a capital letter, since it is a component, not a tag).

### The screen and one window

`src/components/Screen.jsx`: the icons, one window, the taskbar. The only state so far is which app is open (`openId`):

```jsx file=src/components/Screen.jsx
import { useState } from 'react'
import { APPS, findApp } from '../apps.jsx'
import { ICONS } from '../icons.jsx'
import Taskbar from './Taskbar.jsx'

const Screen = () => {
  const [openId, setOpenId] = useState(null)
  const app = openId && findApp(openId)

  return (
    <div className="os__screen" role="group" aria-label="The desktop">
      <div className="os__icons">
        {APPS.map((item) => {
          const Icon = ICONS[item.id]
          return (
            <button key={item.id} type="button" className="os__icon" onDoubleClick={() => setOpenId(item.id)} onKeyDown={(event) => event.key === 'Enter' && setOpenId(item.id)}>
              <Icon />
              {item.title}
            </button>
          )
        })}
      </div>
      {app && (
        <section className="os__window os__window--active" style={{ left: 40, top: 30, width: app.w, height: app.h }} aria-label={app.title}>
          <div className="os__bar">
            <span className="os__bar-title">{app.title}</span>
            <button type="button" className="os__btn" aria-label="Close" onClick={() => setOpenId(null)}>
              ×
            </button>
          </div>
          <div className="os__body">The {app.title} app will live here.</div>
        </section>
      )}
      <Taskbar onOpen={(item) => setOpenId(item.id)} />
    </div>
  )
}

export default Screen
```

The icons are real `button`s, so the keyboard works: Tab to an icon, Enter opens it. The position and size of the window go into an inline `style` because they are **numbers that change** (soon while dragging); everything that does not change is in the CSS. Render it in `App.jsx`:

```jsx file=src/App.jsx
import './App.css'
import Screen from './components/Screen.jsx'

const App = () => {
  return (
    <main className="os">
      <h1 className="os__title">Retro desktop</h1>
      <p className="os__notice">A playful, generic retro desktop: there is no operating system behind it. Double-click an icon, or use the Start menu.</p>
      <Screen />
    </main>
  )
}

export default App
```

:::check Check
A teal screen with four icons on the left and a grey taskbar at the bottom, with the time at the right. Double-click "Notepad": a window opens with a title bar; × closes it. Start opens the menu; click an item: a window; click outside the menu: it closes. Tab to an icon and press Enter. The beginner level is done: commit.
:::

## Intermediate level {level=2}

### A window is a record

One window is not enough for a desktop. What do we need to know about each open window? Where it is (`x`, `y`), how big it is (`w`, `h`), and **which one is in front** (`z`, the stacking order: the bigger, the closer). That is an [[object]]:

```js
{ id: 'notepad', x: 36, y: 24, w: 380, h: 300, z: 3 }
```

All the open windows are an [[array]] of such objects, and every action on the desktop (open, close, move, bring to front) is a change to that array. Many actions on one nested piece of state: a good fit for `useReducer`: a **reducer** is a function that takes the current state and an *action* (what happened) and returns the new state, and `dispatch` sends it an action. Make `src/windowsReducer.js`:

```js file=src/windowsReducer.js
// State: { z, windows: [{ id, x, y, w, h, z }] }
// `id` is the id of the app: every app has at most one window. `z` is the stacking order. `state.z` is the highest
// number handed out so far. Every case returns a new state; nothing is changed in place.
export const initialState = { z: 0, windows: [] }

const change = (state, id, update) => ({ ...state, windows: state.windows.map((win) => (win.id === id ? update(win) : win)) })

// Brings a window to the front: it gets a number higher than all the others.
const raise = (state, id) => ({ ...change(state, id, (win) => ({ ...win, z: state.z + 1 })), z: state.z + 1 })

export const windowsReducer = (state, action) => {
  switch (action.type) {
    case 'open': {
      if (state.windows.some((win) => win.id === action.id)) return raise(state, action.id) // already open: just show it
      const step = (state.windows.length % 6) * 28 // each new window sits a bit lower and to the right
      const win = { id: action.id, x: 36 + step, y: 24 + step, w: action.w, h: action.h, z: state.z + 1 }
      return { z: state.z + 1, windows: [...state.windows, win] }
    }
    case 'focus':
      return raise(state, action.id)
    case 'close':
      return { ...state, windows: state.windows.filter((win) => win.id !== action.id) }
    case 'move':
      return change(state, action.id, (win) => ({ ...win, x: action.x, y: action.y }))
    default:
      return state
  }
}

// The active window is the one in front: the highest `z`.
export const activeId = (state) => [...state.windows].sort((a, b) => b.z - a.z)[0]?.id ?? null
```

Two small decisions. **One window per app**: opening an app that is already open just brings its window up, which is how most small tools behave, and it lets the app's id be the window's id. And the **stacking number** only ever grows (`state.z + 1`): to bring a window to the front you give it a number nobody has, no need to reshuffle the others. `change` and `raise` are two small helpers that copy the list and replace one window in it.

### Context: any component can open a window

The icons, the Start menu, the taskbar buttons and the windows themselves all need to read the windows or send actions. Passing `state` and `dispatch` down through every level would be a mess, so we use [[Context]]: it lets a component high up offer a value to everything below it. `src/desktop.jsx`:

```jsx file=src/desktop.jsx
import { createContext, useContext, useReducer } from 'react'
import { activeId, initialState, windowsReducer } from './windowsReducer.js'

const DesktopContext = createContext(null)

// Holds the windows for the whole desktop. Any component can open, move or close a window with `dispatch`.
export const DesktopProvider = ({ children }) => {
  const [state, dispatch] = useReducer(windowsReducer, initialState)
  return <DesktopContext.Provider value={{ state, dispatch, active: activeId(state) }}>{children}</DesktopContext.Provider>
}

export const useDesktop = () => useContext(DesktopContext)
```

In `App.jsx` wrap the screen in the `DesktopProvider`:

```jsx file=src/App.jsx
import './App.css'
import Screen from './components/Screen.jsx'
import { DesktopProvider } from './desktop.jsx'

const App = () => {
  return (
    <main className="os">
      <h1 className="os__title">Retro desktop</h1>
      <p className="os__notice">A playful, generic retro desktop: there is no operating system behind it. Double-click an icon, or use the Start menu.</p>
      <DesktopProvider>
        <Screen />
      </DesktopProvider>
    </main>
  )
}

export default App
```

Now the pieces read the desktop instead of getting props. In `Taskbar.jsx` remove the `onOpen` prop and use the context:

```jsx file=src/components/Taskbar.jsx
import { useDesktop } from '../desktop.jsx'

// …in Taskbar: no props any more.
const { dispatch } = useDesktop()

const open = (app) => {
  dispatch({ type: 'open', id: app.id, w: app.w, h: app.h })
  setMenuOpen(false)
}
```

And `Screen.jsx` loses its `useState` and draws one `Window` per record:

```jsx file=src/components/Screen.jsx
import { APPS, findApp } from '../apps.jsx'
import { useDesktop } from '../desktop.jsx'
import { ICONS } from '../icons.jsx'
import Taskbar from './Taskbar.jsx'
import Window from './Window.jsx'

const Screen = () => {
  const { state, dispatch, active } = useDesktop()
  const open = (app) => dispatch({ type: 'open', id: app.id, w: app.w, h: app.h })

  return (
    <div className="os__screen" role="group" aria-label="The desktop">
      <div className="os__icons">
        {APPS.map((app) => {
          const Icon = ICONS[app.id]
          return (
            <button key={app.id} type="button" className="os__icon" onDoubleClick={() => open(app)} onKeyDown={(event) => event.key === 'Enter' && open(app)}>
              <Icon />
              {app.title}
            </button>
          )
        })}
      </div>
      {state.windows.map((win) => (
        <Window key={win.id} win={win} app={findApp(win.id)} active={win.id === active} />
      ))}
      <Taskbar />
    </div>
  )
}

export default Screen
```

### The Window component

`src/components/Window.jsx` gets the record and draws it. The frame style is the inline `left`, `top`, `width`, `height` and `zIndex` taken straight from the record, so changing the record moves the window. Clicking anywhere on a window brings it to the front (only if it is not already, to avoid pointless updates):

```jsx file=src/components/Window.jsx
import { useDesktop } from '../desktop.jsx'

// One window: a title bar, a close button and the body.
const Window = ({ win, app, active }) => {
  const { dispatch } = useDesktop()

  return (
    <section className={`os__window${active ? ' os__window--active' : ''}`} style={{ left: win.x, top: win.y, width: win.w, height: win.h, zIndex: win.z }} aria-label={app.title} onPointerDown={() => !active && dispatch({ type: 'focus', id: win.id })}>
      <div className="os__bar">
        <span className="os__bar-title">{app.title}</span>
        <button type="button" className="os__btn" aria-label="Close" onClick={() => dispatch({ type: 'close', id: win.id })}>
          ×
        </button>
      </div>
      <div className="os__body">The {app.title} app will live here.</div>
    </section>
  )
}

export default Window
```

:::check Check
Open Notepad and Minesweeper from the icons: two windows, the second one a little lower and to the right, with a blue title bar (the active one); the other title bar is grey. Click the first window: it jumps to the front and gets the blue bar. Double-click an icon whose window is open: it comes to the front instead of opening a second one. × closes just that window.
:::

### Dragging

Dragging is a little dance of three events: pointer **down** (start, remember where), pointer **move** (move the window by how far the pointer has travelled), pointer **up** (stop). We use *pointer events*, which cover mouse, pen and finger with the same code. It is a pattern we want twice (move and, later, resize), so it is a [[custom hook]]: a function of your own whose name starts with `use` and that uses other hooks. `src/useDrag.js`:

```js file=src/useDrag.js
import { useRef } from 'react'

// Dragging with pointer events (they cover mouse, pen and finger). Spread the result onto an element:
//   <div {...useDrag(from, onMove)} />
// `from()` returns the starting values (a window's x and y, say); `onMove(dx, dy, start)` is called while the pointer
// moves, with how far it has travelled. setPointerCapture keeps the events coming even when the pointer leaves the element.
export const useDrag = (from, onMove) => {
  const start = useRef(null)
  return {
    onPointerDown: (event) => {
      if (event.button !== 0 || event.target.closest('button')) return // a click on a button must stay a click
      event.currentTarget.setPointerCapture(event.pointerId)
      start.current = { x: event.clientX, y: event.clientY, from: from() }
    },
    onPointerMove: (event) => {
      if (start.current) onMove(event.clientX - start.current.x, event.clientY - start.current.y, start.current.from)
    },
    onPointerUp: () => {
      start.current = null
    },
  }
}
```

The start data is in a [[ref]], not in state: it changes on every drag but nothing needs to be redrawn because of it (the redraw comes from the `dispatch` in `onMove`). The `from` returns where the window was at the start; each move computes the new position from **that** start, not from the previous move, so rounding errors cannot pile up. In `Window`:

```jsx file=src/components/Window.jsx
import { useDrag } from '../useDrag.js'

// …in Window, before the return:
const move = useDrag(
  () => ({ x: win.x, y: win.y }),
  (dx, dy, start) => dispatch({ type: 'move', id: win.id, x: start.x + dx, y: Math.max(0, start.y + dy) }),
)

// …and the title bar becomes:
<div className="os__bar" {...move}>
```

`Math.max(0, …)` keeps the title bar from being dragged above the screen, where it could never be grabbed again.

:::check Check
Grab a title bar and drag: the window follows the pointer smoothly, keeps following even when you move fast, and you cannot drag it above the top. The × button still closes (the drag ignores buttons). Drag one window over another: the one you grabbed is on top. The intermediate level is done: commit.
:::

:::mistake Common mistake
Keeping the drag start in `useState`. Every `setState` redraws the component, and the start value is not shown anywhere, so it would be a pointless redraw; worse, the state would be one render behind inside the move handler. A [[ref]] is the right place for a value you only *read later*.
:::

## Advanced level {level=3}

### Resize, minimize, maximize

Three more things a window can do, so three more fields (`minimized`, `maximized`) and four actions. The size has a lower limit (a window must stay usable). Change `windowsReducer.js`:

```js file=src/windowsReducer.js
export const MIN_W = 240
export const MIN_H = 140

// …in the 'open' case the new record gets two more fields:
const win = { id: action.id, x: 36 + step, y: 24 + step, w: action.w, h: action.h, z: state.z + 1, minimized: false, maximized: false }

// Raising also brings a window back from the taskbar:
const raise = (state, id) => ({ ...change(state, id, (win) => ({ ...win, z: state.z + 1, minimized: false })), z: state.z + 1 })

// …and new cases:
case 'closeAll':
  return { ...state, windows: [] }
case 'resize':
  return change(state, action.id, (win) => ({ ...win, w: Math.max(MIN_W, action.w), h: Math.max(MIN_H, action.h) }))
case 'minimize':
  return change(state, action.id, (win) => ({ ...win, minimized: true }))
case 'toggleMax':
  return change(state, action.id, (win) => ({ ...win, maximized: !win.maximized }))

// The active window is the highest one that is not minimized.
export const activeId = (state) => state.windows.filter((win) => !win.minimized).sort((a, b) => b.z - a.z)[0]?.id ?? null
```

Minimizing does not remove the record, it only marks it: the window disappears from the screen but stays in the taskbar, and its app keeps its state. The `filter` makes a new array, so the `sort` after it does not touch the state. In `Window.jsx` the grip uses the same hook as the title bar, the buttons dispatch the new actions, and the class names do the hiding and maximizing (the CSS has `os__window--min` with `display: none`, and `os__window--max` filling the screen):

```jsx file=src/components/Window.jsx
import { useDesktop } from '../desktop.jsx'
import { ICONS } from '../icons.jsx'
import { useDrag } from '../useDrag.js'

// One window: a title bar with three buttons, the body and the resize grip.
const Window = ({ win, app, active }) => {
  const { dispatch } = useDesktop()
  const Icon = ICONS[app.id]

  const move = useDrag(
    () => ({ x: win.x, y: win.y }),
    (dx, dy, start) => dispatch({ type: 'move', id: win.id, x: start.x + dx, y: Math.max(0, start.y + dy) }),
  )
  const resize = useDrag(
    () => ({ w: win.w, h: win.h }),
    (dx, dy, start) => dispatch({ type: 'resize', id: win.id, w: start.w + dx, h: start.h + dy }),
  )

  const className = ['os__window', active && 'os__window--active', win.maximized && 'os__window--max', win.minimized && 'os__window--min'].filter(Boolean).join(' ')

  return (
    <section className={className} style={{ left: win.x, top: win.y, width: win.w, height: win.h, zIndex: win.z }} aria-label={app.title} onPointerDown={() => !active && dispatch({ type: 'focus', id: win.id })}>
      <div className="os__bar" {...move} onDoubleClick={() => dispatch({ type: 'toggleMax', id: win.id })}>
        <Icon />
        <span className="os__bar-title">{app.title}</span>
        <button type="button" className="os__btn" aria-label="Minimize" onClick={() => dispatch({ type: 'minimize', id: win.id })}>
          _
        </button>
        <button type="button" className="os__btn" aria-label={win.maximized ? 'Restore' : 'Maximize'} onClick={() => dispatch({ type: 'toggleMax', id: win.id })}>
          {win.maximized ? '❐' : '□'}
        </button>
        <button type="button" className="os__btn" aria-label="Close" onClick={() => dispatch({ type: 'close', id: win.id })}>
          ×
        </button>
      </div>
      <div className="os__body">The {app.title} app will live here.</div>
      {!win.maximized && <div className="os__grip" {...resize} />}
    </section>
  )
}

export default Window
```

For now the body of the window keeps the old sentence: the apps move into it in the step "The mini apps". Double-clicking the bar maximizes and restores, as on every desktop. A minimized window keeps its place in the list, so restoring it puts it back where it was.

### Taskbar buttons

Each open window gets a button in the taskbar: clicking the active one minimizes it, clicking any other one brings it up (and `raise` takes it out of the taskbar). In `Taskbar.jsx` fill the `os__tasks` area:

```jsx file=src/components/Taskbar.jsx
// …in Taskbar, with `const { state, dispatch, active } = useDesktop()`:
const toggle = (win) => dispatch({ type: win.id === active ? 'minimize' : 'focus', id: win.id })

// …and in place of the empty os__tasks div:
<div className="os__tasks">
  {state.windows.map((win) => {
    const Icon = ICONS[win.id]
    return (
      <button key={win.id} type="button" className="os__task" aria-pressed={win.id === active} onClick={() => toggle(win)}>
        <Icon />
        {findApp(win.id).title}
      </button>
    )
  })}
</div>
```

Import `findApp` next to `APPS`. Also add a "Close all windows" item at the end of the Start menu, after a `<li role="none"><hr /></li>`, that dispatches `{ type: 'closeAll' }` and closes the menu.

:::check Check
Drag the corner grip of a window: it resizes, but never below the minimum. The _ button sends the window to the taskbar; its taskbar button brings it back. Click the active window's taskbar button: it minimizes. The □ button (or a double-click on the title bar) fills the screen; again, it goes back to where it was. "Close all windows" in the Start menu empties the screen.
:::

### The mini apps

Each app is a normal component that knows nothing about windows. Each app goes into `src/apps/`; when all four exist we add them to the list. The notepad is the smallest: a text box that remembers its text. `src/apps/Notepad.jsx`:

```jsx file=src/apps/Notepad.jsx
import { useEffect, useState } from 'react'

const KEY = 'retro-os-note'

// A text box that remembers its text: the lazy first value reads it, the effect writes it after every change.
const Notepad = () => {
  const [text, setText] = useState(() => localStorage.getItem(KEY) ?? '')

  useEffect(() => {
    localStorage.setItem(KEY, text)
  }, [text])

  return <textarea className="os__notepad" value={text} onChange={(event) => setText(event.target.value)} placeholder="Write something, I will save it…" aria-label="Notepad" />
}

export default Notepad
```

The minesweeper's rules are ready in `minesweeper.js` (open the file and read the comments: `placeMines`, `reveal` with its flood fill, `isWon`). The component only holds the board and the game status, and calls those functions. `src/apps/Minesweeper.jsx`:

```jsx file=src/apps/Minesweeper.jsx
import { useState } from 'react'
import { COLS, MINES, isWon, newBoard, openAllMines, placeMines, reveal, toggleFlag } from '../minesweeper.js'

const Minesweeper = () => {
  const [cells, setCells] = useState(newBoard)
  const [status, setStatus] = useState('play') // 'play' | 'won' | 'lost'
  const [flagMode, setFlagMode] = useState(false) // for touch screens, where there is no right click
  const started = cells.some((cell) => cell.mine)

  const press = (i, asFlag) => {
    if (status !== 'play') return
    if (asFlag) return setCells(toggleFlag(cells, i))
    if (cells[i].flag || cells[i].open) return
    const board = started ? cells : placeMines(cells, i) // the mines are placed on the first click
    if (board[i].mine) {
      setCells(openAllMines(board))
      setStatus('lost')
      return
    }
    const next = reveal(board, i)
    setCells(next)
    if (isWon(next)) setStatus('won')
  }

  const restart = () => {
    setCells(newBoard())
    setStatus('play')
  }

  return (
    <div className="os__mines">
      <div className="os__mines-bar">
        <span>Mines: {MINES - cells.filter((cell) => cell.flag).length}</span>
        <button type="button" className="os__btn" aria-pressed={flagMode} onClick={() => setFlagMode(!flagMode)}>
          Flag
        </button>
        <button type="button" className="os__btn" onClick={restart}>
          New game
        </button>
      </div>
      <div className="os__mines-board">
        {cells.map((cell, i) => (
          <button
            key={i}
            type="button"
            className={`os__cell${cell.open ? ' os__cell--open' : ''}${cell.open && cell.mine ? ' os__cell--mine' : ''}${cell.open && cell.count ? ` os__n${cell.count}` : ''}`}
            aria-label={`Cell ${Math.floor(i / COLS) + 1},${(i % COLS) + 1}${cell.flag ? ', flagged' : ''}`}
            onClick={() => press(i, flagMode)}
            onContextMenu={(event) => {
              event.preventDefault()
              press(i, true)
            }}
          >
            {cell.open ? (cell.mine ? '✹' : cell.count || '') : cell.flag ? '⚑' : ''}
          </button>
        ))}
      </div>
      <p role="status">{status === 'won' ? 'You won!' : status === 'lost' ? 'You hit a mine.' : ' '}</p>
    </div>
  )
}

export default Minesweeper
```

The game logic being plain functions (no React in them) is what makes the component this short: `press` only decides *what* to call. Right click flags a mine; the "Flag" toggle does the same for a finger.

The third app is a pretend player: no sound, just a track list, a progress bar and a row of animated bars (the CSS is ready). It shows two effects working together: a timer that runs only while playing, and a second effect that moves on to the next track at the end. `src/apps/Player.jsx`:

```jsx file=src/apps/Player.jsx
import { useEffect, useState } from 'react'

const TRACKS = ['Neon rain', 'Night train', 'Pixel day', 'Blue hour']
const LENGTHS = [183, 215, 142, 198] // seconds; there is no sound, only a pretend player
const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

const Player = () => {
  const [track, setTrack] = useState(0)
  const [time, setTime] = useState(0)
  const [playing, setPlaying] = useState(false)

  // While playing, one second is added every second. The cleanup stops the timer on pause or close.
  useEffect(() => {
    if (!playing) return
    const timer = setInterval(() => setTime((seconds) => seconds + 1), 1000)
    return () => clearInterval(timer)
  }, [playing])

  // At the end of a track, go on to the next one.
  useEffect(() => {
    if (time < LENGTHS[track]) return
    setTrack((track + 1) % LENGTHS.length)
    setTime(0)
  }, [time, track])

  const choose = (i) => {
    setTrack(i)
    setTime(0)
    setPlaying(true)
  }

  return (
    <div className="os__player">
      <div className={`os__bars${playing ? ' os__bars--on' : ''}`} aria-hidden="true">
        {Array.from({ length: 16 }, (_, i) => (
          <span key={i} />
        ))}
      </div>
      <div>
        {TRACKS[track]} · {clock(time)} / {clock(LENGTHS[track])}
      </div>
      <div className="os__track" role="progressbar" aria-valuemin={0} aria-valuemax={LENGTHS[track]} aria-valuenow={time}>
        <div style={{ width: `${(time / LENGTHS[track]) * 100}%` }} />
      </div>
      <div className="os__controls">
        <button type="button" className="os__btn" onClick={() => setPlaying(!playing)}>
          {playing ? 'Pause' : 'Play'}
        </button>
      </div>
      <ul className="os__tracks">
        {TRACKS.map((name, i) => (
          <li key={name}>
            <button type="button" aria-current={i === track} onClick={() => choose(i)}>
              {name} ({clock(LENGTHS[i])})
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default Player
```

`setTime((seconds) => seconds + 1)` uses the function form because the timer's closure would otherwise keep the first `time` forever. Minimize the player while it plays: it keeps playing, since its window is only hidden, never unmounted. The About app is just a title and a sentence, `src/apps/About.jsx`:

```jsx file=src/apps/About.jsx
const About = () => (
  <div className="os__about">
    <h2>Retro desktop</h2>
    <p>Windows and mini apps, written in React.</p>
  </div>
)

export default About
```

Now that all four apps exist, update the list (`apps.jsx`):

```jsx file=src/apps.jsx
import About from './apps/About.jsx'
import Minesweeper from './apps/Minesweeper.jsx'
import Notepad from './apps/Notepad.jsx'
import Player from './apps/Player.jsx'

// The list of mini apps. `w` and `h` are the size of the window when it opens.
export const APPS = [
  { id: 'notepad', title: 'Notepad', Component: Notepad, w: 380, h: 300 },
  { id: 'mines', title: 'Minesweeper', Component: Minesweeper, w: 320, h: 400 },
  { id: 'player', title: 'Player', Component: Player, w: 340, h: 380 },
  { id: 'about', title: 'About', Component: About, w: 320, h: 200 },
]

export const findApp = (id) => APPS.find((app) => app.id === id)
```

Finally, in `Window.jsx` replace the `<div className="os__body">…</div>` line with this, so the window draws its own app:

```jsx file=src/components/Window.jsx
<div className="os__body">
  <app.Component />
</div>
```

:::check Check
Notepad: type, close the window, open it again: your text is there (and after a reload too). Minesweeper: the first click is always safe and opens an area; right click puts a flag; stepping on a mine shows all mines; clearing the board shows "You won!". Player: Play makes the bars dance and the time run; pick a track from the list.
:::

### Saving the desktop

The windows are one object, so saving them takes two things: reading them once at the start and writing them after every change. In `desktop.jsx` read the saved state as the lazy initial value (the third argument of `useReducer` is a function that makes the first state), and write it after every change:

```jsx file=src/desktop.jsx
import { createContext, useContext, useEffect, useReducer } from 'react'

const KEY = 'retro-os-windows'

const load = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    if (saved && Array.isArray(saved.windows)) return saved
  } catch {
    // damaged data: start with an empty desktop
  }
  return initialState
}

// …in DesktopProvider:
const [state, dispatch] = useReducer(windowsReducer, null, load)

useEffect(() => {
  localStorage.setItem(KEY, JSON.stringify(state))
}, [state])
```

:::check Check
Open a few windows, drag, resize, minimize one, reload: the desktop is as you left it. (While you drag, the state is saved on every pointer move, which is fine for a state this small.) The lesson is done: commit.
:::

:::mistake Common mistake
Storing the windows' *content* in the desktop state too (the notepad's text, the minesweeper board). The desktop only knows **where windows are**; each app owns its own state. That is why adding an app never changes the reducer.
:::

:::try Try it
Add a "Paint" app with a `canvas`, or keep windows from being dragged under the taskbar. Another idea: let the Start menu show a small "recent apps" section, kept in the desktop state.
:::

# What we build

A Kanban board like the ones teams use: columns (To do, In progress, Done) with cards you **drag** between them, and drop on another card to put yours right before it. Cards have a priority with a color, a due date that turns red when it is late, and a title you can edit. You can keep several boards (Studio, Home, …), and everything is saved in your browser. The big new idea is **nested state** (a board has columns, a column has cards) and how a reducer keeps it tidy.

:::levels
- Three columns, add and delete cards, a first reducer. | about 1.5 hours
- Drag between columns and reorder, priorities, editing, saving. | about 2.5 hours
- Due dates that turn red, and several boards. | about 1 hour
:::

**Helpful to know (recommended, not required):** state, `useReducer`, `useEffect`, the basics of drag & drop with dnd-kit. Each is explained briefly where it appears.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 38-kanban/start https://github.com/mazsola739/rika-mentoring.git kanban
cd kanban
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `kanban` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows the title "Kanban Board". `src/App.css` is ready (class names `kb`, `kb__board`, `kb__column`, `kb__ticket`, …). `src/seed.js` holds the starting data and `@dnd-kit/core` is already installed.
:::

### Nested state

Open `src/seed.js`. A **board** is an object with a list of columns, and each column has a list of cards:

```js
{ columns: [ { id: 'todo', cards: [ { id: 'c1', title: 'Sketch the landing page', priority: 'high', due: '2026-12-06' } ] }, … ] }
```

A column keeps only its `id` (`todo`, `doing`, `done`); the visible name comes from a language table, so the same data works in both languages. Changing a card means changing something **three levels deep**, without touching the original: copy the board, copy the column, copy the card. Done by hand in every handler that is long and easy to get wrong, so we collect all the changes in one place, a **reducer**: a plain function `(board, action) => newBoard`. Make `src/boardReducer.js`:

```js file=src/boardReducer.js
// One board: { columns: [{ id, cards }] }. Every case returns a new board and never changes the old one.
const mapCards = (board, fn) => ({ ...board, columns: board.columns.map((column) => ({ ...column, cards: fn(column.cards, column.id) })) })

export const boardReducer = (board, action) => {
  switch (action.type) {
    case 'add':
      return mapCards(board, (cards, columnId) => (columnId === action.column ? [...cards, { id: action.id, title: action.title, priority: 'medium', due: '' }] : cards))
    case 'remove':
      return mapCards(board, (cards) => cards.filter((card) => card.id !== action.id))
    default:
      return board
  }
}
```

The helper `mapCards` does the boring copying once: it rebuilds the board and gives **each column's card list** to a function, which returns the new list. Then each case only says what happens to one list. `add` appends a card to the matching column and leaves the others; `remove` filters the card out of every list. The reducer is pure: no `Date.now()` inside, so the `id` comes in with the action. `(board, action) => { … }` is an **arrow function**, a shorter way to write `function (board, action) { … }`.

### Columns and a form for new cards

In `src/components/AddCard.jsx` a little form. It is a component written as an arrow function, its `onAdd` [[prop]] comes from the parent, and the input is a controlled input: its value lives in [[state]] (`useState`):

```jsx file=src/components/AddCard.jsx
import { useState } from 'react'

const AddCard = ({ onAdd }) => {
  const [title, setTitle] = useState('')

  const submit = (event) => {
    event.preventDefault()
    if (!title.trim()) return
    onAdd(title.trim())
    setTitle('')
  }

  return (
    <form className="kb__form" onSubmit={submit}>
      <input className="kb__input" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="New card" aria-label="New card" />
      <button type="submit" className="kb__button">
        Add
      </button>
    </form>
  )
}

export default AddCard
```

Then `src/components/Column.jsx`: a title with the number of cards, the cards, and the form. For now a card is just its title and a delete button (we make a real `Card` component in the next level):

```jsx file=src/components/Column.jsx
import AddCard from './AddCard.jsx'

const NAMES = { todo: 'To do', doing: 'In progress', done: 'Done' }

const Column = ({ column, dispatch }) => (
  <section className="kb__column" aria-label={NAMES[column.id]}>
    <h2 className="kb__column-title">
      {NAMES[column.id]} <span className="kb__count">{column.cards.length}</span>
    </h2>
    <ul className="kb__cards">
      {column.cards.map((card) => (
        <li key={card.id} className="kb__ticket">
          <div className="kb__ticket-top">
            <span className="kb__name">{card.title}</span>
            <button type="button" className="kb__icon" aria-label={`Delete: ${card.title}`} onClick={() => dispatch({ type: 'remove', id: card.id })}>
              ×
            </button>
          </div>
        </li>
      ))}
    </ul>
    <AddCard onAdd={(title) => dispatch({ type: 'add', column: column.id, id: `c${Date.now()}`, title })} />
  </section>
)

export default Column
```

In `src/App.jsx`, `useReducer` ties the reducer to a state and gives back `dispatch`: calling `dispatch(action)` runs the reducer, and React draws the new result.

```jsx file=src/App.jsx
import { useReducer } from 'react'
import './App.css'
import { boardReducer } from './boardReducer.js'
import Column from './components/Column.jsx'
import { SEED_BOARD } from './seed.js'

const App = () => {
  const [board, dispatch] = useReducer(boardReducer, SEED_BOARD)

  return (
    <main className="kb">
      <h1 className="kb__title">Kanban Board</h1>
      <div className="kb__board">
        {board.columns.map((column) => (
          <Column key={column.id} column={column} dispatch={dispatch} />
        ))}
      </div>
    </main>
  )
}

export default App
```

:::check Check
Three columns with the seed cards and a count on each. Type a title in the "To do" form: the card appears at the bottom of that column only. The cross removes a card and the count drops. The beginner level is done: commit.
:::

:::mistake Common mistake
Changing the card in place inside the reducer (`card.priority = 'high'; return board`). The reducer then returns the very same object, so React does not redraw. Every level of the path needs a copy: board, column, card.
:::

## Intermediate level {level=2}

### More actions: edit and priority

Two more cases in the reducer. `edit` merges a set of `changes` into one card, whatever the field (title, priority, later the due date), so one case covers them all:

```js file=src/boardReducer.js
// …in the switch, next to 'add' and 'remove':
case 'edit':
  return mapCards(board, (cards) => cards.map((card) => (card.id === action.id ? { ...card, ...action.changes } : card)))
```

Now the real `src/components/Card.jsx`, with a priority select and a pencil that turns the title into a small edit form. The priority is one of `PRIORITIES` from the seed file, and the CSS gives each a colored edge:

```jsx file=src/components/Card.jsx
import { useState } from 'react'
import { PRIORITIES } from '../seed.js'

const Card = ({ card, dispatch }) => {
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(card.title)

  const save = (event) => {
    event.preventDefault()
    if (title.trim()) dispatch({ type: 'edit', id: card.id, changes: { title: title.trim() } })
    setEditing(false)
  }

  return (
    <li className="kb__ticket">
      <div className="kb__ticket-top">
        {editing ? (
          <form className="kb__edit" onSubmit={save}>
            <input className="kb__input" value={title} onChange={(event) => setTitle(event.target.value)} aria-label="Edit" autoFocus />
            <button type="submit" className="kb__button">
              Save
            </button>
            <button type="button" className="kb__button kb__button--ghost" onClick={() => setEditing(false)}>
              Cancel
            </button>
          </form>
        ) : (
          <span className="kb__name">{card.title}</span>
        )}
      </div>
      <div className="kb__ticket-bottom">
        <select className={`kb__priority kb__priority--${card.priority}`} value={card.priority} aria-label="Priority" onChange={(event) => dispatch({ type: 'edit', id: card.id, changes: { priority: event.target.value } })}>
          {PRIORITIES.map((priority) => (
            <option key={priority} value={priority}>
              {priority}
            </option>
          ))}
        </select>
        <button type="button" className="kb__icon" aria-label="Edit" onClick={() => setEditing(true)}>
          ✎
        </button>
        <button type="button" className="kb__icon" aria-label={`Delete: ${card.title}`} onClick={() => dispatch({ type: 'remove', id: card.id })}>
          ×
        </button>
      </div>
    </li>
  )
}

export default Card
```

In `Column`, replace the inline `<li>` with `<Card key={card.id} card={card} dispatch={dispatch} />`, and add `import Card from './Card.jsx'` at the top of the file. The `editing` and `title` states are **local to one card**: nobody else needs to know a card is being edited, so they stay out of the reducer.

### Moving cards

A move changes **two lists at once**: the card leaves one, enters another, at a certain place. The action says what: `{ type: 'move', id, column, before }`, where `before` is the id of the card to land in front of, or `null` for the end. Add the case:

```js file=src/boardReducer.js
case 'move': {
  // Take the card out of its column, then put it into the target column before `action.before` (or at the end).
  const card = board.columns.flatMap((column) => column.cards).find((item) => item.id === action.id)
  if (!card || action.before === action.id) return board
  return mapCards(board, (cards, columnId) => {
    const rest = cards.filter((item) => item.id !== action.id)
    if (columnId !== action.column) return rest
    const at = rest.findIndex((item) => item.id === action.before)
    return at === -1 ? [...rest, card] : [...rest.slice(0, at), card, ...rest.slice(at)]
  })
}
```

Step by step: find the card (`flatMap` puts all cards of all columns into one list). Then for every column take the card out (`rest`). Only in the target column put it back: at the end (`at === -1` means `before` was `null` or not found), or in front of the card `before`, by cutting the list in two at that index. Moving within one column therefore is the same as reordering. Dropping a card onto itself changes nothing (`return board`).

Now the drag side, with the **dnd-kit** library. `DndContext` wraps everything that takes part and reports when a drag ends, `useDraggable` makes an element draggable and `useDroppable` makes it a place to drop on; each gets an `id`, `listeners` go on the handle and `setNodeRef` tells the library which element it is. With a twist: a **card is both** draggable and droppable. In `Card`:

```jsx file=src/components/Card.jsx
import { useDraggable, useDroppable } from '@dnd-kit/core'

// …the Card now takes `columnId` as a prop too, so its first line becomes:
const Card = ({ card, columnId, dispatch }) => {

// …and inside it, next to the other state:
const drag = useDraggable({ id: card.id })
// The same element is also a drop target: dropping on a card puts the dragged card before it.
const drop = useDroppable({ id: card.id, data: { column: columnId, card: true } })
const setRef = (node) => {
  drag.setNodeRef(node)
  drop.setNodeRef(node)
}
const classes = ['kb__ticket', drag.isDragging && 'is-dragging', drop.isOver && 'is-over'].filter(Boolean).join(' ')

// …and in the JSX: <li ref={setRef} className={classes}> with a handle first inside the top row:
<button type="button" className="kb__handle" aria-label="Drag card" {...drag.listeners} {...drag.attributes}>
  ⠿
</button>
```

A node can have only one `ref`, so `setRef` hands the same element to both hooks. The `data` is a small note attached to the drop target: which column it is in, and that it is a card. A column is a drop target as well, with the same kind of note. The hook needs a `Column` with a body and `return`, so here is the whole file:

```jsx file=src/components/Column.jsx
import { useDroppable } from '@dnd-kit/core'
import AddCard from './AddCard.jsx'
import Card from './Card.jsx'

const NAMES = { todo: 'To do', doing: 'In progress', done: 'Done' }

const Column = ({ column, dispatch }) => {
  const { setNodeRef, isOver } = useDroppable({ id: column.id, data: { column: column.id } })

  return (
    <section ref={setNodeRef} className={isOver ? 'kb__column is-over' : 'kb__column'} aria-label={NAMES[column.id]}>
      <h2 className="kb__column-title">
        {NAMES[column.id]} <span className="kb__count">{column.cards.length}</span>
      </h2>
      <ul className="kb__cards">
        {column.cards.map((card) => (
          <Card key={card.id} card={card} columnId={column.id} dispatch={dispatch} />
        ))}
      </ul>
      <AddCard onAdd={(title) => dispatch({ type: 'add', column: column.id, id: `c${Date.now()}`, title })} />
    </section>
  )
}

export default Column
```

Finally `src/components/Board.jsx` holds the `DndContext` and turns the drop into a `move` action. It also shows a **drag overlay**: a copy of the card that follows the pointer, while the real one stays in place, dimmed. It never gets clipped by a column, which a card moved with `transform` can be:

```jsx file=src/components/Board.jsx
import { DndContext, DragOverlay, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { useState } from 'react'
import Column from './Column.jsx'

const Board = ({ board, dispatch }) => {
  const [activeId, setActiveId] = useState(null)
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }))
  const active = board.columns.flatMap((column) => column.cards).find((card) => card.id === activeId)

  const onDragEnd = ({ active, over }) => {
    setActiveId(null)
    if (!over) return
    // Dropped on a card: go before it. Dropped on a column: go to the end.
    dispatch({ type: 'move', id: active.id, column: over.data.current.column, before: over.data.current.card ? over.id : null })
  }

  return (
    <DndContext sensors={sensors} onDragStart={({ active }) => setActiveId(active.id)} onDragEnd={onDragEnd} onDragCancel={() => setActiveId(null)}>
      <div className="kb__board">
        {board.columns.map((column) => (
          <Column key={column.id} column={column} dispatch={dispatch} />
        ))}
      </div>
      <DragOverlay>{active ? <div className={`kb__ticket kb__ghost kb__priority--${active.priority}`}>{active.title}</div> : null}</DragOverlay>
    </DndContext>
  )
}

export default Board
```

In `src/App.jsx`, the import of `Column` is replaced by the import of `Board`, and `Board` takes the place of the whole
`<div className="kb__board">…</div>` (it draws that `div` itself):

```jsx file=src/App.jsx
import Board from './components/Board.jsx'

// …in the JSX, under the title:
<Board board={board} dispatch={dispatch} />
```

:::check Check
Drag a card by its handle: a copy follows the pointer and the original goes pale. Over another column it lights up, over a card a green line shows where it will land. Drop it: it is there, and the counts changed. Drag a card up within its column: the order changes. Dropping outside does nothing. Edit a title with the pencil, change a priority and watch the colored edge change.
:::

:::mistake Common mistake
Forgetting that `over.data.current` is the note **you** attached with `data:`, not something the library fills in. If a drop does nothing, log `over` and check that both the column and the card have the `data` with `column` in it.
:::

### Saving

Everything is one state object, so saving is one `JSON.stringify`. Two small additions in `App`: the reducer's first state is **loaded** (a function, so it runs only once at the start: the lazy form `useReducer(reducer, null, load)`), and an effect (`useEffect`, code that runs after drawing, here whenever `board` changes) writes it back into `localStorage`, the browser’s small text store:

```jsx file=src/App.jsx
import { useEffect, useReducer } from 'react'

const KEY = 'kanban-board'

// The first state: what was saved last time, or the starting data.
const load = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? SEED_BOARD
  } catch {
    return SEED_BOARD
  }
}

// …in App:
const [board, dispatch] = useReducer(boardReducer, null, load)

useEffect(() => {
  localStorage.setItem(KEY, JSON.stringify(board))
}, [board])
```

:::check Check
Move some cards, edit one, reload: the board is the same. The intermediate level is done: commit.
:::

## Advanced level {level=3}

### Due dates

Each card already has a `due` field. A date input writes it with the same `edit` action, and a small helper decides whether it is late. Put it in `src/dates.js`:

```js file=src/dates.js
// Today as YYYY-MM-DD in local time, and whether a due date has passed.
export const today = () => new Date().toLocaleDateString('en-CA')

export const isOverdue = (due) => Boolean(due) && due < today()
```

`YYYY-MM-DD` texts compare in date order with a plain `<`. An empty `due` is falsy, so it is never late. In the bottom row of `Card`, next to the priority:

```jsx file=src/components/Card.jsx
import { isOverdue } from '../dates.js'

// …in Card, a card in the "done" column is never late:
const late = isOverdue(card.due) && columnId !== 'done'

// …in the bottom row:
<input className={late ? 'kb__due is-overdue' : 'kb__due'} type="date" value={card.due} aria-label="Due" onChange={(event) => dispatch({ type: 'edit', id: card.id, changes: { due: event.target.value } })} />

// …and at the end of the <li>:
{late && <div className="kb__late">Overdue</div>}
```

Late is **calculated** on every draw from the date and the column, never stored, so moving the card to "Done" clears it with no extra code.

### Several boards

Now one state object holds many boards. Instead of changing the board reducer, **wrap it**: an outer reducer handles the actions about boards itself (`switch`, `addBoard`) and passes every other action to the inner one, for the current board only. Add to `src/boardReducer.js`:

```js file=src/boardReducer.js
import { emptyBoard } from './seed.js'

// Many boards: { current, boards: { [id]: { name, columns } } }. Board actions go to the inner reducer for the current board.
export const boardsReducer = (state, action) => {
  switch (action.type) {
    case 'switch':
      return { ...state, current: action.id }
    case 'addBoard':
      return { current: action.id, boards: { ...state.boards, [action.id]: { name: action.name, ...emptyBoard() } } }
    default: {
      const board = state.boards[state.current]
      return { ...state, boards: { ...state.boards, [state.current]: boardReducer(board, action) } }
    }
  }
}
```

Every card, column and move already written works unchanged, because the inner reducer only ever sees one board. Switch `App` to the bigger state: the reducer is `boardsReducer`, the first value is `SEED` (`{ current: 'studio', boards: { studio: …, home: … } }`), and the board passed down is `state.boards[state.current]`. In the save key use a new name such as `'kanban-state'` so the old single-board data is not confused with the new shape. Then a tab bar, `src/components/Boards.jsx`:

```jsx file=src/components/Boards.jsx
import { useState } from 'react'

const Boards = ({ state, dispatch }) => {
  const [name, setName] = useState('')

  const submit = (event) => {
    event.preventDefault()
    if (!name.trim()) return
    dispatch({ type: 'addBoard', id: `b${Date.now()}`, name: name.trim() })
    setName('')
  }

  return (
    <nav className="kb__tabs" aria-label="Boards">
      {Object.entries(state.boards).map(([id, board]) => (
        <button key={id} type="button" className={id === state.current ? 'kb__tab is-current' : 'kb__tab'} aria-pressed={id === state.current} onClick={() => dispatch({ type: 'switch', id })}>
          {board.name}
        </button>
      ))}
      <form className="kb__form" onSubmit={submit}>
        <input className="kb__input" value={name} onChange={(event) => setName(event.target.value)} placeholder="New board name" aria-label="New board name" />
        <button type="submit" className="kb__button">
          +
        </button>
      </form>
    </nav>
  )
}

export default Boards
```

Finally, `App` shows `Boards` above the board. Here is the whole `src/App.jsx`:

```jsx file=src/App.jsx
import { useEffect, useReducer } from 'react'
import './App.css'
import { boardsReducer } from './boardReducer.js'
import Board from './components/Board.jsx'
import Boards from './components/Boards.jsx'
import { SEED } from './seed.js'

const KEY = 'kanban-state'

// The first state: what was saved last time, or the starting data.
const load = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? SEED
  } catch {
    return SEED
  }
}

const App = () => {
  const [state, dispatch] = useReducer(boardsReducer, null, load)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state))
  }, [state])

  return (
    <main className="kb">
      <h1 className="kb__title">Kanban Board</h1>
      <Boards state={state} dispatch={dispatch} />
      <Board board={state.boards[state.current]} dispatch={dispatch} />
    </main>
  )
}

export default App
```

The `Object.entries` call in `Boards` turns the object of boards into a list of `[id, board]` pairs to loop over.

:::check Check
Two tabs, "Studio" and "Home", each with its own cards; switching does not mix them. Add a board called "Trip": it opens empty with three columns. Give a card a date yesterday: the date turns red and "Overdue" appears; drag the card into "Done" and it calms down. Reload: the boards, the cards and the current tab are all still there. The lesson is done: commit.
:::

:::try Try it
Add a button that clears all the cards of the "Done" column (a new reducer case, `clearDone`), or a counter of how many cards are overdue on each board. A real team board would also have people and live updates for everyone looking at it at once: that needs a server, so we leave it out here.
:::

# What we build

A board for your job hunt. Every application is a card with the company, the role and the date; the cards sit in four columns (Applied, Interview, Offer, Rejected) and you **drag** them from one column to the next as the process moves on. You can search, hide the rejected ones, set an interview date and get a reminder, and see how many companies actually answered, even per résumé version. The data stays in your browser.

:::levels
- A list of applications you can add, change the status of and delete. | about 1.5 hours
- Status columns with drag & drop (dnd-kit), search and a filter. | about 2 hours
- Interview reminders, statistics and résumé versions. | about 1.5 hours
:::

**Helpful to know (recommended, not required):** components, state, `useEffect`, saving to `localStorage`, working with arrays of objects. Each is explained briefly where it appears.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 37-job-tracker/start https://github.com/mazsola739/rika-mentoring.git job-tracker
cd job-tracker
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `job-tracker` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows the title "Job Application Tracker". `src/App.css` is ready (class names `jobs`, `jobs__form`, `jobs__board`, `jobs__column`, `jobs__job`, …). `src/seed.js` holds five made-up applications, and `src/useLocalStorage.js` is a ready hook that works like `useState`, but also saves the value in the browser. `npm install` also downloaded `@dnd-kit/core`, the drag & drop library of the next level.
:::

### An application is data

Open `src/seed.js`. An application is an [[object]]:

```js
{ id: 1, company: 'Lumen Works', role: 'Frontend Developer', applied: '2026-11-20', status: 'interview', interview: '2026-12-06', cv: 'v2' }
```

`status` is one of four words, listed in `STATUSES`: `applied`, `interview`, `offer`, `rejected`. The fields `applied` and `interview` are dates written as `YYYY-MM-DD`: this text form sorts correctly as plain text, and an `<input type="date">` produces exactly this. An empty `interview` means "no interview yet". The `cv` is the version of your résumé you sent. The dates in the seed are counted from today, so the reminders at the last level always have something to show.

### The list and the form

The whole job hunt is **one array** in one state. Everything else (columns, counts, statistics) is calculated from it, never stored a second time. Start with a small form component, `src/components/AddForm.jsx`, that owns the two text fields and hands the finished values up through a prop:

```jsx file=src/components/AddForm.jsx
import { useState } from 'react'

const AddForm = ({ onAdd }) => {
  const [company, setCompany] = useState('')
  const [role, setRole] = useState('')

  const submit = (event) => {
    event.preventDefault()
    if (!company.trim() || !role.trim()) return
    onAdd(company.trim(), role.trim())
    setCompany('')
    setRole('')
  }

  return (
    <form className="jobs__form" onSubmit={submit}>
      <input className="jobs__input" value={company} onChange={(event) => setCompany(event.target.value)} placeholder="Company" aria-label="Company" />
      <input className="jobs__input" value={role} onChange={(event) => setRole(event.target.value)} placeholder="Role" aria-label="Role" />
      <button type="submit" className="jobs__button">
        Add
      </button>
    </form>
  )
}

export default AddForm
```

`const AddForm = ({ onAdd }) => …` is a component written as an arrow function, and `onAdd` is a [[prop]], a value (here a function) the parent passes in. Both inputs are [[controlled inputs|controlled input]]: they show a value from [[state]] (`useState`, which React remembers) and `onChange` writes it back. The `submit` stops the page reload, ignores an empty form and clears the fields. In `src/App.jsx` keep the applications in the saving hook, with the seed as the first value, and write the three **create, update, delete** functions every data app needs:

```jsx file=src/App.jsx
import './App.css'
import AddForm from './components/AddForm.jsx'
import { SEED, STATUSES } from './seed.js'
import { useLocalStorage } from './useLocalStorage.js'

const today = () => new Date().toLocaleDateString('en-CA') // YYYY-MM-DD, local time

const App = () => {
  const [apps, setApps] = useLocalStorage('job-apps', SEED)

  const add = (company, role) => setApps([{ id: Date.now(), company, role, applied: today(), status: 'applied', interview: '', cv: 'v1' }, ...apps])
  const update = (id, changes) => setApps(apps.map((app) => (app.id === id ? { ...app, ...changes } : app)))
  const remove = (id) => setApps(apps.filter((app) => app.id !== id))

  return (
    <main className="jobs">
      <h1 className="jobs__title">Job Application Tracker</h1>
      <AddForm onAdd={add} />
      <ul className="jobs__list">
        {apps.map((app) => (
          <li key={app.id} className="jobs__item">
            <span>
              <strong>{app.company}</strong> · {app.role} · {app.applied}
            </span>
            <select className="jobs__input" value={app.status} onChange={(event) => update(app.id, { status: event.target.value })} aria-label={`Status: ${app.company}`}>
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
            <button type="button" className="jobs__icon" aria-label={`Delete: ${app.company}`} onClick={() => remove(app.id)}>
              ×
            </button>
          </li>
        ))}
      </ul>
    </main>
  )
}

export default App
```

`update` is the important one: it goes through the list, and for the one card with the matching `id` it makes a **new object** from the old one plus the `changes` (`{ ...app, ...changes }`); the other cards stay as they are. The state is never changed in place. `Date.now()` is a number that grows every millisecond, a good enough `id` for a personal tool. In the list, `map` makes one `<li>` for each application, and `key` tells React which is which.

:::check Check
Five applications appear. Add one: it shows at the top and stays after a refresh (`localStorage`). Change a status in the dropdown and delete one with the cross. Empty fields add nothing. The beginner level is done: commit.
:::

:::mistake Common mistake
Writing `app.status = 'offer'` and then calling `setApps(apps)`. The array is the same object as before, so React sees no change and draws nothing. Always build a new array (`map`, `filter`, `[x, ...apps]`) and new objects.
:::

## Intermediate level {level=2}

### Columns

A board is the same array **sorted into four piles**: no new state, only `filter` calls. Make `src/components/Card.jsx` for one application (for now without any dragging), and `src/components/Column.jsx` that shows a title, a count and its cards:

```jsx file=src/components/Column.jsx
import Card from './Card.jsx'

const Column = ({ status, apps, onUpdate, onRemove }) => (
  <section className="jobs__column" aria-label={status}>
    <h2 className="jobs__column-title">
      {status} <span className="jobs__count">{apps.length}</span>
    </h2>
    <ul className="jobs__jobs">
      {apps.map((app) => (
        <Card key={app.id} app={app} onUpdate={onUpdate} onRemove={onRemove} />
      ))}
    </ul>
    {apps.length === 0 && <p className="jobs__empty">No applications here.</p>}
  </section>
)

export default Column
```

```jsx file=src/components/Card.jsx
import { STATUSES } from '../seed.js'

const Card = ({ app, onUpdate, onRemove }) => (
  <li className="jobs__job">
    <div className="jobs__job-top">
      <span />
      <div>
        <strong>{app.company}</strong>
        <div className="jobs__role">{app.role}</div>
      </div>
      <button type="button" className="jobs__icon" aria-label={`Delete: ${app.company}`} onClick={() => onRemove(app.id)}>
        ×
      </button>
    </div>
    <div className="jobs__meta">Applied: {app.applied}</div>
    <label className="jobs__field">
      Status
      <select className="jobs__input" value={app.status} onChange={(event) => onUpdate(app.id, { status: event.target.value })}>
        {STATUSES.map((status) => (
          <option key={status} value={status}>
            {status}
          </option>
        ))}
      </select>
    </label>
  </li>
)

export default Card
```

In `App`, replace the list with four columns, one per status:

```jsx file=src/App.jsx
import Column from './components/Column.jsx'

// …in the JSX, instead of the <ul>:
<div className="jobs__board">
  {STATUSES.map((status) => (
    <Column key={status} status={status} apps={apps.filter((app) => app.status === status)} onUpdate={update} onRemove={remove} />
  ))}
</div>
```

The status dropdown on each card stays on purpose: it is the way to move a card **with the keyboard**, and the way for anyone who cannot use a mouse. Drag & drop is an extra, never the only way.

### Drag & drop with dnd-kit

Dragging in the browser is hard to get right (mouse, finger, scrolling, drop targets), so we use a library, **dnd-kit**. You need only three pieces:

- `DndContext`: wraps everything that takes part and tells you when a drag ends.
- `useDraggable`: makes one element draggable (our card).
- `useDroppable`: makes one element a place where things can be dropped (our column).

Each gets an `id`. The card's id is the application's id, the column's id is its status. First the card: `useDraggable` returns `listeners` (the pointer events to put on the **handle**), `setNodeRef` (tells the library which element is the card) and `transform` (how far the card has been moved so far, which we apply as a CSS `translate`):

```jsx file=src/components/Card.jsx
import { useDraggable } from '@dnd-kit/core'
import { STATUSES } from '../seed.js'

const Card = ({ app, onUpdate, onRemove }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: app.id })
  const style = transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` } : undefined

  return (
    <li ref={setNodeRef} style={style} className={isDragging ? 'jobs__job is-dragging' : 'jobs__job'}>
      <div className="jobs__job-top">
        <button type="button" className="jobs__handle" aria-label="Drag to another column" {...listeners} {...attributes}>
          ⠿
        </button>
        <div>
          <strong>{app.company}</strong>
          <div className="jobs__role">{app.role}</div>
        </div>
        <button type="button" className="jobs__icon" aria-label={`Delete: ${app.company}`} onClick={() => onRemove(app.id)}>
          ×
        </button>
      </div>
      <div className="jobs__meta">Applied: {app.applied}</div>
      <label className="jobs__field">
        Status
        <select className="jobs__input" value={app.status} onChange={(event) => onUpdate(app.id, { status: event.target.value })}>
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </label>
    </li>
  )
}

export default Card
```

Only the small handle button starts a drag, so the select and the delete button keep working as normal. (`touch-action: none` in the CSS of `.jobs__handle` lets a finger drag instead of scrolling the page.) Now the column becomes a drop target:

```jsx file=src/components/Column.jsx
import { useDroppable } from '@dnd-kit/core'
import Card from './Card.jsx'

const Column = ({ status, apps, onUpdate, onRemove }) => {
  const { setNodeRef, isOver } = useDroppable({ id: status })

  return (
    <section ref={setNodeRef} className={isOver ? 'jobs__column is-over' : 'jobs__column'} aria-label={status}>
      <h2 className="jobs__column-title">
        {status} <span className="jobs__count">{apps.length}</span>
      </h2>
      <ul className="jobs__jobs">
        {apps.map((app) => (
          <Card key={app.id} app={app} onUpdate={onUpdate} onRemove={onRemove} />
        ))}
      </ul>
      {apps.length === 0 && <p className="jobs__empty">No applications here.</p>}
    </section>
  )
}

export default Column
```

The last piece is the board: a `Board` component that wraps the columns in `DndContext` and decides what a drop **means**. Hand it the apps and `onUpdate`, and move the column loop out of `App` into `src/components/Board.jsx`:

```jsx file=src/components/Board.jsx
import { DndContext, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { STATUSES } from '../seed.js'
import Column from './Column.jsx'

const Board = ({ apps, onUpdate, onRemove }) => {
  // A small distance first, so a plain click on the handle does not count as a drag.
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }))

  // `active.id` is the card that was dropped, `over.id` the column it was dropped on (or nothing).
  const onDragEnd = ({ active, over }) => {
    if (over) onUpdate(active.id, { status: over.id })
  }

  return (
    <DndContext sensors={sensors} onDragEnd={onDragEnd}>
      <div className="jobs__board">
        {STATUSES.map((status) => (
          <Column key={status} status={status} apps={apps.filter((app) => app.status === status)} onUpdate={onUpdate} onRemove={onRemove} />
        ))}
      </div>
    </DndContext>
  )
}

export default Board
```

Look how small the "drop" logic is: the same `update` function from the beginner level, with the column's id as the new status. The library moves the pixels; **your state decides where the card lives**. In `App`, import it (`import Board from './components/Board.jsx'`, the `Column` import can go) and use `<Board apps={apps} onUpdate={update} onRemove={remove} />` instead of the four columns.

:::check Check
Grab the dotted handle of a card and drag it over another column: the column lights up; let go and the card is in the new column, the counts change, and it stays after a refresh. Dropping outside any column puts it back. The dropdown moves cards too. Clicking the delete button or the select does not start a drag.
:::

:::mistake Common mistake
Putting `{...listeners}` on the whole card. Then every click on the select or the delete button is the start of a drag, and the controls feel broken. Give the drag to a handle, and keep a keyboard-friendly alternative (the dropdown).
:::

### Search and filter

The board shows what is **visible**: the applications that match the search text. Keep the text in state and calculate the filtered list on every draw, never save it:

```jsx file=src/App.jsx
import { useState } from 'react'

// …in App:
const [query, setQuery] = useState('')
const [hideRejected, setHideRejected] = useState(false)

const text = query.trim().toLowerCase()
const visible = apps.filter((app) => `${app.company} ${app.role}`.toLowerCase().includes(text))

// …in the JSX, above the board:
<div className="jobs__form">
  <input className="jobs__input" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search company or role" aria-label="Search company or role" />
  <label className="jobs__check">
    <input type="checkbox" checked={hideRejected} onChange={(event) => setHideRejected(event.target.checked)} /> Hide rejected
  </label>
</div>
<Board apps={visible} hideRejected={hideRejected} onUpdate={update} onRemove={remove} />
```

`includes('')` is true for every text, so an empty search shows everything. In `Board`, take the new prop and leave the rejected column out: `const columns = hideRejected ? STATUSES.filter((status) => status !== 'rejected') : STATUSES`, then loop over `columns`. A hidden column is also not a drop target, which is the right behavior.

:::check Check
Type "lab": only Orchard Labs stays, the counts follow. Clear it: all five are back. "Hide rejected" removes the fourth column and brings it back. The intermediate level is done: commit.
:::

## Advanced level {level=3}

### Interview dates and reminders

Add an interview date field to the card and a small reminder when the interview is near. Put the date helpers in `src/dates.js`:

```js file=src/dates.js
// Today as YYYY-MM-DD in local time, and the number of days from today until a date.
export const today = () => new Date().toLocaleDateString('en-CA')

export const daysUntil = (iso) => Math.round((new Date(iso) - new Date(today())) / 86400000)
```

Both dates are parsed as the same midnight, so the difference is a whole number of days (86 400 000 is the milliseconds in a day; `Math.round` guards against daylight-saving hours). Use `today` in `App` instead of the local copy (`import { today } from './dates.js'`). In the card:

```jsx file=src/components/Card.jsx
import { daysUntil } from '../dates.js'

// …in Card:
const left = app.interview ? daysUntil(app.interview) : null

// …in the JSX, under the "Applied" line:
{left !== null && left >= 0 && <div className="jobs__reminder">Interview: {left === 0 ? 'today' : left === 1 ? 'tomorrow' : `in ${left} days`}</div>}
<label className="jobs__field">
  Interview
  <input className="jobs__input" type="date" value={app.interview} onChange={(event) => onUpdate(app.id, { interview: event.target.value })} />
</label>
```

A past interview shows no reminder (`left >= 0`). The same data also feeds a list of upcoming interviews. It is a **derived** list again: filter, sort, show. Create `src/components/Upcoming.jsx`:

```jsx file=src/components/Upcoming.jsx
import { daysUntil } from '../dates.js'

const Upcoming = ({ apps }) => {
  const coming = apps
    .filter((app) => app.interview && daysUntil(app.interview) >= 0)
    .sort((a, b) => a.interview.localeCompare(b.interview))

  return (
    <section className="jobs__card">
      <h2 className="jobs__heading">Upcoming interviews</h2>
      {coming.length === 0 ? (
        <p className="jobs__meta">No interviews coming up.</p>
      ) : (
        <ul className="jobs__list">
          {coming.map((app) => (
            <li key={app.id} className="jobs__item">
              <span>
                {app.company} · {app.interview}
              </span>
              <strong>{daysUntil(app.interview)} d</strong>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default Upcoming
```

The dates sort with `localeCompare` because `YYYY-MM-DD` text sorts in date order. Import it in `App` (`import Upcoming from './components/Upcoming.jsx'`) and show it under the board: `<Upcoming apps={apps} />` (all applications, not only the visible ones).

### Résumé versions and statistics

Every card has a `cv` field. Add a select to the card (`v1`, `v2`, `v3`, the same way as the status select, with `onUpdate(app.id, { cv: event.target.value })`). Then the interesting question: **which version gets more answers?** An application counts as answered when its status is anything but `applied`. Put the maths in `src/stats.js`, a plain function with no React in it:

```js file=src/stats.js
// How many applications got an answer (anything past "applied"), overall and per résumé version.
export const stats = (apps) => {
  const answered = (list) => list.filter((app) => app.status !== 'applied').length
  const rate = (list) => (list.length ? Math.round((answered(list) / list.length) * 100) : 0)
  const versions = [...new Set(apps.map((app) => app.cv))].sort()
  return {
    total: apps.length,
    rate: rate(apps),
    offers: apps.filter((app) => app.status === 'offer').length,
    byCv: versions.map((cv) => {
      const list = apps.filter((app) => app.cv === cv)
      return { cv, total: list.length, rate: rate(list) }
    }),
  }
}
```

`new Set(...)` drops duplicates, and the spread `[...]` turns it back into an array. The `list.length ? ... : 0` guard avoids dividing by zero. A component that shows it, `src/components/Stats.jsx`:

```jsx file=src/components/Stats.jsx
import { stats } from '../stats.js'

const Stats = ({ apps }) => {
  const s = stats(apps)

  return (
    <section className="jobs__card">
      <h2 className="jobs__heading">Statistics</h2>
      <div className="jobs__numbers">
        <div>
          <strong>{s.total}</strong>
          <span>Applications</span>
        </div>
        <div>
          <strong>{s.rate}%</strong>
          <span>Response rate</span>
        </div>
        <div>
          <strong>{s.offers}</strong>
          <span>Offers</span>
        </div>
      </div>
      <h3 className="jobs__subheading">Response rate by résumé</h3>
      <ul className="jobs__list">
        {s.byCv.map((row) => (
          <li key={row.cv} className="jobs__item">
            <span>
              {row.cv} ({row.total})
            </span>
            <strong>{row.rate}%</strong>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default Stats
```

Import it in `App` (`import Stats from './components/Stats.jsx'`) and put it next to `<Upcoming />`: the exercise CSS has a `jobs__side` wrapper that puts them side by side. The statistics change as you drag cards, with no extra code: they are calculated from the same array.

```jsx file=src/App.jsx
<div className="jobs__side">
  <Upcoming apps={apps} />
  <Stats apps={apps} />
</div>
```

:::check Check
Set an interview date for tomorrow: the card shows a yellow "tomorrow" reminder and the upcoming list gets a row. With the seed, the response rate is 60% (three of five answered). Drag the "Paper Kite Studio" card to Interview and it becomes 80%. Change the résumé of a card and the per-version rows follow. The lesson is done: commit.
:::

:::try Try it
Add a notes field to each card (a `textarea`), or a "followed up" check mark that shows a nudge after seven days of silence (`daysUntil` with a negative number). A real tracker would also save to a server and sign you in, so you could use it from another device: that needs a backend and accounts, so we leave it out here.
:::

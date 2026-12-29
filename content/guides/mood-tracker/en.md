# What we build

A mood journal: every day you pick a face, write a line about the day, and the month fills up with colours, a calendar where one glance
shows the good and the bad weeks. At the end a chart and a few simple numbers show what goes with what: do you feel better after
sleep, after exercise? The new skills are **working with dates** (building a calendar grid from nothing), keeping the data in an object
keyed by date, and **summarising** it into averages and a chart.

:::levels
- Pick today's mood with a face and add a short note. | about 1.5 hours
- A colour-coded month calendar with navigation, saving, and any day editable on click. | about 2 hours
- A 30-day chart, sleep and exercise, simple correlations and a weekly summary. | about 2 hours
:::

**Helpful to know beforehand** (recommended, not required): components, state, lists, forms, dates and `localStorage`.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 30-mood-tracker/start https://github.com/mazsola739/rika-mentoring.git mood-tracker
cd mood-tracker
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `mood-tracker` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows the title "Mood Tracker". `src/App.css` is ready (class names `mood`, `mood__faces`, `mood__calendar`, …). The exercise
also has `src/moods.js` (the five moods: a value, an emoji, a colour and a name), `src/sample.js` (a made-up month, for the advanced level) and
`src/useLocalStorage.js`. `recharts` is in `package.json`.
:::

### The data: an object keyed by date

All entries live in **one object**, and the key is the day as text: `{ '2026-03-14': { mood: 4, note: 'Nice walk' }, … }`. Looking up a
day is then just `entries[key]`, with no searching through a list. We need a function that gives today's key. Create `src/calendar.js`:

```js file=src/calendar.js
// "2026-03-14" for a year, a month (0-11) and a day.
export const dayKey = (year, month, day) => `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`

export const todayKey = () => new Date().toLocaleDateString('sv-SE')
```

`dayKey` is for the calendar later (months in JavaScript count from 0, so January is `0`, which is why we add 1).
`padStart(2, '0')` fills a number to two characters: `3` becomes `03`. The Swedish date format happens to be year-month-day, so
`toLocaleDateString('sv-SE')` makes the same text for today.

### Picking a mood

One component edits one day. It keeps **no state of its own**: it gets the day's entry and a function, and every change goes up as a
complete new entry. `date`, `entry` and `onChange` are its **props**, what the parent passes in. It is written as an arrow function: `const DayEditor = (…) => { … }` does the same job as `function DayEditor(…) { … }`. Create `src/components/DayEditor.jsx`:

```jsx file=src/components/DayEditor.jsx
import { moods } from '../moods.js'

const DayEditor = ({ date, entry, onChange }) => {
  const set = (changes) => onChange({ mood: null, note: '', ...entry, ...changes })

  return (
    <section className="mood__card">
      <h2 className="mood__heading">{date} · How are you feeling?</h2>
      <div className="mood__faces" role="group" aria-label="How are you feeling?">
        {moods.map((mood) => (
          <button
            key={mood.value}
            type="button"
            className={entry?.mood === mood.value ? 'mood__face is-active' : 'mood__face'}
            aria-pressed={entry?.mood === mood.value}
            aria-label={mood.name}
            title={mood.name}
            onClick={() => set({ mood: mood.value })}
          >
            {mood.emoji}
          </button>
        ))}
      </div>
      {entry?.mood && (
        <textarea
          className="mood__input mood__textarea"
          value={entry.note}
          onChange={(event) => set({ note: event.target.value })}
          placeholder="A short note about the day"
          aria-label="A short note about the day"
        />
      )}
    </section>
  )
}

export default DayEditor
```

`set` builds the new entry in layers: first the defaults (`mood: null, note: ''`), then everything the day already had (`...entry`; if
there is none, spreading `undefined` adds nothing), then the change. The later layer wins, so one function handles "first
click" and "later edit" alike. `entry?.mood` is **optional chaining**: it gives `undefined` instead of an error when `entry` is
missing. The note field appears only once a mood is chosen. In `App`, the entries are kept in **state** (`useState`: data the component remembers, and a change redraws it):

```jsx file=src/App.jsx
import { useState } from 'react'
import './App.css'
import DayEditor from './components/DayEditor.jsx'
import { todayKey } from './calendar.js'

const App = () => {
  const [entries, setEntries] = useState({})
  const date = todayKey()

  return (
    <main className="mood">
      <h1 className="mood__title">Mood Tracker</h1>
      <DayEditor date={date} entry={entries[date]} onChange={(entry) => setEntries({ ...entries, [date]: entry })} />
    </main>
  )
}

export default App
```

`{ ...entries, [date]: entry }` copies all days and sets one; `[date]` in brackets makes the **value** of `date` the key.

:::check Check
The title shows today's date. Click a face: its border turns purple, and a note field appears. Type a note, and change the face: the
note stays. A refresh forgets everything (saving comes next). The beginner level is done: commit it.
:::

## Intermediate level {level=2}

### A calendar grid from nothing

A calendar is a grid of seven columns. Which cell is the 1st of the month depends on the weekday it falls on, so we put **empty
cells** first, then the days. Add to `src/calendar.js`:

```js file=src/calendar.js
// The cells of a month, Monday first: empty cells (null) before the 1st, then the days 1, 2, 3 …
export const monthGrid = (year, month) => {
  const offset = (new Date(year, month, 1).getDay() + 6) % 7
  const days = new Date(year, month + 1, 0).getDate()
  return [...Array(offset).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)]
}
```

Line by line: `getDay()` is 0 for Sunday, 1 for Monday, … 6 for Saturday. We want Monday first, so `(day + 6) % 7` maps Monday to 0 and Sunday to
6: that is how many empty cells come before the 1st. `new Date(year, month + 1, 0)` is the last day of the month, so `getDate()`
is the number of days. `Array(offset).fill(null)` makes that many empty cells, and `Array.from({ length: days }, (_, i) => i + 1)` makes
`[1, 2, …, days]`. Spread joins the two lists.

### The month view

The calendar component shows the title with arrows, the weekday names, and a button for each day, coloured by its mood. Create
`src/components/MonthCalendar.jsx`:

```jsx file=src/components/MonthCalendar.jsx
import { dayKey, monthGrid, todayKey } from '../calendar.js'
import { moods } from '../moods.js'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const MonthCalendar = ({ entries, month, selected, onSelect, onMove }) => {
  const { year, index } = month
  const title = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' }).format(new Date(year, index, 1))

  return (
    <section className="mood__card">
      <div className="mood__nav">
        <button type="button" className="mood__button mood__button--ghost" aria-label="Previous month" onClick={() => onMove(-1)}>
          ‹
        </button>
        <span className="mood__month">{title}</span>
        <button type="button" className="mood__button mood__button--ghost" aria-label="Next month" onClick={() => onMove(1)}>
          ›
        </button>
      </div>
      <div className="mood__calendar">
        {WEEKDAYS.map((name) => (
          <span key={name} className="mood__weekday">
            {name}
          </span>
        ))}
        {monthGrid(year, index).map((day, i) => {
          if (day === null) return <span key={`empty-${i}`} className="mood__empty-day" />
          const key = dayKey(year, index, day)
          const mood = moods.find((item) => item.value === entries[key]?.mood)
          const classes = ['mood__day', mood && 'is-logged', key === selected && 'is-selected', key === todayKey() && 'is-today'].filter(Boolean).join(' ')
          return (
            <button key={key} type="button" className={classes} style={mood && { background: mood.color }} aria-pressed={key === selected} onClick={() => onSelect(key)}>
              {day}
            </button>
          )
        })}
      </div>
    </section>
  )
}

export default MonthCalendar
```

The `classes` line builds a class list: an array with `false` or `undefined` for the classes that do not apply, `filter(Boolean)` throws
those away, and `join(' ')` makes the text. The month is an object `{ year, index }`, because a number alone (`0`–`11`) does not know the year. The empty cells
need keys too (`empty-0`), because they have no day to name them.

In `App`, the month and the selected day are state; moving a month goes through a `Date`, which handles the overflow (month 12 of
2026 is January 2027) by itself:

```jsx file=src/App.jsx
import MonthCalendar from './components/MonthCalendar.jsx'

// …inside App:
const [selected, setSelected] = useState(todayKey())
const now = new Date()
const [month, setMonth] = useState({ year: now.getFullYear(), index: now.getMonth() })

const moveMonth = (step) => {
  const next = new Date(month.year, month.index + step, 1)
  setMonth({ year: next.getFullYear(), index: next.getMonth() })
}

// …the editor now edits the selected day, and the calendar goes under it:
<DayEditor date={selected} entry={entries[selected]} onChange={(entry) => setEntries({ ...entries, [selected]: entry })} />
<MonthCalendar entries={entries} month={month} selected={selected} onSelect={setSelected} onMove={moveMonth} />
```

Remove the old `const date = todayKey()` line, since `selected` replaces it.

:::check Check
The calendar shows the current month with today underlined. Click a day: it gets a dark border, and the editor above shows that day.
Pick a mood: the day turns to its colour. The arrows move between months, and the 1st always lands under the right weekday (compare it with
a real calendar).
:::

### Saving

A one-line change: replace `useState({})` for the entries with the ready `useLocalStorage` hook, which works like `useState` but keeps the value in the browser.

```jsx file=src/App.jsx
import { useLocalStorage } from './useLocalStorage.js'

// …inside App, instead of useState({}):
const [entries, setEntries] = useLocalStorage('moods', {})
```

:::check Check
Fill in a few days, refresh: the colours are still on the calendar. An object keyed by date saves as plain JSON. The intermediate level
is done: commit it.
:::

:::mistake Common mistake
Writing `new Date(year, month, day)` with a month from 1 to 12. JavaScript months count from **0**, so `new Date(2026, 3, 1)` is the 1st of **April**.
Use the real month number minus 1, or keep the 0-based index like we do.
:::

## Advanced level {level=3}

### Sleep and exercise

To find out what goes with a good mood, an entry needs two more facts: hours of sleep and whether you exercised. Add them to
`DayEditor`: the defaults, and two controls under the note.

```jsx file=src/components/DayEditor.jsx
// …the defaults in set:
const set = (changes) => onChange({ mood: null, note: '', sleep: 7, exercise: false, ...entry, ...changes })

// …in the JSX, this replaces the whole {entry?.mood && (…)} part:
{entry?.mood && (
  <div className="mood__row">
    <textarea
      className="mood__input mood__textarea"
      value={entry.note}
      onChange={(event) => set({ note: event.target.value })}
      placeholder="A short note about the day"
      aria-label="A short note about the day"
    />
    <label>
      Sleep (hours){' '}
      <input className="mood__input mood__small" type="number" min="0" max="16" value={entry.sleep ?? 7} onChange={(event) => set({ sleep: Number(event.target.value) })} />
    </label>
    <label>
      <input type="checkbox" checked={entry.exercise ?? false} onChange={(event) => set({ exercise: event.target.checked })} /> I exercised
    </label>
  </div>
)}
```

The two controls sit **inside** the condition with the note, because without a mood there is no `entry`, and `entry.sleep` would throw an error. `??` supplies a default for days saved earlier, which have no sleep or exercise yet. `{' '}` is a space written as JSX text, so that the label and the input are not glued together by the line break.

### Sample data

A month of entries makes the next parts worth seeing. `src/sample.js` has `makeSample()`, which returns one entry for each of the last
30 days (more sleep and exercise lead to better moods, with a little wobble). A button merges it under the real entries (`{ ...makeSample(), ...entries }`: the real ones win), and another clears everything:

```jsx file=src/App.jsx
import { makeSample } from './sample.js'

// …in the JSX, at the end of <main>:
<div className="mood__tools">
  <button type="button" className="mood__button mood__button--ghost" onClick={() => setEntries({ ...makeSample(), ...entries })}>
    Sample data
  </button>
  <button type="button" className="mood__button mood__button--ghost" onClick={() => setEntries({})}>
    Clear all
  </button>
</div>
```

### A 30-day chart

The chart needs one row per day, **including the days with no entry** (they become gaps). `lastDays` walks back from today. Create
`src/stats.js`:

```js file=src/stats.js
export const average = (numbers) => (numbers.length === 0 ? null : numbers.reduce((sum, n) => sum + n, 0) / numbers.length)

// One row per day for the last `count` days; days without an entry have mood null (a gap in the line).
export const lastDays = (entries, count) =>
  Array.from({ length: count }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - (count - 1 - i))
    const key = date.toLocaleDateString('sv-SE')
    return { key, label: key.slice(5), mood: entries[key]?.mood ?? null }
  })
```

`average` returns `null` for an empty list, because "the average of nothing" is not 0. The chart is a `LineChart` from the Recharts library: you describe the chart in JSX and it
draws it. `connectNulls` draws the line across the gaps, and `domain={[1, 5]}` pins the vertical axis to the
mood scale. Create `src/components/Insights.jsx`, starting with the chart:

```jsx file=src/components/Insights.jsx
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { lastDays } from '../stats.js'

const Insights = ({ entries }) => {
  return (
    <section className="mood__card">
      <h2 className="mood__heading">The last 30 days</h2>
      <div className="mood__chart">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={lastDays(entries, 30)}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="label" interval={4} />
            <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} />
            <Tooltip />
            <Line type="monotone" dataKey="mood" stroke="#9a03b7" strokeWidth={2} connectNulls />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}

export default Insights
```

Import it in `App` (`import Insights from './components/Insights.jsx'`) and put it under the calendar: `<Insights entries={entries} />`.

### What goes with what, and a weekly summary

Now the numbers. Compare the average mood on days with and without exercise, and after 7 or more hours of sleep and less. Only entries
that have a mood count. Be honest in the text: with few days the numbers say nothing, so under seven logged days we ask for more data:

```jsx file=src/components/Insights.jsx
import { average, lastDays } from '../stats.js'

const fixed = (value) => (value === null ? '–' : value.toFixed(1))

// …inside Insights, before the return:
const logged = Object.values(entries).filter((entry) => entry.mood)
const moodsOf = (test) => logged.filter(test).map((entry) => entry.mood)
const week = lastDays(entries, 7).filter((day) => day.mood !== null)

// …in the JSX, after the chart section (wrap both sections in a fragment, <> … </>):
<section className="mood__card">
  <h2 className="mood__heading">The last 7 days</h2>
  <p>
    {week.length} days logged, the average is {fixed(average(week.map((day) => day.mood)))}.
  </p>
  <h2 className="mood__heading">What goes with what?</h2>
  {logged.length < 7 ? (
    <p>Not enough data yet: log more days, or try the sample data.</p>
  ) : (
    <ul className="mood__facts">
      <li>
        On days with exercise the average is {fixed(average(moodsOf((entry) => entry.exercise)))}, without{' '}
        {fixed(average(moodsOf((entry) => !entry.exercise)))}.
      </li>
      <li>
        After 7+ hours of sleep the average is {fixed(average(moodsOf((entry) => entry.sleep >= 7)))}, after less{' '}
        {fixed(average(moodsOf((entry) => entry.sleep < 7)))}.
      </li>
    </ul>
  )}
</section>
```

`moodsOf` takes a **test function** and returns the moods of the entries that pass it, a function as an argument, like `filter` itself.

:::check Check
Click "Sample data": the calendar fills with colours, the line chart shows the last 30 days, and the facts appear (the sample is built so that
exercise and sleep help, so the first number of each pair is higher). Add a day of your own: it replaces the sample for that
day. "Clear all" empties everything. A correlation is not proof: days with exercise and a good mood may both just be good days. The
lesson is done: commit it.
:::

:::try Try it
Add a daily reminder: a notification at a chosen time (ask for permission after a click with `Notification.requestPermission()`, and fire
`new Notification(…)` from an effect). Or colour the sleep: a second line on the chart for the hours slept, on its own axis.
:::

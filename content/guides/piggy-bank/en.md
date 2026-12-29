# What we build

A piggy bank on the screen: you put money in, take money out, and the balance always tells you how much is left. Every
entry has a category, there is a savings goal with a progress bar, and in the end a chart shows the months side by side. The
big new idea is **one function that decides every change** (`useReducer`), because a wallet has several things that change
together: the entries, the balance and the goal. You also learn to calculate with `reduce`, to draw a chart with a library
(Recharts) and to hand the browser a file to save.

:::levels
- Deposits and withdrawals through a reducer, the balance, a list of entries. | about 2 hours
- Categories, a filter, a savings goal with a progress bar, and saving in the browser. | about 1.5 hours
- A chart per month with Recharts, sample data, and an export to a CSV file. | about 1.5 hours
:::

**Helpful to know beforehand** (recommended, not required): components, props, state, `useEffect`, lists and forms.

**How components are written here.** This lesson writes components as [[arrow functions|arrow function]]:
`const App = () => { … }` instead of `function App() { … }`. Both do exactly the same job, and arrows are the style most projects
use today. The only visible difference is the `const` in front and the `=>`.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 27-piggy-bank/start https://github.com/mazsola739/rika-mentoring.git piggy-bank
cd piggy-bank
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `piggy-bank` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows the title "Piggy Bank". `src/App.css` is ready and styles the class names used below (`wallet`,
`wallet__form`, `wallet__item`, …). The exercise also contains `src/money.js` (it turns `12.5` into `€12.50`), `src/sample.js`
(pretend entries for the chart at the advanced level), and `recharts` is already in `package.json`.
:::

### Why a reducer

With `useState` you would need one state for the entries, one for the goal, and every place that changes them would
spell out the whole change. A **reducer** collects all the changes in one place: a function that gets the old state and a
description of what happened (an **action**) and returns the new state. The component only says *what happened*
(`dispatch({ type: 'add', … })`), never *how* the state changes. Create `src/walletReducer.js`:

```js file=src/walletReducer.js
export const initialWallet = { entries: [], goal: 100 }

// One function decides every change of the wallet: (old state, action) → new state.
export const walletReducer = (state, action) => {
  switch (action.type) {
    case 'add':
      return { ...state, entries: [{ id: crypto.randomUUID(), date: new Date().toISOString(), ...action.entry }, ...state.entries] }
    case 'remove':
      return { ...state, entries: state.entries.filter((entry) => entry.id !== action.id) }
    default:
      return state
  }
}
```

The state is one [[object]]: `{ entries: [...], goal: 100 }`. Each `case` returns a **new** object: `{ ...state, entries: … }`
copies the old state ([[spread]]) and replaces only `entries`. An entry looks like
`{ id, type: 'in' | 'out', amount, note, date }`; the reducer adds the `id` and the `date` itself, so the component does not have to.
The `default` case returns the state unchanged for an action nobody knows.

### Using the reducer

`useReducer(reducer, initialState)` gives back the state and a `dispatch` function. In `App`:

```jsx file=src/App.jsx
import { useReducer } from 'react'
import './App.css'
import { initialWallet, walletReducer } from './walletReducer.js'

const App = () => {
  const [wallet, dispatch] = useReducer(walletReducer, initialWallet)
  const { entries } = wallet

  return (
    <main className="wallet">
      <h1 className="wallet__title">Piggy Bank</h1>
    </main>
  )
}

export default App
```

`dispatch({ type: 'add', entry })` calls the reducer with the current state and that action, and React draws again with the
result. It is the same promise as `setState`: you never change the state, you hand React a new one.

### Calculating the balance

The balance is not stored anywhere: it is **derived** from the entries every time. `reduce` walks through an
[[array]] and folds it into one value. It gets a function `(sum, entry) => …` and a starting value (`0`), and the function
returns the new sum for each entry:

```jsx file=src/App.jsx
import { money } from './money.js'

// …inside App, after the useReducer line:
const balance = entries.reduce((sum, entry) => (entry.type === 'in' ? sum + entry.amount : sum - entry.amount), 0)

// …in the JSX, under the title:
<section className="wallet__balance">
  <span className="wallet__balance-label">Balance</span>
  <span className={balance < 0 ? 'wallet__balance-value is-negative' : 'wallet__balance-value'}>{money(balance)}</span>
</section>
```

A deposit adds to the sum, a withdrawal subtracts. Because the balance is calculated, it can never disagree with the list.

:::check Check
The page shows "Balance €0.00". It will move as soon as there are entries.
:::

### The entry form

The form has two choices (deposit or withdraw), an amount and a note. It keeps its own fields in state and only hands up the
finished entry through the `onAdd` prop. (State is data the component remembers, made with `useState`; a prop is something the parent passes in.) Create `src/components/EntryForm.jsx`:

```jsx file=src/components/EntryForm.jsx
import { useState } from 'react'

const EntryForm = ({ onAdd }) => {
  const [type, setType] = useState('in')
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')

  const submit = (event) => {
    event.preventDefault()
    const value = Number(amount)
    if (!(value > 0)) return
    onAdd({ type, amount: value, note: note.trim() })
    setAmount('')
    setNote('')
  }

  return (
    <form className="wallet__form" onSubmit={submit}>
      <div className="wallet__toggle" role="group">
        <button type="button" className={type === 'in' ? 'wallet__choice is-active' : 'wallet__choice'} onClick={() => setType('in')}>
          Deposit
        </button>
        <button type="button" className={type === 'out' ? 'wallet__choice is-active' : 'wallet__choice'} onClick={() => setType('out')}>
          Withdraw
        </button>
      </div>
      <input
        className="wallet__input"
        type="number"
        min="0"
        step="0.01"
        value={amount}
        onChange={(event) => setAmount(event.target.value)}
        placeholder="Amount"
        aria-label="Amount"
      />
      <input className="wallet__input" value={note} onChange={(event) => setNote(event.target.value)} placeholder="What for?" aria-label="What for?" />
      <button type="submit" className="wallet__button">
        Add
      </button>
    </form>
  )
}

export default EntryForm
```

An input always gives its value as **text**, so `Number(amount)` turns it into a number. `!(value > 0)` is true for an empty
field, for zero, for a negative number and for `NaN`, so all of those are ignored. The deposit/withdraw choice is
an `is-active` button pair, two buttons where the chosen one gets the extra class. Use it in `App`:

```jsx file=src/App.jsx
import EntryForm from './components/EntryForm.jsx'

// …in the JSX, under the balance:
<EntryForm onAdd={(entry) => dispatch({ type: 'add', entry })} />
```

### The list of entries

Each entry is a row: the note, the amount with its sign, and a delete button. Show the list, or a friendly line when there is
nothing yet. (The `key` on each row is a unique id that lets React tell the rows apart)

```jsx file=src/App.jsx
// …in the JSX, under the form:
{entries.length === 0 ? (
  <p className="wallet__empty">No entries yet. Drop in your first coin!</p>
) : (
  <ul className="wallet__list">
    {entries.map((entry) => (
      <li key={entry.id} className="wallet__item">
        <span className="wallet__note">{entry.note || 'No note'}</span>
        <span className={entry.type === 'out' ? 'wallet__amount is-out' : 'wallet__amount'}>
          {entry.type === 'out' ? '−' : '+'}
          {money(entry.amount)}
        </span>
        <button type="button" className="wallet__icon" aria-label={`Delete: ${entry.note}`} onClick={() => dispatch({ type: 'remove', id: entry.id })}>
          ×
        </button>
      </li>
    ))}
  </ul>
)}
```

:::check Check
Deposit 20 with the note "Pocket money": the balance shows €20.00 and the row appears on top. Withdraw 5: the balance is
€15.00 and the row shows "−€5.00" in pink. Delete a row: the balance goes back. A withdrawal bigger than the balance gives a
negative balance in pink (a piggy bank can be in debt to your little brother). The beginner level is done: commit it.
:::

:::mistake Common mistake
Changing the state inside the reducer: `state.entries.push(entry); return state`. The reducer must return a **new**
object. If it returns the same one, React sees no change and the page stays as it was.
:::

## Intermediate level {level=2}

### Categories

Money has a reason: food, games, a gift. Every entry gets a `category`. The categories are a constant list at the top of
`EntryForm.jsx`, and the form gets a `<select>` for them (a controlled one, like the inputs):

A category has two names: a short **id** (`food`), which the entry stores (the sample data uses these too), and a **label**, which you see on screen.

```jsx file=src/components/EntryForm.jsx
export const CATEGORIES = ['allowance', 'gift', 'food', 'games', 'other']
export const LABELS = { allowance: 'Allowance', gift: 'Gift', food: 'Food', games: 'Games', other: 'Other' }

// …inside EntryForm, with the other states:
const [category, setCategory] = useState(CATEGORIES[0])

// …in submit, the entry now has a category:
onAdd({ type, amount: value, category, note: note.trim() })

// …in the form, before the note input:
<select className="wallet__select" value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Category">
  {CATEGORIES.map((name) => (
    <option key={name} value={name}>
      {LABELS[name]}
    </option>
  ))}
</select>
```

In the list in `App`, show the category and the date under the note. The row's text gets two lines:

```jsx file=src/App.jsx
<span className="wallet__note">
  {entry.note || LABELS[entry.category]}
  <br />
  <span className="wallet__category">
    {LABELS[entry.category]} · {entry.date.slice(0, 10)}
  </span>
</span>
```

Import the labels at the top of `App` (this line grows at the filter step): `import { LABELS } from './components/EntryForm.jsx'`.

`entry.date` is a text like `2026-03-14T12:00:00.000Z`; `slice(0, 10)` keeps the first ten characters, the day.

### A filter

Filter buttons show one category at a time. The filter is state and the shown list is
**derived** (calculated on every draw): the real `entries` stay whole.

```jsx file=src/App.jsx
import { useReducer, useState } from 'react'
import { CATEGORIES, LABELS } from './components/EntryForm.jsx'

// …inside App:
const [filter, setFilter] = useState('All')
const visible = filter === 'All' ? entries : entries.filter((entry) => entry.category === filter)

// …in the JSX, between the form and the list:
<div className="wallet__filters" role="group" aria-label="Filter">
  {['All', ...CATEGORIES].map((name) => (
    <button
      key={name}
      type="button"
      className={filter === name ? 'wallet__choice is-active' : 'wallet__choice'}
      aria-pressed={filter === name}
      onClick={() => setFilter(name)}
    >
      {name === 'All' ? name : LABELS[name]}
    </button>
  ))}
</div>
```

The list now maps `visible` instead of `entries`, and the empty message depends on why it is empty:
`entries.length === 0 ? 'No entries yet. Drop in your first coin!' : 'No entries in this filter.'`, with the condition
`visible.length === 0`. The balance stays calculated from **all** entries: a filter changes what you see, not what you have.

:::check Check
Add a few entries in different categories. "Food" shows only the food rows, "All" shows everything, and the balance does not
change when you switch the filter.
:::

### A savings goal

The goal lives in the wallet state (`goal`), so it needs an action. Add a case to the reducer:

```js file=src/walletReducer.js
case 'setGoal':
  return { ...state, goal: action.goal }
```

Then in `App`: the percent is the balance divided by the goal, rounded and kept between 0 and 100 (`Math.min` and
`Math.max` squeeze a number into a range). A number input changes the goal, and a bar shows the progress, with a width in
percent:

```jsx file=src/App.jsx
// …inside App: this line replaces the old `const { entries } = wallet`
const { entries, goal } = wallet
// …and this one goes under the `const balance` line
const percent = goal > 0 ? Math.min(100, Math.max(0, Math.round((balance / goal) * 100))) : 0

// …in the JSX, under the balance:
<section className="wallet__card wallet__goal">
  <div className="wallet__goal-head">
    <span>Savings goal</span>
    <input
      className="wallet__input wallet__goal-input"
      type="number"
      min="1"
      value={goal}
      onChange={(event) => dispatch({ type: 'setGoal', goal: Number(event.target.value) })}
      aria-label="Savings goal"
    />
  </div>
  <div className="wallet__bar">
    <div className="wallet__bar-fill" style={{ width: `${percent}%` }} />
  </div>
  <span className="wallet__category">{percent}% there</span>
</section>
```

`style={{ width: … }}` takes an object (the outer braces are JSX, the inner ones are the object). The CSS animates the width,
so the bar glides when the balance changes.

:::check Check
With the goal 100, deposit 25: the bar fills a quarter and says "25% there". Change the goal to 50: it jumps to 50%. Withdraw
everything: the bar is empty, not negative.
:::

### Saving in the browser

Close the tab and the piggy bank is empty. Two small changes keep it. First, the starting state is read from
[[localStorage]] when the wallet is created: `useReducer` accepts a third argument, a function that makes the initial state
(it runs only once, at the start). Second, a [[useEffect]] writes the wallet back whenever it changes. (An effect is code that runs after the component is drawn, again when the listed values change)

```jsx file=src/App.jsx
import { useEffect, useReducer, useState } from 'react'

// …above App:
const load = () => JSON.parse(localStorage.getItem('wallet') ?? 'null') ?? initialWallet

// …inside App, instead of the old useReducer line:
const [wallet, dispatch] = useReducer(walletReducer, null, load)

useEffect(() => {
  localStorage.setItem('wallet', JSON.stringify(wallet))
}, [wallet])
```

`useReducer(walletReducer, null, load)` means: "the initial argument is `null`, and `load(null)` makes the real initial
state". `?? 'null'` handles the very first visit, when nothing is saved: `JSON.parse('null')` is `null`, and the second
`??` falls back to `initialWallet`.

:::check Check
Add entries, set a goal, refresh the page: everything is still there. In the developer tools (++F12++), **Application** →
**Local Storage**, the entry `wallet` holds the state as text. The intermediate level is done: commit it.
:::

## Advanced level {level=3}

### Totals per month

A chart needs data in the shape the library likes: one row per month, `{ month: '2026-03', in: 45, out: 20 }`. A
`reduce` builds it: the sum is an object with one key per month, and each entry adds its amount to its month. Create
`src/components/MonthChart.jsx`, first with only the calculation:

```jsx file=src/components/MonthChart.jsx
// One row per month: { month: '2026-03', in: 45, out: 20 }
const byMonth = (entries) => {
  const months = entries.reduce((sum, entry) => {
    const key = entry.date.slice(0, 7)
    const month = sum[key] ?? { month: key, in: 0, out: 0 }
    return { ...sum, [key]: { ...month, [entry.type]: month[entry.type] + entry.amount } }
  }, {})
  return Object.values(months).sort((a, b) => a.month.localeCompare(b.month))
}
```

`slice(0, 7)` keeps `2026-03` from the date. `[entry.type]` is a **computed key**: the property named by the value of
`entry.type`, so a deposit adds to `in` and a withdrawal to `out`. `Object.values` turns the object into an array of the
rows, and `sort` puts the months in order (copy first if the array matters to you; here it is brand new).

### A bar chart with Recharts

**Recharts** is a library of chart components: you describe the chart in JSX (`<BarChart>`, `<Bar>`, `<XAxis>`) and it draws
the SVG. `ResponsiveContainer` makes the chart fill its parent, which is why the parent needs a height (`wallet__chart`
has one). Finish `MonthChart.jsx`:

```jsx file=src/components/MonthChart.jsx
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

// …byMonth from above…

const MonthChart = ({ entries }) => {
  return (
    <section className="wallet__card">
      <h2 className="wallet__balance-label">Per month</h2>
      <div className="wallet__chart">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={byMonth(entries)}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="in" name="Deposits" fill="#017b6b" radius={[6, 6, 0, 0]} />
            <Bar dataKey="out" name="Withdrawals" fill="#f70677" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}

export default MonthChart
```

`data` is the array of rows, `dataKey` says which property of a row a part of the chart shows (the x axis shows `month`,
each `Bar` shows one number), and `Tooltip` adds the little box on hover. Show it in `App` under the list, when there is
something to show:

```jsx file=src/App.jsx
import MonthChart from './components/MonthChart.jsx'

// …in the JSX, under the list:
{entries.length > 0 && <MonthChart entries={entries} />}
```

:::check Check
Add a deposit and a withdrawal: one pair of bars appears for this month. Hover over it to see the numbers. Resize the window:
the chart follows.
:::

### Sample data

One month is a boring chart. `src/sample.js` has entries for five months. A new action adds many at once; it gives each one
a fresh `id`, so pressing the button twice does not create two rows with the same `key`:

```js file=src/walletReducer.js
case 'addMany':
  return { ...state, entries: [...state.entries, ...action.entries.map((entry) => ({ ...entry, id: crypto.randomUUID() }))] }
```

```jsx file=src/App.jsx
import { sampleEntries } from './sample.js'

// …in the JSX, at the end of <main>:
<div className="wallet__tools">
  <button type="button" className="wallet__button wallet__button--ghost" onClick={() => dispatch({ type: 'addMany', entries: sampleEntries })}>
    Sample data
  </button>
</div>
```

:::check Check
Click "Sample data": five months of bars appear, and the balance, the goal bar and the list all update from the same
entries. Every number on the page comes from one list.
:::

### Export to CSV

**CSV** is the simplest table format: one line per row, values separated by commas. Spreadsheet programs open it. Create
`src/csv.js`: one function turns the entries into text, another hands the text to the browser as a file. The browser can
save a `Blob` (a chunk of data) through a temporary link with a `download` name:

```js file=src/csv.js
// Turns the entries into CSV text: one line per entry.
export const toCsv = (entries) => {
  const rows = entries.map((e) => [e.date.slice(0, 10), e.type, e.amount, e.category, `"${e.note.replaceAll('"', '""')}"`])
  return ['date,type,amount,category,note', ...rows.map((row) => row.join(','))].join('\n')
}

// Hands the text to the browser as a file to save.
export const download = (name, text) => {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv' }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  URL.revokeObjectURL(url)
}
```

The note is wrapped in quotes because it may contain a comma, and a quote inside it is doubled (`""`): that is the CSV rule.
Add the button next to the sample button in `App`:

```jsx file=src/App.jsx
import { download, toCsv } from './csv.js'

// …in the "wallet__tools" div:
<button type="button" className="wallet__button wallet__button--ghost" onClick={() => download('piggy-bank.csv', toCsv(entries))}>
  Export CSV
</button>
```

:::check Check
Click "Export CSV": the browser saves `piggy-bank.csv`. Open it in a text editor or a spreadsheet: one line per entry. Add an
entry with a comma in the note ("Pizza, large"): it stays in one cell. The lesson is done: commit it.
:::

:::try Try it
Add a "Withdraw more than I have" warning: show a message when a withdrawal would make the balance negative, and let the form
refuse it. Or add a second chart, a pie chart of the spending per category (`PieChart`, `Pie` and `Cell` from Recharts, with the
data made by a `reduce` like `byMonth`).
:::

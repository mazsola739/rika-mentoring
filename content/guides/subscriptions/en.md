# What we build

A tracker for everything you pay for every month or every year: the video service, the music, the cloud storage. It shows
what each one costs, **when it renews next**, and what you spend in total, per month or per year. The new skills are
working with **dates** (finding the next payment day), turning a list into totals and a sorted view, and asking the browser to show
a **notification**. A chart and a "which one should I cancel?" tip finish it.

:::levels
- A list of subscriptions with a name and a monthly price, plus the total. | about 1.5 hours
- Monthly and yearly prices, the next renewal date, categories, little logos, saving. | about 2 hours
- A "renewing soon" banner, browser notifications, a spending chart, cancel tips. | about 1.5 hours
:::

**Helpful to know beforehand** (recommended, not required): components, state, lists, forms, `reduce` and `localStorage`.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 28-subscriptions/start https://github.com/mazsola739/rika-mentoring.git subscriptions
cd subscriptions
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `subscriptions` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows the title "Subscription Tracker". `src/App.css` is ready (class names `subs`, `subs__form`, `subs__item`, …).
The exercise also has three small files: `src/money.js` (`money(9.99)` gives `€9.99`), `src/sample.js` (pretend subscriptions
with made-up names) and `src/useLocalStorage.js` (a ready hook: like `useState`, but the value stays in the browser). `recharts` is in `package.json`.
:::

### A subscription is an object

A subscription is `{ id, name, price }`, where `price` is what you pay per month. The list is an [[array]] in [[state]] in `App`,
and the form that adds one is its own component. (State is data a component remembers, made with `useState`; when it changes, React redraws. The components here are written as arrow functions, `const SubForm = (…) => { … }`, which does the same as `function SubForm(…) { … }`; `onAdd` is a **prop**, a function the parent passes in.) Create `src/components/SubForm.jsx`:

```jsx file=src/components/SubForm.jsx
import { useState } from 'react'

const SubForm = ({ onAdd }) => {
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')

  const submit = (event) => {
    event.preventDefault()
    const value = Number(price)
    if (name.trim() === '' || !(value > 0)) return
    onAdd({ name: name.trim(), price: value })
    setName('')
    setPrice('')
  }

  return (
    <form className="subs__form" onSubmit={submit}>
      <input className="subs__input" value={name} onChange={(event) => setName(event.target.value)} placeholder="Name" aria-label="Name" />
      <input
        className="subs__input"
        type="number"
        min="0"
        step="0.01"
        value={price}
        onChange={(event) => setPrice(event.target.value)}
        placeholder="Price"
        aria-label="Price"
      />
      <button type="submit" className="subs__button">
        Add
      </button>
    </form>
  )
}

export default SubForm
```

The form keeps its two fields; the finished subscription goes up through `onAdd`. The number input gives a text, so
`Number(price)` makes it a number, and an empty name or a price that is not above zero is ignored.

### The list and the total

In `App`, the list of subscriptions, a function that adds (with a unique `id` from `crypto.randomUUID()`, which also serves as the `key` that lets React tell the rows apart),
one that removes (`filter`), and the total, a `reduce` over the list:

```jsx file=src/App.jsx
import { useState } from 'react'
import './App.css'
import SubForm from './components/SubForm.jsx'
import { money } from './money.js'

const App = () => {
  const [subs, setSubs] = useState([])

  const addSub = (sub) => setSubs([...subs, { id: crypto.randomUUID(), ...sub }])
  const removeSub = (id) => setSubs(subs.filter((sub) => sub.id !== id))
  const total = subs.reduce((sum, sub) => sum + sub.price, 0)

  return (
    <main className="subs">
      <h1 className="subs__title">Subscription Tracker</h1>

      <section className="subs__summary">
        <span className="subs__summary-label">Total per month</span>
        <span className="subs__summary-value">{money(total)}</span>
      </section>

      <SubForm onAdd={addSub} />

      {subs.length === 0 ? (
        <p className="subs__empty">No subscriptions yet. Add one!</p>
      ) : (
        <ul className="subs__list">
          {subs.map((sub) => (
            <li key={sub.id} className="subs__item">
              <span className="subs__info">
                <strong>{sub.name}</strong>
              </span>
              <span className="subs__price">{money(sub.price)}</span>
              <button type="button" className="subs__icon" aria-label={`Delete: ${sub.name}`} onClick={() => removeSub(sub.id)}>
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}

export default App
```

The total is **not** a state of its own: it is calculated from `subs` on every draw, so it can never be out of date.

:::check Check
Add "StreamBox" for 9.99 and "TuneBird" for 4.99: both appear, the total is €14.98. Delete one: the total drops. An empty name
or price adds nothing. The beginner level is done: commit it.
:::

:::mistake Common mistake
Storing the total in its own `useState` and updating it by hand in `addSub` and `removeSub`. It works until you forget one
place, and then the total lies. If a value can be calculated from the state, calculate it.
:::

## Intermediate level {level=2}

### Monthly or yearly price

Many services charge once a year. A subscription now has a `cycle` (`'month'` or `'year'`), and a small function gives the
price **per month** whatever the cycle. Put it above `App`:

```jsx file=src/App.jsx
// What the subscription costs in one month, whatever it is paid by.
const monthly = (sub) => (sub.cycle === 'year' ? sub.price / 12 : sub.price)
```

The total uses it, and a view switch (monthly or yearly) multiplies by 12. The shown price of a row follows the view too:

```jsx file=src/App.jsx
// …inside App (the `total` line replaces the old one):
const [view, setView] = useState('month')
const total = subs.reduce((sum, sub) => sum + monthly(sub), 0) * (view === 'year' ? 12 : 1)
const shown = (sub) => (view === 'year' ? monthly(sub) * 12 : monthly(sub))

// …in the JSX, under the summary:
<div className="subs__toggle" role="group">
  {['month', 'year'].map((name) => (
    <button
      key={name}
      type="button"
      className={view === name ? 'subs__choice is-active' : 'subs__choice'}
      aria-pressed={view === name}
      onClick={() => setView(name)}
    >
      {name === 'month' ? 'Monthly view' : 'Yearly view'}
    </button>
  ))}
</div>
```

In the summary use `view === 'year' ? 'Total per year' : 'Total per month'`, and in each row `money(shown(sub))` with
`{view === 'year' ? 'per year' : 'per month'}` next to it.

### Dates: the next renewal

When does it renew next? You know the day of the first payment (`start`, like `'2026-01-31'`). The next payment is that day
plus 1 month (or 12), plus 1 more, until the date is today or later. Doing this with dates has one trap: 31 January plus one
month is not "31 February". Create `src/dates.js`:

```js file=src/dates.js
// Adds months to a date and keeps the day inside the month (31 Jan + 1 month → 28 Feb).
const addMonths = (date, count) => {
  const target = new Date(date.getFullYear(), date.getMonth() + count, 1)
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate()
  target.setDate(Math.min(date.getDate(), lastDay))
  return target
}

const midnight = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())

// The first payment day that is today or later.
export const nextRenewal = (start, cycle, today = new Date()) => {
  const first = new Date(`${start}T00:00:00`)
  const step = cycle === 'year' ? 12 : 1
  let next = first
  for (let i = step; next < midnight(today); i += step) next = addMonths(first, i)
  return next
}

export const daysUntil = (date, today = new Date()) => Math.round((date - midnight(today)) / 86400000)
export const isoDay = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
```

A few things to read slowly. `new Date(year, month, 0)` is the **last day of the previous month**, that is how
`lastDay` finds the length of the target month (day `0` means "one before the 1st"). `new Date('2026-01-31T00:00:00')` without
a `Z` is **local** midnight, which is what a person means by "that day". The loop starts from `first` every time instead of
adding to `next`, so a 31 January subscription lands on 28 February, but goes back to 31 March. Subtracting two dates gives
milliseconds, and a day has 86 400 000 of them, so `daysUntil` is a division. `isoDay` makes the `yyyy-mm-dd` text a date
input wants.

In `App`, each subscription gets its next date and the days left, and the list is **sorted** by it (`sort` with a compare
function: a negative result puts `a` first). The `.map` makes a new array, so sorting it is safe:

```jsx file=src/App.jsx
import { daysUntil, nextRenewal } from './dates.js'

// …inside App:
const rows = subs
  .map((sub) => {
    const next = nextRenewal(sub.start, sub.cycle)
    return { ...sub, next, days: daysUntil(next) }
  })
  .sort((a, b) => a.next - b.next)
const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' })
```

The list now maps `rows`, and under the name shows `{dateFormat.format(row.next)} · in {row.days} days` (and "renews today" when
`row.days === 0`). `Intl.DateTimeFormat` writes a date in the way of a language (`'en-GB'`: "14 Mar"), so you never build
month names by hand.

### The full form, with categories and logos

The form needs the three new fields: the cycle (a `<select>`), a category, and the date of the first payment. Replace the
top of `SubForm` and the form:

```jsx file=src/components/SubForm.jsx
import { isoDay } from '../dates.js'

export const CATEGORIES = ['Video', 'Music', 'Games', 'Storage', 'Other']

// …inside SubForm, with the other states:
const [cycle, setCycle] = useState('month')
const [category, setCategory] = useState(CATEGORIES[0])
const [start, setStart] = useState(isoDay(new Date()))

// …in submit:
onAdd({ name: name.trim(), price: value, cycle, category, start })

// …in the form, before the button:
<select className="subs__select" value={cycle} onChange={(event) => setCycle(event.target.value)} aria-label="Billing">
  <option value="month">monthly price</option>
  <option value="year">yearly price</option>
</select>
<select className="subs__select" value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Category">
  {CATEGORIES.map((name) => (
    <option key={name} value={name}>
      {name}
    </option>
  ))}
</select>
<input className="subs__input" type="date" value={start} onChange={(event) => setStart(event.target.value)} aria-label="First payment date" />
```

A logo without image files: a coloured square with the first letter, as an inline [[SVG]]. The colour comes from the name: the
character codes added up, modulo 360, make a hue, so every name always gets its own colour. Create `src/components/Logo.jsx`:

```jsx file=src/components/Logo.jsx
const Logo = ({ name }) => {
  const hue = [...name].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % 360

  return (
    <svg className="subs__logo" viewBox="0 0 40 40" role="img" aria-label={name}>
      <rect width="40" height="40" rx="10" fill={`hsl(${hue} 55% 40%)`} />
      <text x="20" y="21" fill="#fff" fontSize="20" fontWeight="700" textAnchor="middle" dominantBaseline="middle">
        {name.charAt(0).toUpperCase()}
      </text>
    </svg>
  )
}

export default Logo
```

In the row put `<Logo name={row.name} />` first, and the category in front of the date:
`{row.category} · {dateFormat.format(row.next)} …`. A renewal in three days or less gets the class `subs__soon` (pink):
`className={row.days <= 3 ? 'subs__meta subs__soon' : 'subs__meta'}`.

:::check Check
Add "CloudNest", yearly price 29.99, first paid today: the monthly view shows €2.50 a month, the yearly €29.99. Add "FitLoop",
8 a month, first paid 10 days ago: its next renewal is in about 20 days. The list is sorted by the nearest renewal, and each
row has a coloured logo.
:::

### Saving, and examples to try

Replace the `useState([])` of the subscriptions with the saving hook, so the list survives a refresh:

```jsx file=src/App.jsx
import { useLocalStorage } from './useLocalStorage.js'
import { sampleSubscriptions } from './sample.js'

// …inside App, instead of useState([]):
const [subs, setSubs] = useLocalStorage('subs', [])

const addExamples = () => setSubs([...subs, ...sampleSubscriptions.map((sub) => ({ id: crypto.randomUUID(), ...sub }))])

// …in the JSX, under the list:
<button type="button" className="subs__button subs__button--ghost" onClick={addExamples}>
  Load examples
</button>
```

### The whole App.jsx

This is `src/App.jsx` at the end of this level, with the pieces above in place (the list now maps `rows`, each row with its logo, date and remove button):

```jsx file=src/App.jsx
import { useState } from 'react'
import './App.css'
import Logo from './components/Logo.jsx'
import SubForm from './components/SubForm.jsx'
import { daysUntil, nextRenewal } from './dates.js'
import { money } from './money.js'
import { sampleSubscriptions } from './sample.js'
import { useLocalStorage } from './useLocalStorage.js'

// What a subscription costs for one month, however you pay for it.
const monthly = (sub) => (sub.cycle === 'year' ? sub.price / 12 : sub.price)

const App = () => {
  const [subs, setSubs] = useLocalStorage('subs', [])
  const [view, setView] = useState('month')

  const addSub = (sub) => setSubs([...subs, { id: crypto.randomUUID(), ...sub }])
  const removeSub = (id) => setSubs(subs.filter((sub) => sub.id !== id))
  const addExamples = () => setSubs([...subs, ...sampleSubscriptions.map((sub) => ({ id: crypto.randomUUID(), ...sub }))])
  const total = subs.reduce((sum, sub) => sum + monthly(sub), 0) * (view === 'year' ? 12 : 1)
  const shown = (sub) => (view === 'year' ? monthly(sub) * 12 : monthly(sub))

  const rows = subs
    .map((sub) => {
      const next = nextRenewal(sub.start, sub.cycle)
      return { ...sub, next, days: daysUntil(next) }
    })
    .sort((a, b) => a.next - b.next)
  const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' })

  return (
    <main className="subs">
      <h1 className="subs__title">Subscription Tracker</h1>

      <section className="subs__summary">
        <span className="subs__summary-label">{view === 'year' ? 'Total per year' : 'Total per month'}</span>
        <span className="subs__summary-value">{money(total)}</span>
      </section>

      <div className="subs__toggle" role="group">
        {['month', 'year'].map((name) => (
          <button
            key={name}
            type="button"
            className={view === name ? 'subs__choice is-active' : 'subs__choice'}
            aria-pressed={view === name}
            onClick={() => setView(name)}
          >
            {name === 'month' ? 'Monthly view' : 'Yearly view'}
          </button>
        ))}
      </div>

      <SubForm onAdd={addSub} />

      {rows.length === 0 ? (
        <p className="subs__empty">No subscriptions yet. Add one!</p>
      ) : (
        <ul className="subs__list">
          {rows.map((row) => (
            <li key={row.id} className="subs__item">
              <Logo name={row.name} />
              <span className="subs__info">
                <strong>{row.name}</strong>
                <span className={row.days <= 3 ? 'subs__meta subs__soon' : 'subs__meta'}>
                  {row.category} · {dateFormat.format(row.next)} · {row.days === 0 ? 'renews today' : `in ${row.days} days`}
                </span>
              </span>
              <span className="subs__price">
                {money(shown(row))} {view === 'year' ? 'a year' : 'a month'}
              </span>
              <button type="button" className="subs__icon" aria-label={`Remove: ${row.name}`} onClick={() => removeSub(row.id)}>
                ×
              </button>
            </li>
          ))}
        </ul>
      )}

      <button type="button" className="subs__button subs__button--ghost" onClick={addExamples}>
        Load examples
      </button>
    </main>
  )
}

export default App
```

:::check Check
Click "Load examples": six services appear, sorted by their next renewal, and the totals update. Refresh the page: all still
there. The intermediate level is done: commit it.
:::

## Advanced level {level=3}

### Renewing soon

Pick out the rows that renew in three days or less and say so on top of the list. They are **derived** from `rows`:

```jsx file=src/App.jsx
// …inside App, under the `rows` lines:
const soon = rows.filter((row) => row.days <= 3)

// …in the JSX, above the form:
{soon.length > 0 && (
  <p className="subs__banner">
    <strong>Renewing soon:</strong> {soon.map((row) => `${row.name} (${row.days === 0 ? 'today' : `in ${row.days} days`})`).join(', ')}
  </p>
)}
```

`map` turns the rows into texts and `join(', ')` glues them together with commas. The banner appears and disappears by itself.

### A browser notification

Browsers can show a small message of the operating system, but only with the user's **permission**, and only when asked by
a click. `Notification.requestPermission()` asks, and `new Notification(title, { body })` shows one. Some browsers have no
`Notification` at all, so we check first. (`useEffect` is code that runs after the component is drawn, again when the listed values change.)

```jsx file=src/App.jsx
import { useEffect, useState } from 'react'

// …inside App:
const [remind, setRemind] = useState(false)
const [unsupported, setUnsupported] = useState(false)

const askForReminders = async () => {
  if (!('Notification' in window)) return setUnsupported(true)
  if ((await Notification.requestPermission()) === 'granted') setRemind(true)
}

useEffect(() => {
  if (!remind) return
  const text = soon.map((row) => `${row.name} renews ${row.days === 0 ? 'today' : `in ${row.days} days`}`).join('\n')
  if (text) new Notification('Renewing soon', { body: text })
}, [remind])

// …in the JSX, next to the examples button:
<button type="button" className="subs__button subs__button--ghost" onClick={askForReminders} disabled={remind}>
  {remind ? 'Reminders are on' : 'Remind me'}
</button>
{unsupported && <p className="subs__empty">This browser cannot show notifications.</p>}
```

The notification is shown by an effect, right after the permission is granted. A page that is closed cannot notify anyone: for
that you would need a server that pushes messages, which is beyond this lesson. This is the part of the lesson where
the browser may ask a question, so it is a good thing that it is only asked after a click.

:::check Check
Add a subscription that renews today (first payment: today). The banner appears. Click "Remind me", allow notifications in the
browser's question: a notification with the name appears. If you refuse, the button simply stays as it is.
:::

### A spending chart

A pie (donut) chart of the monthly cost per category. The data is a `reduce` that builds an object with one total per category, then one slice
per key. The chart parts come from the Recharts library: you describe the chart in JSX and it draws it. Create `src/components/SpendingChart.jsx`:

```jsx file=src/components/SpendingChart.jsx
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'

const COLORS = ['#013e8e', '#017b6b', '#f70677', '#fd7701', '#9a03b7']

const SpendingChart = ({ subs, monthly }) => {
  const totals = subs.reduce((sum, sub) => ({ ...sum, [sub.category]: (sum[sub.category] ?? 0) + monthly(sub) }), {})
  const data = Object.keys(totals).map((name) => ({ name, value: Number(totals[name].toFixed(2)) }))

  return (
    <section className="subs__card">
      <h2 className="subs__heading">Monthly spending by category</h2>
      <div className="subs__chart">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85} label>
              {data.map((slice, index) => (
                <Cell key={slice.name} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}

export default SpendingChart
```

`monthly` comes in as a prop: the same small function `App` uses, so there is one definition of "what it costs in a month".
`Cell` gives each slice its own colour; `index % COLORS.length` starts again from the first colour if there are more slices
than colours. Import it in `App.jsx` (`import SpendingChart from './components/SpendingChart.jsx'`) and show it when there are subscriptions: `{subs.length > 0 && <SpendingChart subs={subs} monthly={monthly} />}`.

### Which one should I cancel?

A plain, honest tip: the two most expensive subscriptions and what cancelling each would save in a year. Copy first, then
sort (`sort` changes the array it is called on), then take two with `slice`:

```jsx file=src/App.jsx
// …inside App, above the `return`:
const expensive = [...subs].sort((a, b) => monthly(b) - monthly(a)).slice(0, 2)

// …in the JSX, at the end:
{expensive.length > 1 && (
  <section className="subs__card">
    <h2 className="subs__heading">Which one should I cancel?</h2>
    <ul className="subs__tips">
      {expensive.map((sub) => (
        <li key={sub.id}>
          {sub.name}: cancelling saves {money(monthly(sub) * 12)} a year
        </li>
      ))}
    </ul>
  </section>
)}
```

:::check Check
With the examples loaded, the chart shows slices for the categories, and the tip names the two most expensive ones with their
yearly cost (the 60-a-year "NewsLeaf" is cheaper per month than the 12-a-month "PixelPlay", and the list knows it). The
lesson is done: commit it.
:::

:::try Try it
Let the user mark a subscription as **paused**: it stays in the list but is left out of the totals. Or add a currency switch
with a fixed rate (multiply every price by the rate; a constant is enough).
:::

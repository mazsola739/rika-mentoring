# What we build

An appointment booking page for a small studio: you choose a service, a day in a **calendar**, and a free time; the times already taken (or too short for the service) are greyed out; you give your name and email and get a confirmation. There is also a "Manage" tab where the owner sets the **opening hours** and cancels bookings. The big ideas: **dates and times** (and why they are tricky), the **overlap** test that finds booking conflicts, and why the final check must happen in the "back end", not in the page.

The data is made up (the studio, the people, the bookings around you), generated in your browser, and everything is saved in `localStorage`. We write the date helpers ourselves: a few small functions are all this app needs, and then you see what a library like date-fns would do for you.

:::levels
- A list of services, a fixed list of times, a form and a confirmation. | about 1.5 hours
- A real calendar, time slots from the opening hours, the service length and the other bookings. | about 3 hours
- A saved list with a conflict check in the "back end", an owner tab with opening hours and cancelling. | about 2 hours
:::

**Helpful to know** (recommended, not required): state, lists, forms, `Intl` and async functions.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 47-booking/start https://github.com/mazsola739/rika-mentoring.git booking
cd booking
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `booking` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows "Moonlight Studio". `src/App.css` is ready (class names `bk`, `bk__service`, `bk__day`, `bk__slot`, …). Two data files come with it: `src/services.js` (four services with a length in minutes and a price) and `src/seed.js` (`makeBookings()` makes some bookings for the next two weeks, so the calendar is not empty; we use it in the intermediate level).
:::

### Choosing a service

The code here writes functions as [[arrow function|arrow functions]]: `const Name = () => { … }` does the same as `function Name() { … }`, and a body that is a single expression is returned without `return`.

A button for each service. The chosen one is `aria-pressed`, which the CSS shows with a green border. `src/components/ServicePicker.jsx`:

```jsx file=src/components/ServicePicker.jsx
import { SERVICES } from '../services.js'

const ServicePicker = ({ value, onChange }) => (
  <div className="bk__services">
    {SERVICES.map((service) => (
      <button key={service.id} type="button" className="bk__service" aria-pressed={value === service.id} onClick={() => onChange(service.id)}>
        <strong>{service.name}</strong>
        <span className="bk__muted">
          {service.minutes} min · €{service.price}
        </span>
      </button>
    ))}
  </div>
)

export default ServicePicker
```

The component does not keep the choice: the `value` and `onChange` come from the parent, which also needs to know it (the times depend on the service). Values handed down like this are called [[props]], and a component driven by them is *controlled*, like an input that shows the value it is given and reports every change.

### A fixed list of times

Times are numbers: **minutes since midnight** (9:00 is 540, 9:30 is 570). Numbers are easy to compare and add, which is exactly what a booking system does all day. A little function turns them into text. `src/dates.js`:

```js file=src/dates.js
const pad = (number) => String(number).padStart(2, '0')

// Minutes since midnight -> "09:30"
export const formatTime = (minutes) => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`
```

`padStart(2, '0')` fills a number up to two characters with zeros, so 9 becomes "09". Then the grid of buttons, `src/components/SlotGrid.jsx`. A slot is `{ start, end, free }`; a taken slot is a disabled button:

```jsx file=src/components/SlotGrid.jsx
import { formatTime } from '../dates.js'

const SlotGrid = ({ slots, value, onChange }) => {
  if (!slots.some((slot) => slot.free)) return <p className="bk__muted">There is no free time on this day.</p>

  return (
    <div className="bk__slots">
      {slots.map((slot) => (
        <button key={slot.start} type="button" className="bk__slot" disabled={!slot.free} aria-pressed={value === slot.start} onClick={() => onChange(slot.start)}>
          {formatTime(slot.start)}
        </button>
      ))}
    </div>
  )
}

export default SlotGrid
```

### The form and the confirmation

`src/components/BookingForm.jsx` asks for a name and an email, checks them, and hands them to `onSubmit`. The page decides what a booking *is*:

```jsx file=src/components/BookingForm.jsx
import { useState } from 'react'

// Asks for a name and an email, then calls `onSubmit` (it may be async). The page decides what a booking means.
const BookingForm = ({ summary, onSubmit }) => {
  const [form, setForm] = useState({ name: '', email: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const change = (name) => (event) => setForm({ ...form, [name]: event.target.value })

  const submit = async (event) => {
    event.preventDefault()
    if (!form.name.trim()) return setError('Enter your name.')
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError('Enter an email address.')
    setBusy(true)
    setError('')
    try {
      await onSubmit({ name: form.name.trim(), email: form.email.trim() })
    } catch (failure) {
      setError(failure.message)
      setBusy(false)
    }
  }

  return (
    <form className="bk__form" onSubmit={submit} noValidate>
      <strong>{summary}</strong>
      <label className="bk__field">
        Name
        <input className="bk__input" value={form.name} onChange={change('name')} autoComplete="name" />
      </label>
      <label className="bk__field">
        Email
        <input className="bk__input" type="email" value={form.email} onChange={change('email')} autoComplete="email" />
      </label>
      {error && (
        <p className="bk__error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="bk__button" disabled={busy}>
        {busy ? 'Booking…' : 'Book'}
      </button>
    </form>
  )
}

export default BookingForm
```

`useState` keeps a value and draws the component again when it changes. Note that `busy` is only turned off when something fails: on success the form is replaced by the confirmation. Everything comes together in `App.jsx`. The times are a fixed list for now; every fourth one is pretend-taken so you can see the disabled style:

```jsx file=src/App.jsx
import { useState } from 'react'
import './App.css'
import BookingForm from './components/BookingForm.jsx'
import ServicePicker from './components/ServicePicker.jsx'
import SlotGrid from './components/SlotGrid.jsx'
import { formatTime } from './dates.js'
import { SERVICES } from './services.js'

// Twelve half-hour slots from 9:00. Every fourth one is pretend-taken.
const FIXED_SLOTS = Array.from({ length: 12 }, (_, index) => ({ start: 540 + index * 30, end: 570 + index * 30, free: index % 4 !== 3 }))

const App = () => {
  const [serviceId, setServiceId] = useState('')
  const [start, setStart] = useState(null)
  const [done, setDone] = useState(null)

  const service = SERVICES.find((item) => item.id === serviceId)
  const slot = FIXED_SLOTS.find((item) => item.start === start)

  if (done) {
    return (
      <main className="bk">
        <div className="bk__confirm">
          <h2>Your booking is confirmed!</h2>
          <p>
            <strong>{done.service}</strong>
            <br />
            {formatTime(done.start)} until {formatTime(done.end)}, thank you {done.name}.
          </p>
          <button type="button" className="bk__button" onClick={() => setDone(null)}>
            Book again
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="bk">
      <h1 className="bk__title">Moonlight Studio</h1>
      <section className="bk__section">
        <h2>1. Choose a service</h2>
        <ServicePicker value={serviceId} onChange={setServiceId} />
      </section>
      {service && (
        <section className="bk__section">
          <h2>2. Choose a time</h2>
          <SlotGrid slots={FIXED_SLOTS} value={start} onChange={setStart} />
        </section>
      )}
      {service && slot && (
        <section className="bk__section">
          <h2>3. Your details</h2>
          <BookingForm summary={`${service.name} · ${formatTime(slot.start)}`} onSubmit={(person) => setDone({ service: service.name, start: slot.start, end: slot.start + service.minutes, ...person })} />
        </section>
      )}
    </main>
  )
}

export default App
```

The page grows step by step: each section appears only when the one before is chosen (`service &&`, `slot &&`). The end time is the start plus the service's length.

:::check Check
Pick a service: the times appear, every fourth one greyed out and struck through. Pick a time: the form appears. Press "Book" with an empty name: a message. Fill it in: a confirmation with the service and the times; "Book again" returns. The beginner level is done: commit.
:::

## Intermediate level {level=2}

### Dates are tricky

A date in a booking system is **text plus rules**. We keep a day as a **date key**, the text `2026-12-06` in the visitor's own time zone. Such text sorts and compares correctly with a plain `<` (that is why year comes first), and it never has the time-zone surprises of a `Date` object kept at midnight. Add to `src/dates.js`:

```js file=src/dates.js
export const dateKey = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

export const parseKey = (key) => {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, month - 1, day) // month 0 is January, so subtract 1
}

// The cells of a month calendar, weeks starting on Monday. Empty cells before the 1st and after the last day are null.
export const monthGrid = (year, month) => {
  const offset = (new Date(year, month, 1).getDay() + 6) % 7 // Sunday is 0 in JavaScript, we want Monday first
  const days = new Date(year, month + 1, 0).getDate() // day 0 of the next month is the last day of this one
  const cells = [...Array(offset).fill(null), ...Array.from({ length: days }, (_, index) => new Date(year, month, index + 1))]
  while (cells.length % 7 !== 0) cells.push(null)
  return cells
}
```

Two famous traps are in there. Months count from **0** (January is `0`), and `getDay()` counts the week from **Sunday = 0**. `monthGrid` works around both: `(getDay() + 6) % 7` turns Sunday-first into Monday-first, and "day 0 of next month" is a neat way to get the last day of this one. The result is a list of cells, each a `Date` or `null` for an empty cell, in rows of seven.

### The calendar

`src/components/Calendar.jsx` draws one month, with buttons to move between months. It does not decide which days are available: it asks `isOpen(key)`.

```jsx file=src/components/Calendar.jsx
import { dateKey, monthGrid } from '../dates.js'

// A month grid. `isOpen(key)` says whether a day can be chosen; `month` is { year, month } of the page shown.
const Calendar = ({ month, onMonth, value, onChange, isOpen }) => {
  const today = dateKey(new Date())
  const first = new Date(month.year, month.month, 1)
  const step = (by) => {
    const next = new Date(month.year, month.month + by, 1) // JavaScript rolls month 12 over into January of next year
    onMonth({ year: next.getFullYear(), month: next.getMonth() })
  }
  // 2024-01-01 was a Monday: seven days from it give the weekday names, Monday first.
  const weekdays = Array.from({ length: 7 }, (_, index) => new Intl.DateTimeFormat('en-GB', { weekday: 'short' }).format(new Date(2024, 0, 1 + index)))

  return (
    <div className="bk__calendar">
      <div className="bk__calendar-head">
        <button type="button" className="bk__button bk__button--ghost bk__button--small" aria-label="Previous month" onClick={() => step(-1)}>
          ‹
        </button>
        <span aria-live="polite">{new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' }).format(first)}</span>
        <button type="button" className="bk__button bk__button--ghost bk__button--small" aria-label="Next month" onClick={() => step(1)}>
          ›
        </button>
      </div>
      <div className="bk__grid">
        {weekdays.map((name) => (
          <span key={name} className="bk__weekday">
            {name}
          </span>
        ))}
        {monthGrid(month.year, month.month).map((day, index) => {
          if (!day) return <span key={index} />
          const key = dateKey(day)
          const classes = ['bk__day', key === today && 'is-today', key === value && 'is-selected'].filter(Boolean).join(' ')
          return (
            <button key={key} type="button" className={classes} disabled={!isOpen(key)} aria-pressed={key === value} onClick={() => onChange(key)}>
              {day.getDate()}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default Calendar
```

`Intl.DateTimeFormat` writes the weekday and month names for us in the right language, so no list of names is needed. The empty cells have no stable id, so their `key` is the index, which is fine here: they never reorder.

### Free slots: opening hours, length and overlap

This is the heart of the lesson. A day's slots depend on three things: the **opening hours** of that weekday, the **length of the service** (a 90-minute service must end before closing), and the **existing bookings**. Two time ranges **overlap** when each starts before the other ends. Draw it: if range A ends exactly when B starts, they do not overlap (`A.end` is not greater than `B.start`), so back-to-back bookings are fine. `src/slots.js`:

```js file=src/slots.js
import { dateKey, parseKey } from './dates.js'

export const STEP = 30 // a slot may start every 30 minutes

// Opening hours by weekday (0 = Sunday), in minutes since midnight: [open, close], or null when closed.
export const DEFAULT_HOURS = { 0: null, 1: [540, 1020], 2: [540, 1020], 3: [540, 1020], 4: [540, 1020], 5: [540, 1020], 6: [600, 840] }

// Two time ranges overlap when each one starts before the other ends.
export const isOverlap = (a, b) => a.start < b.end && b.start < a.end

// Every possible slot of a day for one service, each marked free or not.
export const slotsFor = ({ date, service, bookings, hours, now = new Date() }) => {
  const open = hours[parseKey(date).getDay()]
  if (!open) return []
  const nowMinutes = now.getHours() * 60 + now.getMinutes()
  const taken = bookings.filter((booking) => booking.date === date)
  const slots = []
  for (let start = open[0]; start + service.minutes <= open[1]; start += STEP) {
    const slot = { start, end: start + service.minutes }
    const past = date < dateKey(now) || (date === dateKey(now) && start <= nowMinutes)
    slots.push({ ...slot, free: !past && !taken.some((booking) => isOverlap(slot, booking)) })
  }
  return slots
}
```

Read the loop: start at opening time and step by 30 minutes, as long as the service **still fits before closing** (`start + service.minutes <= open[1]`). Each candidate is `free` if it is not in the past and overlaps no booking of that day. A closed day (`null`) has no slots. The function takes `now` as a parameter with a default: easy to test with any fake "now". The hours object is passed in, not imported, because the owner will change it later.

:::mistake Common mistake
Comparing only start times (`booking.start === slot.start`). A one-hour massage starting at 10:00 also blocks a 10:30 haircut, and that comparison would miss it. Always compare **ranges**.
:::

### Putting it together

Move the whole flow out of `App` into `src/components/Booking.jsx`. It owns the choices (service, month, day, time) and **calculates** the slots on every render. The bookings and the hours come from the parent for now:

```jsx file=src/components/Booking.jsx
import { useState } from 'react'
import BookingForm from './BookingForm.jsx'
import Calendar from './Calendar.jsx'
import ServicePicker from './ServicePicker.jsx'
import SlotGrid from './SlotGrid.jsx'
import { dateKey, formatTime, parseKey } from '../dates.js'
import { SERVICES } from '../services.js'
import { slotsFor } from '../slots.js'

const Booking = ({ bookings, setBookings, hours }) => {
  const today = new Date()
  const [serviceId, setServiceId] = useState('')
  const [month, setMonth] = useState({ year: today.getFullYear(), month: today.getMonth() })
  const [date, setDate] = useState('')
  const [start, setStart] = useState(null)
  const [done, setDone] = useState(null)

  const service = SERVICES.find((item) => item.id === serviceId)
  const slotsOf = (key) => slotsFor({ date: key, service, bookings, hours })
  const slots = date && service ? slotsOf(date) : []
  const slot = slots.find((item) => item.start === start)
  const dayText = (key) => new Intl.DateTimeFormat('en-GB', { dateStyle: 'full' }).format(parseKey(key))

  const pickService = (id) => {
    setServiceId(id)
    setStart(null) // the old time may not fit the new service
  }

  const book = (person) => {
    const booking = { id: crypto.randomUUID(), date, start: slot.start, end: slot.end, serviceId, ...person }
    setBookings([...bookings, booking])
    setDone(booking)
  }

  const reset = () => {
    setDone(null)
    setServiceId('')
    setDate('')
    setStart(null)
  }

  if (done) {
    return (
      <div className="bk__confirm">
        <h2>Your booking is confirmed!</h2>
        <p>
          <strong>{SERVICES.find((item) => item.id === done.serviceId).name}</strong>
          <br />
          {dayText(done.date)}, {formatTime(done.start)} until {formatTime(done.end)}
        </p>
        <button type="button" className="bk__button" onClick={reset}>
          Book again
        </button>
      </div>
    )
  }

  return (
    <>
      <section className="bk__section">
        <h2>1. Choose a service</h2>
        <ServicePicker value={serviceId} onChange={pickService} />
      </section>
      {service && (
        <section className="bk__section">
          <h2>2. Choose a day</h2>
          <Calendar month={month} onMonth={setMonth} value={date} onChange={setDate} isOpen={(key) => key >= dateKey(today) && slotsOf(key).some((item) => item.free)} />
        </section>
      )}
      {service && date && (
        <section className="bk__section">
          <h2>3. Choose a time</h2>
          <SlotGrid slots={slots} value={start} onChange={setStart} />
        </section>
      )}
      {slot && (
        <section className="bk__section">
          <h2>4. Your details</h2>
          <BookingForm summary={`${service.name} · ${dayText(date)} · ${formatTime(slot.start)}–${formatTime(slot.end)}`} onSubmit={book} />
        </section>
      )}
    </>
  )
}

export default Booking
```

A day is clickable only if it is not in the past **and** has at least one free slot (`isOpen`). So a fully booked day, a Sunday and yesterday are all greyed out, with no special code for each: they all follow from "no free slot". Choosing another service can change which days are free, which is why the calendar asks again on every render. `App.jsx` shrinks to the title, the bookings and the hours:

```jsx file=src/App.jsx
import { useState } from 'react'
import './App.css'
import Booking from './components/Booking.jsx'
import { makeBookings } from './seed.js'
import { DEFAULT_HOURS } from './slots.js'

const App = () => {
  const [bookings, setBookings] = useState(makeBookings)

  return (
    <main className="bk">
      <h1 className="bk__title">Moonlight Studio</h1>
      <Booking bookings={bookings} setBookings={setBookings} hours={DEFAULT_HOURS} />
    </main>
  )
}

export default App
```

:::check Check
Pick "Relaxing massage": the calendar shows the month with past days, Sundays and fully booked days greyed out. Pick a day: the times appear; some are struck through (taken by the made-up bookings). Switch to "Colour and style" (90 minutes): fewer times, and none that would end after closing (17:00; Saturday closes at 14:00). Book a time: the confirmation shows the day, and when you book again for the same day, that time and the ones that overlap it are gone. The intermediate level is done: commit. (The bookings live in memory for now: a reload forgets yours.)
:::

## Advanced level {level=3}

### A saved list and a back-end check

The page hides taken slots, but the page is **not the authority**: a second browser tab may have booked the same slot a moment ago, and a clever visitor can call the booking function directly. The final check belongs to the back end. We pretend: `src/bookingApi.js` keeps the list in `localStorage`, waits a little like a network, and **checks for a conflict at the moment of booking**, reading the list fresh:

```js file=src/bookingApi.js
import { isOverlap, DEFAULT_HOURS } from './slots.js'
import { makeBookings } from './seed.js'

// A pretend back end: the "database" is localStorage. The checks that matter live here, not in the page.
const BOOKINGS_KEY = 'booking-list'
const HOURS_KEY = 'booking-hours'

const read = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key))
  } catch {
    return null
  }
}

const wait = () => new Promise((resolve) => setTimeout(resolve, 400 + Math.random() * 300))

export const loadBookings = () => {
  const saved = read(BOOKINGS_KEY)
  if (saved) return saved
  const seeded = makeBookings()
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(seeded))
  return seeded
}

export const loadHours = () => read(HOURS_KEY) ?? DEFAULT_HOURS
export const saveHours = (hours) => localStorage.setItem(HOURS_KEY, JSON.stringify(hours))

// Reads the list again at the moment of booking: another tab may have taken the slot since the page was drawn.
export const createBooking = async (data) => {
  await wait()
  const list = loadBookings()
  if (list.some((booking) => booking.date === data.date && isOverlap(booking, data))) throw new Error('conflict')
  const booking = { id: crypto.randomUUID(), ...data }
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify([...list, booking]))
  return booking
}

export const cancelBooking = (id) => {
  const list = loadBookings().filter((booking) => booking.id !== id)
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(list))
  return list
}
```

The same `isOverlap` function runs here and in the page: one rule, written once. `loadBookings` makes the made-up bookings the very first time, and saves them so they stay. In `App` start from it (`useState(loadBookings)`, the whole file is below), and in `Booking` the `book` function now waits for the back end and handles the "someone was faster" case:

```jsx file=src/components/Booking.jsx
import { createBooking, loadBookings } from '../bookingApi.js'

// …in Booking:
const [notice, setNotice] = useState('')

const book = async (person) => {
  try {
    const booking = await createBooking({ date, start: slot.start, end: slot.end, serviceId, ...person })
    setBookings([...bookings, booking])
    setDone(booking)
  } catch (failure) {
    if (failure.message !== 'conflict') throw failure // the form shows other errors
    // Someone else was faster: show what they booked, and ask for another time.
    setBookings(loadBookings())
    setStart(null)
    setNotice('Someone just took this time. Please choose another.')
  }
}

// …in the "3. Choose a time" section, above the grid, and clear the notice when a new time is picked:
{notice && (
  <p className="bk__error" role="alert">
    {notice}
  </p>
)}
<SlotGrid slots={slots} value={start} onChange={(value) => { setStart(value); setNotice('') }} />
```

`App.jsx` now starts from the saved list (`loadBookings` instead of `makeBookings`):

```jsx file=src/App.jsx
import { useState } from 'react'
import './App.css'
import { loadBookings } from './bookingApi.js'
import Booking from './components/Booking.jsx'
import { DEFAULT_HOURS } from './slots.js'

const App = () => {
  const [bookings, setBookings] = useState(loadBookings)

  return (
    <main className="bk">
      <h1 className="bk__title">Moonlight Studio</h1>
      <Booking bookings={bookings} setBookings={setBookings} hours={DEFAULT_HOURS} />
    </main>
  )
}

export default App
```

An error that is not a conflict is thrown again, on purpose: the form catches it and shows the message under its button.

:::check Check
Book something and reload: your booking is still there, and its time is greyed out. Now the two-tab test: open the page in **two tabs**, choose the same service, day and time in both and press "Book" in the first. In the second tab (which still shows the slot as free) press "Book" too: after the short wait it says "Someone just took this time" and the grid refreshes with the slot taken.
:::

### The owner's tab: opening hours and cancelling

The opening hours become state in `App`, saved on every change, with a second tab that edits them. The new `App.jsx` (two tab buttons under the title, `aria-pressed` tells which one is on, then the chosen tab):

`useEffect` runs code after the screen is drawn, and again when a value in its list changes: here it saves the hours whenever `hours` changes.

```jsx file=src/App.jsx
import { useEffect, useState } from 'react'
import './App.css'
import { loadBookings, loadHours, saveHours } from './bookingApi.js'
import Admin from './components/Admin.jsx'
import Booking from './components/Booking.jsx'

const App = () => {
  const [tab, setTab] = useState('book')
  const [bookings, setBookings] = useState(loadBookings)
  const [hours, setHours] = useState(loadHours)

  useEffect(() => {
    saveHours(hours)
  }, [hours])

  return (
    <main className="bk">
      <h1 className="bk__title">Moonlight Studio</h1>
      <div className="bk__tabs">
        <button type="button" className="bk__tab" aria-pressed={tab === 'book'} onClick={() => setTab('book')}>
          Book
        </button>
        <button type="button" className="bk__tab" aria-pressed={tab === 'manage'} onClick={() => setTab('manage')}>
          Manage
        </button>
      </div>
      {tab === 'book' ? (
        <Booking bookings={bookings} setBookings={setBookings} hours={hours} />
      ) : (
        <Admin bookings={bookings} setBookings={setBookings} hours={hours} setHours={setHours} />
      )}
    </main>
  )
}

export default App
```

`src/components/Admin.jsx` lists the weekdays (Monday first) with a checkbox for open/closed and two time fields, and below it all the bookings with a cancel button:

```jsx file=src/components/Admin.jsx
import { cancelBooking } from '../bookingApi.js'
import { formatTime, parseTime } from '../dates.js'
import { SERVICES } from '../services.js'

const DAYS = [1, 2, 3, 4, 5, 6, 0] // Monday first

const Admin = ({ bookings, setBookings, hours, setHours }) => {
  const dayName = (day) => new Intl.DateTimeFormat('en-GB', { weekday: 'long' }).format(new Date(2024, 0, 7 + day)) // 2024-01-07 was a Sunday
  const sorted = [...bookings].sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start)

  const setOpen = (day, isOpen) => setHours({ ...hours, [day]: isOpen ? [540, 1020] : null })
  const setTime = (day, index, text) => {
    const range = [...hours[day]]
    range[index] = parseTime(text)
    if (range[0] < range[1]) setHours({ ...hours, [day]: range }) // never close before opening
  }

  return (
    <>
      <p className="bk__muted">This tab needs no login. In a real booking system only the owner would see it (that takes a login and a real server).</p>
      <section className="bk__section">
        <h2>Opening hours</h2>
        <ul className="bk__hours">
          {DAYS.map((day) => (
            <li key={day}>
              <span>{dayName(day)}</span>
              <label>
                <input type="checkbox" checked={Boolean(hours[day])} onChange={(event) => setOpen(day, event.target.checked)} /> Open
              </label>
              {hours[day] ? (
                <span className="bk__times">
                  <input className="bk__input" type="time" step="1800" value={formatTime(hours[day][0])} onChange={(event) => setTime(day, 0, event.target.value)} aria-label={`${dayName(day)} opens`} />
                  –
                  <input className="bk__input" type="time" step="1800" value={formatTime(hours[day][1])} onChange={(event) => setTime(day, 1, event.target.value)} aria-label={`${dayName(day)} closes`} />
                </span>
              ) : (
                <span className="bk__muted">Closed</span>
              )}
            </li>
          ))}
        </ul>
      </section>
      <section className="bk__section">
        <h2>Bookings</h2>
        {sorted.length === 0 && <p className="bk__muted">No bookings.</p>}
        <ul className="bk__list">
          {sorted.map((booking) => (
            <li key={booking.id} className="bk__item">
              <span>
                <strong>{booking.date}</strong> {formatTime(booking.start)}–{formatTime(booking.end)} · {SERVICES.find((item) => item.id === booking.serviceId).name} · {booking.name}
              </span>
              <button type="button" className="bk__button bk__button--ghost bk__button--small" onClick={() => setBookings(cancelBooking(booking.id))}>
                Cancel
              </button>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}

export default Admin
```

Add the opposite of `formatTime` to `dates.js`:

```js file=src/dates.js
// "09:30" -> minutes since midnight
export const parseTime = (text) => {
  const [hours, minutes] = text.split(':').map(Number)
  return hours * 60 + minutes
}
```

The hours are plain data (`{ 1: [540, 1020], 0: null, … }`), so the owner's change flows through `slotsFor` into the calendar with no new logic: that is the payoff of calculating instead of storing. Bookings made earlier stay where they are, even if they now fall outside the hours: changing the hours never silently deletes a customer's booking.

:::check Check
In "Manage" untick "Open" on Wednesday and switch to "Book": every Wednesday is greyed out. Set Saturday to 10:00–12:00 and pick "Colour and style" (90 minutes): a Saturday then offers only 10:00 and 10:30. Cancel a booking in the list: switch back and that time is free again. Reload: the hours and the list are as you left them. The lesson is done: commit.
:::

:::mistake Common mistake
Storing a booking as a `Date` made from a local time and sending it to a server in another time zone: 10:00 in Budapest becomes 09:00 or 01:00 somewhere else, and customers arrive an hour off. We avoided it by keeping the day as text and the time as minutes in the *studio's* time. A real system stores which time zone the studio is in, and converts only for display.
:::

:::try Try it
Add a "buffer" of 15 minutes after every booking (a cleaning time) by extending `end` in the overlap test. Or a **week view** that shows the free slots of seven days at once, using `dateKey` plus a number of days. A real studio would also email a reminder the day before, which needs a server that sends mail: the booking data you built here is exactly what that server would read.
:::

# What we build

A window to the sky: the **astronomy picture of the day**, with its title and explanation, a calendar to visit any earlier day,
favorites, and a gallery of the days before. The picture comes from a server, so you practise loading and
error states with a `useFetch` hook, and learn three new things: handling **dates**, showing a different thing depending on what
the server sends (a picture on some days, a video on others), and **caching**, so the same day is never asked for twice.

The server is the course's pretend one (`src/fakeApi.js`): it has a picture for every day of the past, drawn in code, so there
are no image files and no API key.

:::levels
- Today's picture with its title and explanation. | about 1.5 hours
- A date picker for the archive, video days, and favorites. | about 2 hours
- A cache, previous / next / random day, and a gallery of the days before with a large view. | about 2 hours
:::

**Helpful to know (recommended, not required):** loading data with `fetch`, loading and error states, and custom hooks. Each is explained where it first appears.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 15-space-explorer/start https://github.com/mazsola739/rika-mentoring.git space-explorer
cd space-explorer
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `space-explorer` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows the title "Space Explorer". `src/App.css` is ready (classes `space`, `space__card`, …). `src/useFetch.js` is
a ready [[custom hook|custom hook]] that loads data, `src/fakeApi.js` the pretend server and `src/useLocalStorage.js` a hook that keeps a value in the browser.
:::

### What day is it?

The server wants a date as text in the form `2025-03-01` (year, month, day). That form is also what `<input type="date">` uses.
JavaScript has a `Date` object, and its `toISOString()` gives a text like `2025-03-01T09:30:00.000Z`: the first ten characters are
exactly the day. Create `src/dates.js`, a small file for everything about dates:

```jsx file=src/dates.js
// Dates travel as text in the form 2025-03-01 (what <input type="date"> and the server both use).
export const todayISO = () => new Date().toISOString().slice(0, 10)
```

:::concept Time zones
`toISOString()` always speaks in UTC, the time at the zero meridian. Late in the evening in another country, "today" there may
be "tomorrow" in UTC. For a picture-of-the-day app a few hours of difference do not matter, and everything stays simple. Dates in
real apps with real deadlines need more care.
:::

### Asking for the picture

A hook is a function starting with `use` that gives a component an ability. `useFetch(url)` asks the address for data and gives back `data`, `loading` (still waiting), `error` and `reload` (ask again); it asks again when the address changes. The address is `/api/apod?date=…`. Replace the content of `src/App.jsx`:

```jsx file=src/App.jsx mark=1-4,7-11,16-24
import './App.css'
import { todayISO } from './dates.js'
import { useFetch } from './useFetch.js'

function App() {
  const date = todayISO()
  const { data, loading, error, reload } = useFetch(`/api/apod?date=${date}`)

  return (
    <main className="space">
      <h1 className="space__title">Space Explorer</h1>

      {loading && !data && <p className="space__status">Loading the picture…</p>}
      {error && (
        <p className="space__error">
          Could not load it: {error}{' '}
          <button type="button" className="space__chip" onClick={reload}>
            Try again
          </button>
        </p>
      )}
      {data && (
        <article className="space__card">
          <img className="space__image" src={data.url} alt={data.title} />
          <h2 className="space__name">{data.title}</h2>
          <p className="space__date">{data.date}</p>
          <p className="space__text">{data.explanation}</p>
        </article>
      )}
    </main>
  )
}

export default App
```

Three conditions, three sections of the page. `loading && !data` shows the "loading" line only when there is nothing to show yet.
The `alt` text of the image is its title: a screen reader reads it, and so does the browser if the picture fails.

:::check Check
After a moment the picture of today appears with a title, a date and an explanation. If you cannot see a picture and the
explanation says "Time-lapse", today is a video day: the server sends no picture for those. The next steps handle it.
:::

## Intermediate level {level=2}

### Choosing a day

The date becomes [[state]] (`useState`: a value the component remembers; changing it draws the screen again), and a date input changes it. The attribute `max` stops the browser from offering days in the future (the
server would answer with an error for them, so we also guard in the code):

```jsx file=src/App.jsx
import { useState } from 'react'

// …inside App, instead of `const date = todayISO()`:
const today = todayISO()
const [date, setDate] = useState(today)

const goTo = (value) => value && value <= today && setDate(value)

// …in the JSX, under the title:
<div className="space__bar">
  <label className="space__field">
    Day
    <input
      className="space__input"
      type="date"
      max={today}
      value={date}
      onChange={(event) => goTo(event.target.value)}
    />
  </label>
</div>
```

Dates in this form can be compared as texts: `'2025-03-01' < '2025-03-02'` is true, because the most important part (the year)
comes first. `value &&` ignores an empty field (the user cleared it).

When `date` changes, the URL passed to `useFetch` changes, and the hook asks again: nothing else to write. That is the gain of a
hook.

:::check Check
Pick another day: "Loading the picture…" for a moment, then a different picture and title. Two visits to the same day show the
same picture, the server is predictable.
:::

### Pictures and videos

Some days the server sends `media_type: 'video'`, and there is no picture in `url`. Putting `null` into an `<img src>` would show
a broken image. A day can be one of two kinds, so the picture needs its own component that chooses. Create
`src/components/Picture.jsx`:

```jsx file=src/components/Picture.jsx
function Picture({ item }) {
  if (item.media_type === 'image') return <img className="space__image" src={item.url} alt={item.title} />
  return <div className="space__video">This day is a video: a time-lapse of the sky. Read about it below.</div>
}

export default Picture
```

With a real service, the video branch would be a `<video src>` or an `<iframe>` with the video's address; the pretend server has
no video file, so we show a note. In `App`, use it instead of the `<img>`:

```jsx file=src/App.jsx mark=1,4
import Picture from './components/Picture.jsx'

// …inside the article, instead of the <img> line:
<Picture item={data} />
```

:::check Check
Click through a few days until the title says "Time-lapse": the dashed note appears instead of a picture, and the explanation is
still there.
:::

:::mistake Common mistake
Rendering `<img src={data.url}>` without asking the media type. The error shows only on certain days, and testing on today's
picture alone will not find it. When the data can be of several kinds, test each kind.
:::

### Favorites

A day that you like should be easy to find again. A favorite is a small object, `{ date, title }`, and the list lives in
`localStorage` (the browser's small storage, kept after a refresh) through `useLocalStorage`, which works like `useState` but also saves the value under the given name. A button toggles the current day: if it is already a favorite, remove it, else add it.

```jsx file=src/App.jsx mark=1,4-8,11-12,16-25
import { useLocalStorage } from './useLocalStorage.js'

// …inside App:
const [favorites, setFavorites] = useLocalStorage('space-favorites', [])
const isFavorite = favorites.some((item) => item.date === date)
const toggleFavorite = () =>
  setFavorites(isFavorite ? favorites.filter((item) => item.date !== date) : [...favorites, { date, title: data.title }])

// …inside the article, after the explanation:
<button type="button" className="space__button space__button--ghost" onClick={toggleFavorite}>
  {isFavorite ? 'Favorite ★' : 'Favorite'}
</button>

// …and under the article, a list:
<section className="space__card">
  <h2 className="space__name">Your favorites</h2>
  <div className="space__chips">
    {favorites.length === 0 && <span className="space__status">No favorite days yet.</span>}
    {favorites.map((item) => (
      <button key={item.date} type="button" className="space__chip" onClick={() => setDate(item.date)}>
        {item.date} · {item.title}
      </button>
    ))}
  </div>
</section>
```

The title is saved with the date, so the list can show it without asking the server for every favorite. The `key` on each button is a unique value by which React tells list items apart.

:::check Check
Mark two days as favorites: two buttons appear in the list. Click one: the page jumps to that day. Click "Favorite ★" on a day
to remove it. Refresh: the list is still there. Commit the intermediate level.
:::

## Advanced level {level=3}

### Remember what was loaded

Clicking back to a day you saw a minute ago asks the server again, and shows the loading line again. A **cache** is a place
that remembers answers: if the day is known, answer at once. Create `src/apod.js`, which replaces `useFetch` for this app:

```jsx file=src/apod.js
import { useEffect, useState } from 'react'
import { fakeFetch } from './fakeApi.js'

const cache = new Map() // date -> answer, kept while the page is open

// The picture of one day. A day that was loaded once is never asked for again.
export async function getApod(date) {
  if (cache.has(date)) return cache.get(date)
  const res = await fakeFetch(`/api/apod?date=${date}`)
  const body = await res.json()
  if (!res.ok) throw new Error(body.message)
  cache.set(date, body)
  return body
}

export function useApod(date) {
  const [state, setState] = useState({ data: null, loading: true, error: null })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let ignore = false
    setState({ data: cache.get(date) ?? null, loading: !cache.has(date), error: null })
    getApod(date)
      .then((data) => !ignore && setState({ data, loading: false, error: null }))
      .catch((error) => !ignore && setState({ data: null, loading: false, error: error.message }))
    return () => {
      ignore = true
    }
  }, [date, attempt])

  return { ...state, reload: () => setAttempt((n) => n + 1) }
}
```

[[useEffect]] runs code after React has drawn the screen, again when a value in its list changes; the function it returns (the cleanup) runs before that, so a late answer is ignored. A `Map` is like an object with any value as a key, with `has`, `get` and `set`. It lives **outside** the components, at the top of
the file: it stays when components come and go, so every part of the app shares it. `getApod` is a plain function (usable
anywhere, also for the gallery below), and `useApod` is the hook around it, with the same `data`, `loading`, `error` and
`reload` as `useFetch`. In `App`, swap one import and one line:

```jsx file=src/App.jsx mark=1,4
import { useApod } from './apod.js'

// …inside App, instead of the useFetch line:
const { data, loading, error, reload } = useApod(date)
```

The cache is lost when the page is refreshed. That is fine for pictures: the server's answer for a past day never changes.

:::check Check
Visit three days, then go back to the first: the picture is there at once, without "Loading…". Refresh: loading again.
:::

### Previous, next, random

Browsing an archive means moving by one day. Add two helpers to `src/dates.js`:

```jsx file=src/dates.js mark=1-6,8
// The date `days` days after (or, negative, before) `iso`.
export function shiftDate(iso, days) {
  const day = new Date(`${iso}T00:00:00Z`)
  day.setUTCDate(day.getUTCDate() + days)
  return day.toISOString().slice(0, 10)
}

export const randomDate = () => shiftDate(todayISO(), -Math.floor(Math.random() * 365))
```

`setUTCDate` accepts values outside the month (day 32, day 0) and rolls over to the next or previous month correctly, so
no one has to count the days of the months. Three buttons use them, next to the date field (the "next" one is disabled on today):

```jsx file=src/App.jsx
import { randomDate, shiftDate, todayISO } from './dates.js'

// …in the "space__bar" div, after the date label:
<button type="button" className="space__button space__button--ghost" aria-label="Previous day" onClick={() => goTo(shiftDate(date, -1))}>
  ←
</button>
<button type="button" className="space__button space__button--ghost" disabled={date >= today} aria-label="Next day" onClick={() => goTo(shiftDate(date, 1))}>
  →
</button>
<button type="button" className="space__button space__button--ghost" onClick={() => setDate(randomDate())}>
  Random day
</button>
```

:::check Check
← and → move one day, also across a month boundary (go back from the first of a month). On today, → is disabled. "Random day" jumps
somewhere in the last year.
:::

### The days before, in a gallery

Under the main picture, a grid of the six days before the chosen one, each a small thumbnail. A click opens a larger view in a
`<dialog>`: a built-in HTML element that is a window above the page, with a dimmed backdrop, that closes on ++Esc++. We need a
**ref** (made with `useRef`: a box whose `.current` React fills with the element that has `ref={…}`) to call its `showModal()` method, because opening is an action, not something you describe in JSX. Create
`src/components/Gallery.jsx`:

```jsx file=src/components/Gallery.jsx mark=7-8,10-19,21-23,28-38
import { useEffect, useRef, useState } from 'react'
import { getApod } from '../apod.js'
import { shiftDate } from '../dates.js'
import Picture from './Picture.jsx'

// The six days before `date`; a click opens one in a large view.
function Gallery({ date }) {
  const [items, setItems] = useState([])
  const [selected, setSelected] = useState(null)
  const dialog = useRef(null)

  useEffect(() => {
    let ignore = false
    const days = [1, 2, 3, 4, 5, 6].map((n) => shiftDate(date, -n))
    Promise.all(days.map(getApod))
      .then((list) => !ignore && setItems(list))
      .catch(() => !ignore && setItems([]))
    return () => {
      ignore = true
    }
  }, [date])

  useEffect(() => {
    if (selected) dialog.current.showModal()
  }, [selected])

  if (items.length === 0) return null

  return (
    <section className="space__card">
      <h2 className="space__name">The six days before</h2>
      <div className="space__gallery">
        {items.map((item) => (
          <button key={item.date} type="button" className="space__thumb" onClick={() => setSelected(item)}>
            <Picture item={item} />
            <span>{item.date}</span>
          </button>
        ))}
      </div>
      <dialog ref={dialog} className="space__dialog" onClose={() => setSelected(null)}>
        {selected && (
          <>
            <Picture item={selected} />
            <h3 className="space__name">{selected.title}</h3>
            <p className="space__text">{selected.explanation}</p>
            <form method="dialog">
              <button className="space__button">Close</button>
            </form>
          </>
        )}
      </dialog>
    </section>
  )
}

export default Gallery
```

`days.map(getApod)` starts six requests at once, and `Promise.all` waits until **all** of them are done, giving the answers in the same
order. Thanks to the cache, days that were visited cost nothing. A `<form method="dialog">` closes the dialog when its button is
clicked, without any code, and the dialog's `onClose` event (it also fires for ++Esc++) clears `selected`. At the end of `App`'s
`<main>`, after the favorites, add the gallery:

```jsx file=src/App.jsx mark=1,4
import Gallery from './components/Gallery.jsx'

// …in the JSX, as the last child of <main>:
<Gallery date={date} />
```

:::check Check
Six thumbnails appear under the favorites; go to another day and they change. Click one: a large picture opens with its
explanation, and ++Esc++ or the "Close" button closes it. A video day shows the dashed note as its thumbnail.
:::

:::try Try it
Let a click on the dialog's title jump to that day (`setDate(selected.date)` and close). Or load ten days with a "Load more" button
that grows a number in state. A real service also lets you ask for a whole range of dates in one request: then one
`useFetch` call would replace the six.
:::

# What we build

A movie finder: type a title, see matching movies with their posters, open one for the details, and keep your favorites. It is the first
app with **several pages**, so you meet **routing**: the address in the browser decides what is on the screen, and the Back button
works. Along the way the search becomes **smart**: it waits until you stop typing (debounce) before it asks the server, and it
lives in the address, so a search can be bookmarked and shared.

The movies come from the course's pretend server (`src/fakeApi.js`): twelve made-up films with posters drawn in code, answering
`/api/movies?q=moon&page=1`, like a real movie database would.

:::levels
- A search box and a grid of results with titles and posters. | about 1.5 hours
- Search as you type with a debounce, empty and error states, and a detail page with React Router. | about 2.5 hours
- Page numbers, the search kept in the address, and favorites on their own page. | about 2 hours
:::

**Helpful to know (recommended, not required):** components, props, state, `useEffect`, `fetch` and custom hooks. Each is explained where it first appears.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 20-movie-search/start https://github.com/mazsola739/rika-mentoring.git movie-search
cd movie-search
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `movie-search` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows the title "Movie Search". `src/App.css` is ready (classes `movies`, `movies__grid`, `movies__card`, …).
`src/fakeApi.js` is the pretend server, `src/useFetch.js` a ready [[custom hook|custom hook]] that loads data, `src/useLocalStorage.js` a hook that keeps a value in the browser. The
exercise's `package.json` already lists `react-router-dom`, which `npm install` downloaded: it is used at the intermediate level.
:::

### A search box

A search is a **request** with a word in it: `/api/movies?q=moon`. Everything after the `?` is the **query string**: names and values
for the server. The text must be made safe for an address (spaces and `&` would break it), which `encodeURIComponent` does. We keep two pieces
of [[state]] (`useState`: a value the component remembers; changing it draws the screen again): what is in the box (`text`), and what we searched for (`query`); pressing Enter in a form copies one into the other. The
results come from `useFetch(url)`, a hook (a function starting with `use`) that gives back `data`, `loading` (still waiting), `error` and `reload`, and asks again whenever the address changes:

```jsx file=src/App.jsx mark=1-3,6-7,9-12,17-27
import { useState } from 'react'
import './App.css'
import { useFetch } from './useFetch.js'

function App() {
  const [text, setText] = useState('')
  const [query, setQuery] = useState('')
  const { data, loading, error } = useFetch(`/api/movies?q=${encodeURIComponent(query)}`)

  const search = (event) => {
    event.preventDefault()
    setQuery(text.trim())
  }

  return (
    <main className="movies">
      <h1 className="movies__title">Movie Search</h1>
      <form onSubmit={search}>
        <input
          className="movies__input"
          type="search"
          value={text}
          placeholder="Movie title…"
          aria-label="Search"
          onChange={(event) => setText(event.target.value)}
        />
      </form>
      {loading && !data && <p className="movies__status">Loading movies…</p>}
      {error && <p className="movies__error">Error: {error}</p>}
      {data && <p className="movies__status">{data.total} movies</p>}
    </main>
  )
}

export default App
```

An empty query returns everything, as the server's own rule: no word means no filter. The server sends six films to a page, so
the count says 12, but `data.results` holds the first 6.

:::check Check
At the start "12 movies" appears after a moment. Type `moon`, press Enter: "1 movies" (a film called Moon Garden). A word that matches
nothing: "0 movies".
:::

### Posters and titles

Each movie becomes a card. The `data.results` array holds objects `{ id, title, year, rating, overview, poster }` (the poster is a picture
drawn in code, so it is just a URL for the `<img>`). Create `src/components/MovieCard.jsx`:

```jsx file=src/components/MovieCard.jsx
function MovieCard({ movie }) {
  return (
    <li className="movies__card">
      <img className="movies__poster" src={movie.poster} alt="" />
      <h2 className="movies__name">{movie.title}</h2>
      <p className="movies__meta">{movie.year}</p>
    </li>
  )
}

export default MovieCard
```

The poster has an empty `alt=""`: the title is right beside it, and a decorative picture should not be read out twice. `movie` is a [[prop|props]] (an input from the parent component), and in the list each card gets a `key`, a unique value by which React tells the items apart. In `App`, replace the
"movies" count line:

```jsx file=src/App.jsx mark=1,4-8
import MovieCard from './components/MovieCard.jsx'

// …instead of the `{data && …}` line:
{data && (
  <ul className="movies__grid">
    {data.results.map((movie) => (
      <MovieCard key={movie.id} movie={movie} />
    ))}
  </ul>
)}
```

:::check Check
A grid of colored posters with titles and years. Search `garden`: just the films with that word in the title or the overview. Commit the
beginner level.
:::

## Intermediate level {level=2}

### Search as you type

Most people expect results without pressing Enter. The simple way, a request on every keystroke, is wasteful: typing "moon" sends four
requests, and the first ones are thrown away. A **debounce** waits until the typing has **paused** (say 400 ms) and only then uses the value. It
is one more small hook, `src/useDebounce.js`:

```jsx file=src/useDebounce.js mark=5-8
import { useEffect, useState } from 'react'

// Gives back `value`, but only after it has stopped changing for `delay` milliseconds.
export function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debounced
}
```

[[useEffect]] runs code after React has drawn the screen, again when a value in its list changes; the function it returns (the cleanup) runs before that. So every change of `value` starts a timer, and **cancels the previous one** in the cleanup: only if 400 ms pass without another change, the timer
finishes and `debounced` takes the value. Now the form is not needed:

```jsx file=src/App.jsx mark=1,3-4,6-12
import { useDebounce } from './useDebounce.js'

// …inside App, instead of the query state and the search function:
const query = useDebounce(text.trim(), 400)

// …and the form becomes just the input:
<input
  className="movies__input"
  type="search"
  value={text}
  placeholder="Movie title…"
  aria-label="Search"
  onChange={(event) => setText(event.target.value)}
/>
```

To see how often the server is asked, temporarily add `console.log(url)` in `src/useFetch.js`, on the line above `fakeFetch(url)`.
(The pretend server runs inside the page, so the browser's Network tab shows nothing.)

:::check Check
Type `paper` slowly and then quickly: the grid updates about half a second after you stop. When you type fast, the browser console
(++F12++) gets one new line, ending in `q=paper`, not five. There is no Enter needed. Then delete the `console.log` line.
:::

### Nothing found, or something went wrong

Two states are still missing: a search with **no results** (a different thing from "still loading"), and a **failed** request, with a way to try again. The hook
gives `reload`:

```jsx file=src/App.jsx mark=1,3-7,9-10
const { data, loading, error, reload } = useFetch(`/api/movies?q=${encodeURIComponent(query)}`)

// …instead of the error line, and after the loading line:
{error && (
  <p className="movies__error">
    Error: {error} <button type="button" className="movies__button" onClick={reload}>Try again</button>
  </p>
)}
{data && data.results.length === 0 && <p className="movies__status">No results for “{query}”.</p>}
{data && data.results.length > 0 && ( …the grid… )}
```

To see the error, temporarily add these two lines to `src/App.jsx`: the import next to the other imports, and the call below the
imports, outside `App`. Then type a few searches, press "Try again", and remove both lines.

```jsx file=src/App.jsx
import { fakeApi } from './fakeApi.js'

fakeApi.config({ failRate: 0.5 })
```

### Routing with React Router

Until now the whole app is one screen. A movie needs **its own page**, with its own address, so that Back works and the link can be sent to a friend.
That is **routing**: the part of the address decides which component is shown. React Router is the usual library for it. We use the
hash version, `HashRouter`, which keeps the page in the part after `#`, so it works on any static hosting.

First move the search screen out of `App` into its own file, `src/pages/Search.jsx`. It gets the state, the hooks and everything
inside `<main>` except the title, returned in a fragment `<>…</>` instead of `<main>`:

```jsx file=src/pages/Search.jsx
import { useState } from 'react'
import MovieCard from '../components/MovieCard.jsx'
import { useDebounce } from '../useDebounce.js'
import { useFetch } from '../useFetch.js'

function Search() {
  const [text, setText] = useState('')
  const query = useDebounce(text.trim(), 400)
  const { data, loading, error, reload } = useFetch(`/api/movies?q=${encodeURIComponent(query)}`)

  return (
    <>
      <input
        className="movies__input"
        type="search"
        value={text}
        placeholder="Movie title…"
        aria-label="Search"
        onChange={(event) => setText(event.target.value)}
      />
      {loading && !data && <p className="movies__status">Loading movies…</p>}
      {error && (
        <p className="movies__error">
          Error: {error} <button type="button" className="movies__button" onClick={reload}>Try again</button>
        </p>
      )}
      {data && data.results.length === 0 && <p className="movies__status">No results for “{query}”.</p>}
      {data && data.results.length > 0 && (
        <ul className="movies__grid">
          {data.results.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </ul>
      )}
    </>
  )
}

export default Search
```

Then `App` only decides which page to show. Replace the whole `src/App.jsx` with this (it also imports `Detail.jsx`, which you create
in the next step, "A detail page", so the page shows an error until then):

```jsx file=src/App.jsx
import { HashRouter, NavLink, Route, Routes } from 'react-router-dom'
import './App.css'
import Detail from './pages/Detail.jsx'
import Search from './pages/Search.jsx'

function App() {
  return (
    <HashRouter>
      <main className="movies">
        <h1 className="movies__title">Movie Search</h1>
        <nav className="movies__nav">
          <NavLink to="/" end>Search</NavLink>
        </nav>
        <Routes>
          <Route path="/" element={<Search />} />
          <Route path="/movie/:id" element={<Detail />} />
        </Routes>
      </main>
    </HashRouter>
  )
}

export default App
```

`<Routes>` shows the **first** route whose `path` fits the address. `:id` is a **parameter**: `/movie/3` and `/movie/7` both fit, and the page
can ask which. `NavLink` is a link that does not reload the page and gets the class `active` on the current page (the CSS styles it). In the card, the poster
and the title become a link to the movie:

```jsx file=src/components/MovieCard.jsx
import { Link } from 'react-router-dom'

// …inside the <li>:
<Link to={`/movie/${movie.id}`}>
  <img className="movies__poster" src={movie.poster} alt="" />
  <h2 className="movies__name">{movie.title}</h2>
  <p className="movies__meta">{movie.year}</p>
</Link>
```

### A detail page

`useParams()` returns the parameters of the address (`{ id: '3' }`), and `/api/movies/3` returns that one movie. Create `src/pages/Detail.jsx`:

```jsx file=src/pages/Detail.jsx mark=6-7
import { Link, useParams } from 'react-router-dom'
import { useFetch } from '../useFetch.js'

function Detail() {
  const { id } = useParams()
  const { data: movie, loading, error } = useFetch(`/api/movies/${id}`)

  return (
    <>
      <Link to="/">← Back to search</Link>
      {loading && <p className="movies__status">Loading movies…</p>}
      {error && <p className="movies__error">This movie was not found.</p>}
      {movie && (
        <article className="movies__detail">
          <img className="movies__poster" src={movie.poster} alt="" />
          <div>
            <h2 className="movies__title">{movie.title}</h2>
            <p className="movies__meta">
              {movie.year} · Rating: {movie.rating} / 10
            </p>
            <p>{movie.overview}</p>
          </div>
        </article>
      )}
    </>
  )
}

export default Detail
```

`data: movie` renames the property while taking it apart, so the code reads naturally.

:::check Check
Click a card: the address changes (`#/movie/3`) and the detail page appears. The browser's Back button returns to the list (the search
text is gone for now; the next level fixes that). Open `#/movie/99` by hand: "This movie was not found.", the pretend server's 404. Commit.
:::

:::mistake Common mistake
Using a normal `<a href="/movie/3">` between pages. It makes the browser **reload everything**, and the app starts again from nothing. Inside a React Router app use
`Link` and `NavLink` (and for code, the `useNavigate` hook).
:::

## Advanced level {level=3}

### Pages, and the search in the address

The search text should live in the address, `#/?q=moon&page=2`: then Back goes to the earlier search and a link shares it. The query string is state
that the **router** keeps, through `useSearchParams` (it works like `useState`, but its value is in the address). The debounced text is written
there, and the request uses it:

```jsx file=src/pages/Search.jsx
import { useEffect, useState } from 'react' // replaces the old `useState` import
import { useSearchParams } from 'react-router-dom'

// …inside Search, replace the `text` state, the `query` line and the `useFetch` line with:
const [params, setParams] = useSearchParams()
const q = params.get('q') ?? ''
const page = Number(params.get('page')) || 1
const [text, setText] = useState(q) // what is in the box, starting from the address
const typed = useDebounce(text, 400)
const { data, loading, error, reload } = useFetch(`/api/movies?q=${encodeURIComponent(q)}&page=${page}`)

// Once typing stops, the new text goes into ?q= (and the page starts again at 1).
useEffect(() => {
  if (typed !== q) setParams(typed ? { q: typed } : {})
}, [typed])

// The address changed without typing (the Back button, a link): show its text in the box.
useEffect(() => {
  if (q !== typed) setText(q)
}, [q])

const goTo = (next) => setParams(q ? { q, page: next } : { page: next })
```

The two effects work in opposite directions: the first writes what you typed into the address, the second copies the address
back into the box when it changes by itself. When the first one has just written your text, `q` and `typed` are the same, so the
second does nothing and does not overwrite your letters. In the "no results" line, change `{query}` to `{q}`.

`params.get('page')` is text (or `null`), so `Number(…) || 1` makes it a number, 1 when missing. The server answers with `page`, `totalPages` and `total`, and two buttons
walk through the pages:

Put them in `Search` under the grid, just before the closing `</>`. They only appear when there is something to page through:

```jsx file=src/pages/Search.jsx
{data && data.results.length > 0 && (
  <div className="movies__pager">
    <button type="button" className="movies__button movies__button--ghost" disabled={page <= 1} onClick={() => goTo(page - 1)}>
      Previous
    </button>
    <span>Page {data.page} of {data.totalPages}</span>
    <button type="button" className="movies__button movies__button--ghost" disabled={page >= data.totalPages} onClick={() => goTo(page + 1)}>
      Next
    </button>
  </div>
)}
```

Empty the search box to see all twelve films on two pages (six per page).

:::check Check
Search `s`: the address shows `?q=s`. Go to page 2, open a movie, press Back: you are on page 2 of the same search. Reload the page: the search
and the page are still there, and the box shows the text.
:::

### Favorites

A heart on every card, and a page of favorites. The list lives in `localStorage` (the browser's small storage, kept after a refresh); `useLocalStorage` works like `useState` but also saves the value there. A small hook keeps the three operations in one place, and
saves just what a card needs (so the favorites page can show it without asking the server). Create `src/useFavorites.js`:

```jsx file=src/useFavorites.js
import { useLocalStorage } from './useLocalStorage.js'

// The favorite movies, kept in the browser. A favorite is { id, title, year, poster }.
export function useFavorites() {
  const [favorites, setFavorites] = useLocalStorage('movie-favorites', [])
  const isFavorite = (id) => favorites.some((movie) => movie.id === id)
  const toggle = ({ id, title, year, poster }) =>
    setFavorites(isFavorite(id) ? favorites.filter((movie) => movie.id !== id) : [...favorites, { id, title, year, poster }])
  return { favorites, isFavorite, toggle }
}
```

The card gets a heart button (outside of the link, so clicking it does not open the movie), with props `favorite` and `onToggle`:

```jsx file=src/components/MovieCard.jsx
function MovieCard({ movie, favorite, onToggle }) {

// …after the </Link>, inside the <li>:
<button
  type="button"
  className="movies__heart"
  aria-pressed={favorite}
  aria-label={`${favorite ? 'Remove from favorites' : 'Favorite'}: ${movie.title}`}
  onClick={() => onToggle(movie)}
>
  {favorite ? '♥' : '♡'}
</button>
```

In `Search`, import the hook (`import { useFavorites } from '../useFavorites.js'`), then add `const { isFavorite, toggle } = useFavorites()` and `<MovieCard … favorite={isFavorite(movie.id)} onToggle={toggle} />`. The favorites page,
`src/pages/Favorites.jsx`, is the same grid with the saved movies, and a route and a nav link bring it into the app:

```jsx file=src/pages/Favorites.jsx
import MovieCard from '../components/MovieCard.jsx'
import { useFavorites } from '../useFavorites.js'

function Favorites() {
  const { favorites, isFavorite, toggle } = useFavorites()

  if (favorites.length === 0) return <p className="movies__status">No favorite movies yet.</p>
  return (
    <ul className="movies__grid">
      {favorites.map((movie) => (
        <MovieCard key={movie.id} movie={movie} favorite={isFavorite(movie.id)} onToggle={toggle} />
      ))}
    </ul>
  )
}

export default Favorites
```

In `App`: `<Route path="/favorites" element={<Favorites />} />` and `<NavLink to="/favorites">Favorites</NavLink>`. On the detail page, a button
can use the same `toggle(movie)`.

:::check Check
Click hearts on three cards (they fill in), open "Favorites": the three are there. Click a heart there: it leaves the list. Refresh: the list is
kept.
:::

:::try Try it
Add a "sort by rating" button on the search page (copy the array first: `[...data.results].sort(…)`). Or filter by year with a number input, `data.results.filter(…)`:
the pretend server does not filter by year, so the page does it. A real service has endpoints for genres and years too.
:::

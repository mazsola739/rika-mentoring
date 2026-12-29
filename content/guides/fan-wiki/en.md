# What we build

A **fan wiki**: a catalog of the characters of a made-up world, the Silver Valley, with a page for each of them. This is the classic **list and
detail** structure that hides behind almost every content site: a list you can search, filter and page through, and a page for one item with
everything about it and links to related items. You practise routing with a parameter, building a request out of several filters, keeping the filters in
the address, and fetching **two** things on one page.

The data comes from the course's pretend server (`src/fakeApi.js`): twelve characters of five species, answering `/api/characters?species=Glimmerfox&page=1`.

:::levels
- A list of characters with their image and name. | about 1.5 hours
- A page for each character, a search box, and filters for species and status, all from the API. | about 2.5 hours
- Page numbers, more characters of the same species and an episode list on the detail page, and your own editable notes. | about 2 hours
:::

**Helpful to know beforehand** (recommended, not required): state and props, rendering lists, loading data with `useFetch`, `useDebounce`, React Router and `localStorage`.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 23-fan-wiki/start https://github.com/mazsola739/rika-mentoring.git fan-wiki
cd fan-wiki
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `fan-wiki` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows the title "Fan Wiki". `src/App.css` is ready (classes `wiki`, `wiki__grid`, `wiki__card`, …). The exercise has the pretend server (`src/fakeApi.js`)
and the hooks `useFetch`, `useDebounce` and `useLocalStorage`; `react-router-dom` is in its `package.json`.
:::

### The list

One request, and a grid. A character looks like `{ id, name, species, status, origin, image, episodes }`; the answer of the list is `{ page, totalPages, total, results, species }`. A card for each,
`src/components/CharacterCard.jsx`:

```jsx file=src/components/CharacterCard.jsx
function CharacterCard({ character }) {
  return (
    <li className="wiki__card">
      <img className="wiki__image" src={character.image} alt="" />
      <h2 className="wiki__name">{character.name}</h2>
      <p className="wiki__meta">
        {character.species} · {character.status}
      </p>
    </li>
  )
}

export default CharacterCard
```

And in `App`, with the three states of every request (loading, error, ready). `useFetch` is a ready **hook** (a function whose name starts with `use`): it loads the address and gives back `data`, `loading`, `error` and `reload`. The `key` on each card is a unique id that lets React tell the cards apart:

```jsx file=src/App.jsx mark=1-3,6,11-19
import './App.css'
import CharacterCard from './components/CharacterCard.jsx'
import { useFetch } from './useFetch.js'

function App() {
  const { data, loading, error, reload } = useFetch('/api/characters')

  return (
    <main className="wiki">
      <h1 className="wiki__title">Fan Wiki: People of the Silver Valley</h1>
      {loading && !data && <p className="wiki__status">Loading…</p>}
      {error && (
        <p className="wiki__error">
          Error: {error} <button type="button" className="wiki__button" onClick={reload}>Try again</button>
        </p>
      )}
      {data && (
        <ul className="wiki__grid">
          {data.results.map((character) => (
            <CharacterCard key={character.id} character={character} />
          ))}
        </ul>
      )}
    </main>
  )
}

export default App
```

:::check Check
After a moment six colorful squares appear with names like "Aria Mossglen", the species and the status. (The server gives six per page; paging comes at the advanced level.)
Commit the beginner level.
:::

## Intermediate level {level=2}

### A page for each character

Move the list into `src/pages/List.jsx` (the `useFetch` and the grid, returning a fragment `<>…</>`), and let `App` choose pages with a **router**: `react-router-dom` shows a different component for each address, and `HashRouter` keeps the address after a `#`. The new thing is the path `/character/:id`:
`:id` is a **parameter**, the part that is different for each character.

The new `src/pages/List.jsx` (`Detail.jsx` comes a bit further down; until then the page shows an error, because `App` already imports it):

```jsx file=src/pages/List.jsx
import CharacterCard from '../components/CharacterCard.jsx'
import { useFetch } from '../useFetch.js'

function List() {
  const { data, loading, error, reload } = useFetch('/api/characters')

  return (
    <>
      {loading && !data && <p className="wiki__status">Loading…</p>}
      {error && (
        <p className="wiki__error">
          Error: {error} <button type="button" className="wiki__button" onClick={reload}>Try again</button>
        </p>
      )}
      {data && (
        <ul className="wiki__grid">
          {data.results.map((character) => (
            <CharacterCard key={character.id} character={character} />
          ))}
        </ul>
      )}
    </>
  )
}

export default List
```

```jsx file=src/App.jsx
import { HashRouter, Link, Route, Routes } from 'react-router-dom'
import './App.css'
import Detail from './pages/Detail.jsx'
import List from './pages/List.jsx'

function App() {
  return (
    <HashRouter>
      <main className="wiki">
        <h1 className="wiki__title">
          <Link to="/" className="wiki__home">Fan Wiki: People of the Silver Valley</Link>
        </h1>
        <Routes>
          <Route path="/" element={<List />} />
          <Route path="/character/:id" element={<Detail />} />
        </Routes>
      </main>
    </HashRouter>
  )
}

export default App
```

The title is a link to the home page: the usual way back. The card links to the page of the character (`Link` is the router's link: it changes the page without reloading it):

```jsx file=src/components/CharacterCard.jsx
import { Link } from 'react-router-dom'

// …inside the <li>:
<Link to={`/character/${character.id}`}>
  <img className="wiki__image" src={character.image} alt="" />
  <h2 className="wiki__name">{character.name}</h2>
  <p className="wiki__meta">
    {character.species} · {character.status}
  </p>
</Link>
```

The page of one character, `src/pages/Detail.jsx`: `useParams` tells which one, and `/api/characters/:id` returns it with its `origin` and `episodes`:

```jsx file=src/pages/Detail.jsx
import { Link, useParams } from 'react-router-dom'
import { useFetch } from '../useFetch.js'

function Detail() {
  const { id } = useParams()
  const { data: character, loading, error } = useFetch(`/api/characters/${id}`)

  return (
    <>
      <Link to="/">← Back to the list</Link>
      {loading && <p className="wiki__status">Loading…</p>}
      {error && <p className="wiki__error">This character was not found.</p>}
      {character && (
        <article className="wiki__detail">
          <img className="wiki__image" src={character.image} alt="" />
          <div className="wiki__section">
            <h2 className="wiki__title">{character.name}</h2>
            <dl className="wiki__facts">
              <dt>Species</dt>
              <dd>{character.species}</dd>
              <dt>Status</dt>
              <dd>{character.status}</dd>
              <dt>Origin</dt>
              <dd>{character.origin}</dd>
            </dl>
          </div>
        </article>
      )}
    </>
  )
}

export default Detail
```

:::check Check
Click a card: a page with a large image and a list of facts. The Back button and the "Back to the list" link both return. Open `#/character/99` by hand: the "not found" message.
:::

### Search and filters

The list gets three controls: a text search, a species select, a status select. Three small values change the request, so the request is **built** from them. The values live in **state** (`useState`: data the component remembers, and a change redraws it). The ready `useDebounce` hook gives back the text only after typing has paused, so we do not send a request per letter. `URLSearchParams` turns an object into a correct
query string (`q=aria&species=&status=&page=1`), including the escaping of special characters:

```jsx file=src/pages/List.jsx
import { useState } from 'react'
import { useDebounce } from '../useDebounce.js'

// …inside List:
const [text, setText] = useState('')
const [species, setSpecies] = useState('')
const [status, setStatus] = useState('')
const q = useDebounce(text.trim(), 400)
const { data, loading, error, reload } = useFetch(`/api/characters?${new URLSearchParams({ q, species, status })}`)
```

An empty filter is sent as empty (`species=`), and the server reads that as "no filter". The species list should not be typed in by hand: the server **sends the list of species with every answer** (`data.species`), so
the select is built from it, so a new species added on the server shows up by itself. Above the grid:

```jsx file=src/pages/List.jsx
<div className="wiki__filters">
  <input className="wiki__input" type="search" value={text} placeholder="Search by name" aria-label="Search by name" onChange={(event) => setText(event.target.value)} />
  <select className="wiki__input" value={species} aria-label="Species" onChange={(event) => setSpecies(event.target.value)}>
    <option value="">Species: All</option>
    {(data?.species ?? []).map((name) => (
      <option key={name} value={name}>{name}</option>
    ))}
  </select>
  <select className="wiki__input" value={status} aria-label="Status" onChange={(event) => setStatus(event.target.value)}>
    <option value="">Status: All</option>
    {['Alive', 'Deceased', 'Unknown'].map((name) => (
      <option key={name} value={name}>{name}</option>
    ))}
  </select>
</div>
```

`data?.species ?? []` is "the species, or an empty list while nothing has arrived yet". Also show a line for an empty answer: `{data && data.results.length === 0 && <p className="wiki__status">No such character.</p>}`.

The whole `List.jsx`:

```jsx file=src/pages/List.jsx mark=1,3,7-11,15-29,36
import { useState } from 'react'
import CharacterCard from '../components/CharacterCard.jsx'
import { useDebounce } from '../useDebounce.js'
import { useFetch } from '../useFetch.js'

function List() {
  const [text, setText] = useState('')
  const [species, setSpecies] = useState('')
  const [status, setStatus] = useState('')
  const q = useDebounce(text.trim(), 400)
  const { data, loading, error, reload } = useFetch(`/api/characters?${new URLSearchParams({ q, species, status })}`)

  return (
    <>
      <div className="wiki__filters">
        <input className="wiki__input" type="search" value={text} placeholder="Search by name" aria-label="Search by name" onChange={(event) => setText(event.target.value)} />
        <select className="wiki__input" value={species} aria-label="Species" onChange={(event) => setSpecies(event.target.value)}>
          <option value="">Species: All</option>
          {(data?.species ?? []).map((name) => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
        <select className="wiki__input" value={status} aria-label="Status" onChange={(event) => setStatus(event.target.value)}>
          <option value="">Status: All</option>
          {['Alive', 'Deceased', 'Unknown'].map((name) => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
      </div>
      {loading && !data && <p className="wiki__status">Loading…</p>}
      {error && (
        <p className="wiki__error">
          Error: {error} <button type="button" className="wiki__button" onClick={reload}>Try again</button>
        </p>
      )}
      {data && data.results.length === 0 && <p className="wiki__status">No such character.</p>}
      {data && (
        <ul className="wiki__grid">
          {data.results.map((character) => (
            <CharacterCard key={character.id} character={character} />
          ))}
        </ul>
      )}
    </>
  )
}

export default List
```

:::check Check
Type `a`: the list narrows after a short pause. Choose the species "Cloudsinger": only those characters. Combine it with the status "Alive". A combination without a match shows the empty line. Commit the intermediate level.
:::

## Advanced level {level=3}

### Filters and pages in the address

Now the filters live in `useState`, and a refresh loses them; and if you open a character and press Back, the list is empty again. Move them into the **address**, with the router's `useSearchParams`, which reads and writes the part after `?`, so the list is a link that anyone can share.
One function changes a filter and starts again from the first page, because page 3 of a different search makes no sense. (The snippet also uses `useEffect`, imported from `react`: it runs code after a redraw, here whenever `typed` changes.)

```jsx file=src/pages/List.jsx mark=1,3-9,11-17,19-25
import { useSearchParams } from 'react-router-dom'

// …instead of the three filter states (keep `text` for the box):
const [params, setParams] = useSearchParams()
const q = params.get('q') ?? ''
const species = params.get('species') ?? ''
const status = params.get('status') ?? ''
const page = Number(params.get('page')) || 1
const [text, setText] = useState(q)
const typed = useDebounce(text.trim(), 400)

// Every filter lives in the address. Changing one starts again from page 1.
const setFilter = (name, value) =>
  setParams((old) => {
    const next = new URLSearchParams(old)
    if (value) next.set(name, value)
    else next.delete(name)
    next.delete('page')
    return next
  })

// …the search text goes into the address once typing stops:
useEffect(() => {
  if (typed !== q) setFilter('q', typed)
}, [typed])
```

The request now uses `new URLSearchParams({ q, species, status, page })`, and the selects call `setFilter('species', event.target.value)` and `setFilter('status', event.target.value)`. A function given to
`setParams` gets the **current** parameters and returns the new ones, so changing one does not forget the others. The pager works the same way:

```jsx file=src/pages/List.jsx mark=1-5,8-13
const goTo = (next) =>
  setParams((old) => {
    const params = new URLSearchParams(old)
    params.set('page', next)
    return params
  })

// …under the grid:
<div className="wiki__pager">
  <button type="button" className="wiki__button wiki__button--ghost" disabled={page <= 1} onClick={() => goTo(page - 1)}>Previous</button>
  <span>Page {data.page} of {data.totalPages}</span>
  <button type="button" className="wiki__button wiki__button--ghost" disabled={page >= data.totalPages} onClick={() => goTo(page + 1)}>Next</button>
</div>
```

The whole `List.jsx` with the address and the pager:

```jsx file=src/pages/List.jsx mark=1-2,8-15,17-25,27-32,34-36,42,48,69-75
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import CharacterCard from '../components/CharacterCard.jsx'
import { useDebounce } from '../useDebounce.js'
import { useFetch } from '../useFetch.js'

function List() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const species = params.get('species') ?? ''
  const status = params.get('status') ?? ''
  const page = Number(params.get('page')) || 1
  const [text, setText] = useState(q)
  const typed = useDebounce(text.trim(), 400)
  const { data, loading, error, reload } = useFetch(`/api/characters?${new URLSearchParams({ q, species, status, page })}`)

  // Every filter lives in the address. Changing one starts again from page 1.
  const setFilter = (name, value) =>
    setParams((old) => {
      const next = new URLSearchParams(old)
      if (value) next.set(name, value)
      else next.delete(name)
      next.delete('page')
      return next
    })

  const goTo = (next) =>
    setParams((old) => {
      const params = new URLSearchParams(old)
      params.set('page', next)
      return params
    })

  useEffect(() => {
    if (typed !== q) setFilter('q', typed)
  }, [typed])

  return (
    <>
      <div className="wiki__filters">
        <input className="wiki__input" type="search" value={text} placeholder="Search by name" aria-label="Search by name" onChange={(event) => setText(event.target.value)} />
        <select className="wiki__input" value={species} aria-label="Species" onChange={(event) => setFilter('species', event.target.value)}>
          <option value="">Species: All</option>
          {(data?.species ?? []).map((name) => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
        <select className="wiki__input" value={status} aria-label="Status" onChange={(event) => setFilter('status', event.target.value)}>
          <option value="">Status: All</option>
          {['Alive', 'Deceased', 'Unknown'].map((name) => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
      </div>
      {loading && !data && <p className="wiki__status">Loading…</p>}
      {error && (
        <p className="wiki__error">
          Error: {error} <button type="button" className="wiki__button" onClick={reload}>Try again</button>
        </p>
      )}
      {data && data.results.length === 0 && <p className="wiki__status">No such character.</p>}
      {data && (
        <ul className="wiki__grid">
          {data.results.map((character) => (
            <CharacterCard key={character.id} character={character} />
          ))}
        </ul>
      )}
      {data && (
        <div className="wiki__pager">
          <button type="button" className="wiki__button wiki__button--ghost" disabled={page <= 1} onClick={() => goTo(page - 1)}>Previous</button>
          <span>Page {data.page} of {data.totalPages}</span>
          <button type="button" className="wiki__button wiki__button--ghost" disabled={page >= data.totalPages} onClick={() => goTo(page + 1)}>Next</button>
        </div>
      )}
    </>
  )
}

export default List
```

:::check Check
Twelve characters mean two pages. Go to page 2, open a character, press Back: you are on page 2. Pick a species: the address shows `?species=…` and the page counter starts again at 1. Copy the address into a new tab: the same view.
:::

### Related characters and episodes

A wiki is a **web**: a character page links onward. The characters of the **same species** are related, and we fetch them with a second `useFetch` that depends on the first: while the character has not arrived, the URL is `null` (no request), then it becomes
the species address. The character's own `episodes` list is already in the data (a number is sometimes in it twice, so `new Set` removes the repeats, because every `key` has to be unique). Add to `Detail`:

```jsx file=src/pages/Detail.jsx
const species = character?.species
const { data: sameSpecies } = useFetch(species ? `/api/characters?species=${encodeURIComponent(species)}` : null)
const related = (sameSpecies?.results ?? []).filter((other) => other.id !== id)

// …in the facts column, after the <dl>:
<h3 className="wiki__meta">Episodes</h3>
<ul className="wiki__episodes">
  {[...new Set(character.episodes)].map((n) => (
    <li key={n}>Episode {n}</li>
  ))}
</ul>

// …after the <article>:
{related.length > 0 && (
  <section className="wiki__section">
    <h3 className="wiki__meta">More {character.species} characters</h3>
    <ul className="wiki__grid">
      {related.map((other) => (
        <CharacterCard key={other.id} character={other} />
      ))}
    </ul>
  </section>
)}
```

(Import `CharacterCard`, and wrap the article and the section in a fragment.) The `filter` removes the character itself from its own "related" list. The `id` from `useParams` is text, and so is `other.id`, so the comparison works.

The whole `Detail.jsx`:

```jsx file=src/pages/Detail.jsx mark=2,8-10,18-49
import { Link, useParams } from 'react-router-dom'
import CharacterCard from '../components/CharacterCard.jsx'
import { useFetch } from '../useFetch.js'

function Detail() {
  const { id } = useParams()
  const { data: character, loading, error } = useFetch(`/api/characters/${id}`)
  const species = character?.species
  const { data: sameSpecies } = useFetch(species ? `/api/characters?species=${encodeURIComponent(species)}` : null)
  const related = (sameSpecies?.results ?? []).filter((other) => other.id !== id)

  return (
    <>
      <Link to="/">← Back to the list</Link>
      {loading && <p className="wiki__status">Loading…</p>}
      {error && <p className="wiki__error">This character was not found.</p>}
      {character && (
        <>
          <article className="wiki__detail">
            <img className="wiki__image" src={character.image} alt="" />
            <div className="wiki__section">
              <h2 className="wiki__title">{character.name}</h2>
              <dl className="wiki__facts">
                <dt>Species</dt>
                <dd>{character.species}</dd>
                <dt>Status</dt>
                <dd>{character.status}</dd>
                <dt>Origin</dt>
                <dd>{character.origin}</dd>
              </dl>
              <h3 className="wiki__meta">Episodes</h3>
              <ul className="wiki__episodes">
                {[...new Set(character.episodes)].map((n) => (
                  <li key={n}>Episode {n}</li>
                ))}
              </ul>
            </div>
          </article>
          {related.length > 0 && (
            <section className="wiki__section">
              <h3 className="wiki__meta">More {character.species} characters</h3>
              <ul className="wiki__grid">
                {related.map((other) => (
                  <CharacterCard key={other.id} character={other} />
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </>
  )
}

export default Detail
```

:::check Check
Open "Aria Mossglen": her facts, three episode chips, and below, the other Glimmerfoxes as cards. Click one: you move to that character's page, and the related list changes.
:::

### Your own notes

A fan wiki lives on what the fans add. We cannot write to the shared server, but you can keep **your own notes** for every character in the browser, in one object keyed by id (`{ '1': '…', '3': '…' }`): an editable entry. The ready `useLocalStorage` hook works like `useState`, but keeps the value in the browser.

```jsx file=src/pages/Detail.jsx mark=1-2,5-13
import { useLocalStorage } from '../useLocalStorage.js'

const [notes, setNotes] = useLocalStorage('wiki-notes', {})

// …in the facts column, at the end:
<label className="wiki__field">
  Your notes
  <textarea
    className="wiki__input"
    rows={3}
    value={notes[id] ?? ''}
    placeholder="Write anything about this character…"
    onChange={(event) => setNotes({ ...notes, [id]: event.target.value })}
  />
</label>
```

`{ ...notes, [id]: value }` copies all the notes and replaces the one of this character (`[id]` in brackets is a **computed key**: the value of `id` becomes the property name).

:::check Check
Write a note on one character, go to another and back, refresh: it is kept. Other characters have their own, empty, notes.
:::

:::try Try it
Make the status a colored dot (a class from `character.status`). Or add a "random character" button: pick a random id from `1` to `12` and navigate with `useNavigate`. Editing entries for **everyone** needs a shared back end;
the pretend server's own collections (`/api/posts`-style) are the first step.
:::

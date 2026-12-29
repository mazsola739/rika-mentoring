# What we build

A personal library: your own list of books with a **reading status** (want to read, reading, read), a search in a book **catalog** to add books without
typing them in, ratings and notes, and a yearly reading goal. It joins the two kinds of data of a real app: data that **you own** (your list,
kept in the browser) and data that you **fetch** (the catalog, from a server). The new skill is moving a thing between the two, and **transforming**
what the server sends into the shape your app wants.

The catalog is the course's pretend server (`src/fakeApi.js`): `/api/books?q=ilse` answers with ten made-up books and their covers.

:::levels
- Your own list: add a book (title, author), choose its status, delete it. | about 1.5 hours
- Search the catalog, add a result to your list, and shelves that filter by status. | about 2 hours
- Star ratings and notes for the books you read, and a reading goal with statistics. | about 2 hours
:::

**Helpful to know beforehand** (recommended, not required): state and props, forms with controlled inputs, rendering lists, `localStorage`, loading data and custom hooks such as `useFetch` and `useDebounce`.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 21-book-library/start https://github.com/mazsola739/rika-mentoring.git book-library
cd book-library
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `book-library` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows the title "Book Library". `src/App.css` is ready (classes `books`, `books__row`, `books__tab`, …). The exercise also holds the
ready-made hooks (functions whose name starts with `use`): `useLocalStorage.js`, `useFetch.js`, `useDebounce.js`, and the pretend server `fakeApi.js`.
:::

### A book is an object

A book in your library is an object, and we decide what it holds: `title`, `author`, a `status` (`'want'`, `'reading'` or `'read'`), and a few
fields for later. A function that makes a new one means that every book, from the form or from the catalog, has the same shape. Create `src/books.js`:

```jsx file=src/books.js
export const STATUSES = ['want', 'reading', 'read']

// A book of the library: what we keep about it.
export const newBook = ({ title, author, cover = null, pages = 0, status = 'want' }) => ({
  id: crypto.randomUUID(),
  title,
  author,
  cover,
  pages,
  status,
  rating: 0,
  note: '',
  finishedAt: null,
})
```

The parameter is an object that is taken apart right in the signature, with **default values** (`cover = null`): the caller names only what it
knows (`newBook({ title, author })`), and the rest has a sensible default. Now the form, `src/components/BookForm.jsx`, with three controlled fields: (controlled: the value of a field lives in **state**, made with `useState`, and every change updates it). `onAdd` is a **prop**: a function the parent passes in.

```jsx file=src/components/BookForm.jsx
import { useState } from 'react'
import { STATUSES, newBook } from '../books.js'

const LABELS = { want: 'Want to read', reading: 'Reading', read: 'Read' }

function BookForm({ onAdd }) {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [status, setStatus] = useState('want')

  const submit = (event) => {
    event.preventDefault()
    if (title.trim() === '') return
    onAdd(newBook({ title: title.trim(), author: author.trim(), status }))
    setTitle('')
    setAuthor('')
  }

  return (
    <form className="books__form" onSubmit={submit}>
      <input className="books__input" value={title} placeholder="Title" aria-label="Title" onChange={(event) => setTitle(event.target.value)} />
      <input className="books__input" value={author} placeholder="Author" aria-label="Author" onChange={(event) => setAuthor(event.target.value)} />
      <select className="books__input" value={status} aria-label="Status" onChange={(event) => setStatus(event.target.value)}>
        {STATUSES.map((name) => (
          <option key={name} value={name}>{LABELS[name]}</option>
        ))}
      </select>
      <button type="submit" className="books__button">Add</button>
    </form>
  )
}

export default BookForm
```

### The list

The list lives in `App`, in `localStorage` (so it stays), with three functions: add, change (any fields of one book), remove. `changeBook(id, changes)` is a
general one: it merges an object of changes into one book, so every later feature (status, rating, note) is just a call of it. `useLocalStorage` is one of the ready hooks: it works like `useState`, but also keeps the value in the browser. The `key` on each row is a unique id that lets React tell the rows apart.

```jsx file=src/App.jsx mark=1-4,7-9,11-13,18-21
import './App.css'
import BookForm from './components/BookForm.jsx'
import BookRow from './components/BookRow.jsx'
import { useLocalStorage } from './useLocalStorage.js'

function App() {
  const [books, setBooks] = useLocalStorage('library-books', [])

  const addBook = (book) => setBooks([book, ...books])
  const changeBook = (id, changes) => setBooks(books.map((book) => (book.id === id ? { ...book, ...changes } : book)))
  const removeBook = (id) => setBooks(books.filter((book) => book.id !== id))

  return (
    <main className="books">
      <h1 className="books__title">Book Library</h1>
      <section className="books__card">
        <BookForm onAdd={addBook} />
        {books.length === 0 ? (
          <p className="books__status">No books here yet.</p>
        ) : (
          <ul className="books__list">
            {books.map((book) => (
              <BookRow key={book.id} book={book} onChange={(changes) => changeBook(book.id, changes)} onRemove={() => removeBook(book.id)} />
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}

export default App
```

A row shows the book, with a select to change its status and a delete button. `src/components/BookRow.jsx`:

```jsx file=src/components/BookRow.jsx
import { STATUSES } from '../books.js'

const LABELS = { want: 'Want to read', reading: 'Reading', read: 'Read' }

function BookRow({ book, onChange, onRemove }) {
  return (
    <li className="books__row">
      {book.cover ? <img className="books__cover" src={book.cover} alt="" /> : <div className="books__cover" />}
      <div>
        <h3 className="books__name">{book.title}</h3>
        <p className="books__meta">
          {book.author}
          {book.pages > 0 && ` · ${book.pages} pages`}
        </p>
      </div>
      <div className="books__side">
        <select className="books__input" value={book.status} aria-label="Status" onChange={(event) => onChange({ status: event.target.value })}>
          {STATUSES.map((name) => (
            <option key={name} value={name}>{LABELS[name]}</option>
          ))}
        </select>
        <button type="button" className="books__button books__button--ghost" onClick={onRemove}>Delete</button>
      </div>
    </li>
  )
}

export default BookRow
```

:::check Check
Add three books with different statuses. Change one status in its row. Delete one. Refresh: the list is still there. An empty title adds nothing.
Commit the beginner level.
:::

## Intermediate level {level=2}

### Search the catalog

Typing every book is slow, so we add a catalog search with two ready hooks. `useDebounce(value, 400)` gives back the value only after it has stopped changing for 400 ms, so we do not ask the server on every keystroke. `useFetch(url)` loads the data from the address and returns `{ data, loading, error }`. One new trick: when the box is
empty there is **nothing to ask**, so the URL is `null`, and `useFetch` loads nothing (the hook supports that on purpose). Create `src/components/Search.jsx`:

```jsx file=src/components/Search.jsx mark=2,6-7,9-10
import { useState } from 'react'
import { fromApi } from '../books.js'
import { useDebounce } from '../useDebounce.js'
import { useFetch } from '../useFetch.js'

// Searches the catalog (the books API) and adds a result to the library.
function Search({ titles, onAdd }) {
  const [text, setText] = useState('')
  const q = useDebounce(text.trim(), 400)
  const { data, loading, error } = useFetch(q === '' ? null : `/api/books?q=${encodeURIComponent(q)}`)

  return (
    <section className="books__card">
      <label className="books__field">
        Find a book in the catalog
        <input className="books__input" type="search" value={text} placeholder="Title, author or genre…" onChange={(event) => setText(event.target.value)} />
      </label>
      {loading && <p className="books__status">Searching…</p>}
      {error && <p className="books__error">Error: {error}</p>}
      {data && data.results.length === 0 && <p className="books__status">No results.</p>}
      {data && (
        <ul className="books__results">
          {data.results.map((book) => (
            <li key={book.id} className="books__result">
              <span>
                <strong>{book.title}</strong> · {book.author} ({book.year})
              </span>
              <button type="button" className="books__button books__button--ghost" disabled={titles.includes(book.title)} onClick={() => onAdd(fromApi(book))}>
                {titles.includes(book.title) ? 'In your library' : 'Add'}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default Search
```

The catalog's answers are `{ id, title, author, year, genre, pages, cover }`; our books are not the same. The **button is disabled** for a title that is
already in the library, so one book cannot be added twice (`titles` is a list of the titles we own).

### Transforming API data

The catalog's `id` belongs to the catalog (and must not be used as ours: the same book added twice, or two sources, would clash), and the fields we do not need (`year`,
`genre`) would only fill the browser's storage. So the data passes through a small **translator** on the way in. Add to `src/books.js`:

```jsx file=src/books.js
// The library book made from one answer of the books API.
export const fromApi = (apiBook) => newBook({ title: apiBook.title, author: apiBook.author, cover: apiBook.cover, pages: apiBook.pages })
```

(`Search.jsx` already imports `fromApi`.) Putting such a translator in **one place** is a habit worth keeping: when the API changes its field names, one line changes,
not the whole app. In `App`, import `Search` and show it above the list.

The whole `App.jsx`:

```jsx file=src/App.jsx mark=4,17
import './App.css'
import BookForm from './components/BookForm.jsx'
import BookRow from './components/BookRow.jsx'
import Search from './components/Search.jsx'
import { useLocalStorage } from './useLocalStorage.js'

function App() {
  const [books, setBooks] = useLocalStorage('library-books', [])

  const addBook = (book) => setBooks([book, ...books])
  const changeBook = (id, changes) => setBooks(books.map((book) => (book.id === id ? { ...book, ...changes } : book)))
  const removeBook = (id) => setBooks(books.filter((book) => book.id !== id))

  return (
    <main className="books">
      <h1 className="books__title">Book Library</h1>
      <Search titles={books.map((book) => book.title)} onAdd={addBook} />
      <section className="books__card">
        <BookForm onAdd={addBook} />
        {books.length === 0 ? (
          <p className="books__status">No books here yet.</p>
        ) : (
          <ul className="books__list">
            {books.map((book) => (
              <BookRow key={book.id} book={book} onChange={(changes) => changeBook(book.id, changes)} onRemove={() => removeBook(book.id)} />
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}

export default App
```

:::check Check
Type `ilse`: two books appear ("Lanterns in the Fog", "The Winter Garden"). "Add" puts one in your list, with its cover and page count, and the button turns into
"In your library". Type nothing: the results disappear and no search starts. (The pretend server runs inside the browser, so you will not see requests in the Network tab.)
:::

### Shelves

Books are sorted into shelves by status. The shelf is a piece of state, `'all'` or a status, and the list that we show is **derived** by filtering: it is calculated on every draw, not stored. The tabs show the number of books in each shelf:

```jsx file=src/App.jsx mark=1,3,4,7-13
import { STATUSES } from './books.js'

// …inside App:
const [shelf, setShelf] = useState('all')
const visible = shelf === 'all' ? books : books.filter((book) => book.status === shelf)

// …in the JSX, above the list:
<div className="books__tabs">
  {['all', ...STATUSES].map((name) => (
    <button key={name} type="button" className={shelf === name ? 'books__tab is-active' : 'books__tab'} aria-pressed={shelf === name} onClick={() => setShelf(name)}>
      {name === 'all' ? 'All' : LABELS[name]} ({name === 'all' ? books.length : books.filter((book) => book.status === name).length})
    </button>
  ))}
</div>
```

The list maps over `visible` instead of `books` (and the empty text checks `visible.length`). Define the `LABELS` object in `App` too (later you can move it into `books.js` and
import it everywhere; a good small cleanup).

`App.jsx` now looks like this:

```jsx file=src/App.jsx mark=1,6,9,13,19,27-34,38
import { useState } from 'react'
import './App.css'
import BookForm from './components/BookForm.jsx'
import BookRow from './components/BookRow.jsx'
import Search from './components/Search.jsx'
import { STATUSES } from './books.js'
import { useLocalStorage } from './useLocalStorage.js'

const LABELS = { want: 'Want to read', reading: 'Reading', read: 'Read' }

function App() {
  const [books, setBooks] = useLocalStorage('library-books', [])
  const [shelf, setShelf] = useState('all')

  const addBook = (book) => setBooks([book, ...books])
  const changeBook = (id, changes) => setBooks(books.map((book) => (book.id === id ? { ...book, ...changes } : book)))
  const removeBook = (id) => setBooks(books.filter((book) => book.id !== id))

  const visible = shelf === 'all' ? books : books.filter((book) => book.status === shelf)

  return (
    <main className="books">
      <h1 className="books__title">Book Library</h1>
      <Search titles={books.map((book) => book.title)} onAdd={addBook} />
      <section className="books__card">
        <BookForm onAdd={addBook} />
        <div className="books__tabs">
          {['all', ...STATUSES].map((name) => (
            <button key={name} type="button" className={shelf === name ? 'books__tab is-active' : 'books__tab'} aria-pressed={shelf === name} onClick={() => setShelf(name)}>
              {name === 'all' ? 'All' : LABELS[name]} ({name === 'all' ? books.length : books.filter((book) => book.status === name).length})
            </button>
          ))}
        </div>
        {visible.length === 0 ? (
          <p className="books__status">No books here yet.</p>
        ) : (
          <ul className="books__list">
            {visible.map((book) => (
              <BookRow key={book.id} book={book} onChange={(changes) => changeBook(book.id, changes)} onRemove={() => removeBook(book.id)} />
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}

export default App
```

:::check Check
Three tabs and "All", each with a number. "Reading" shows only the books you are reading; changing a book's status in the "Reading" tab moves it out of the view
and the numbers change. Commit the intermediate level.
:::

## Advanced level {level=3}

### Ratings and notes

When a book is **read**, you want to say what you thought. A star rating is a reusable component: a value from 0 to 5 and an `onChange`. Clicking the star that is already the rating
clears it (back to 0). `src/components/Stars.jsx`:

```jsx file=src/components/Stars.jsx
// Five stars to click. Clicking the star that is already the rating clears it.
function Stars({ value, onChange }) {
  return (
    <div className="books__stars">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          className={n <= value ? 'books__star is-on' : 'books__star'}
          aria-label={`${n} stars`}
          aria-pressed={n === value}
          onClick={() => onChange(n === value ? 0 : n)}
        >
          ★
        </button>
      ))}
    </div>
  )
}

export default Stars
```

The stars and a note appear in the row only for read books. The note is an **uncontrolled** textarea: it starts with `defaultValue` and tells the app only when
you leave it (`onBlur`), so that the whole library is not saved on every keystroke. And when the status changes to `read`, remember the date: `finishedAt`.

```jsx file=src/components/BookRow.jsx mark=1,3-5,7,10-18
import Stars from './Stars.jsx'

// …inside BookRow:
const setStatus = (status) => onChange({ status, finishedAt: status === 'read' ? new Date().toISOString() : null })

// …the select's onChange becomes: (event) => setStatus(event.target.value)
// …under the author line:
{book.status === 'read' && <Stars value={book.rating} onChange={(rating) => onChange({ rating })} />}

// …as the last child of the <li>:
{book.status === 'read' && (
  <textarea
    className="books__input books__note"
    defaultValue={book.note}
    placeholder="Note"
    aria-label="Note"
    onBlur={(event) => onChange({ note: event.target.value })}
  />
)}
```

The whole `BookRow.jsx` with these changes:

```jsx file=src/components/BookRow.jsx mark=2,7,18,21,28-36
import { STATUSES } from '../books.js'
import Stars from './Stars.jsx'

const LABELS = { want: 'Want to read', reading: 'Reading', read: 'Read' }

function BookRow({ book, onChange, onRemove }) {
  const setStatus = (status) => onChange({ status, finishedAt: status === 'read' ? new Date().toISOString() : null })

  return (
    <li className="books__row">
      {book.cover ? <img className="books__cover" src={book.cover} alt="" /> : <div className="books__cover" />}
      <div>
        <h3 className="books__name">{book.title}</h3>
        <p className="books__meta">
          {book.author}
          {book.pages > 0 && ` · ${book.pages} pages`}
        </p>
        {book.status === 'read' && <Stars value={book.rating} onChange={(rating) => onChange({ rating })} />}
      </div>
      <div className="books__side">
        <select className="books__input" value={book.status} aria-label="Status" onChange={(event) => setStatus(event.target.value)}>
          {STATUSES.map((name) => (
            <option key={name} value={name}>{LABELS[name]}</option>
          ))}
        </select>
        <button type="button" className="books__button books__button--ghost" onClick={onRemove}>Delete</button>
      </div>
      {book.status === 'read' && (
        <textarea
          className="books__input books__note"
          defaultValue={book.note}
          placeholder="Note"
          aria-label="Note"
          onBlur={(event) => onChange({ note: event.target.value })}
        />
      )}
    </li>
  )
}

export default BookRow
```

:::check Check
Set a book to "Read": stars and a note box appear. Click 4 stars, write a note, click somewhere else, refresh: both are kept. Click the 4th star again: the rating clears. A book
that is "Reading" shows neither.
:::

### A reading goal and statistics

A goal makes the list a game: "12 books this year". The read books, the pages and the average rating are all **derived** from the list, with `filter` and `reduce`
(`reduce` walks through a list with a running total). The goal itself is saved:

```jsx file=src/App.jsx
const [goal, setGoal] = useLocalStorage('library-goal', 12)

// …derived values:
const read = books.filter((book) => book.status === 'read')
const rated = read.filter((book) => book.rating > 0)
const average = rated.length ? (rated.reduce((sum, book) => sum + book.rating, 0) / rated.length).toFixed(1) : null
const pages = read.reduce((sum, book) => sum + book.pages, 0)

// …in the JSX, at the top:
<section className="books__card books__goal">
  <label className="books__field">
    Yearly goal
    <input className="books__input" type="number" min="1" value={goal} onChange={(event) => setGoal(Math.max(1, Number(event.target.value)))} />
  </label>
  <div className="books__progress" role="progressbar" aria-valuemin={0} aria-valuemax={goal} aria-valuenow={Math.min(read.length, goal)}>
    <div style={{ width: `${Math.min(100, (read.length / goal) * 100)}%` }} />
  </div>
  <p className="books__meta">
    {read.length} of {goal} books read
    {pages > 0 && ` · ${pages} pages`}
    {average && ` · Average: ${average} ★`}
  </p>
</section>
```

`Math.min(100, …)` keeps the bar from running past the end when you beat the goal. The `role="progressbar"` and the `aria-` values tell a screen reader what the bar
means.

The whole `App.jsx` with the goal:

```jsx file=src/App.jsx mark=13,21-24,29-42
import { useState } from 'react'
import './App.css'
import BookForm from './components/BookForm.jsx'
import BookRow from './components/BookRow.jsx'
import Search from './components/Search.jsx'
import { STATUSES } from './books.js'
import { useLocalStorage } from './useLocalStorage.js'

const LABELS = { want: 'Want to read', reading: 'Reading', read: 'Read' }

function App() {
  const [books, setBooks] = useLocalStorage('library-books', [])
  const [goal, setGoal] = useLocalStorage('library-goal', 12)
  const [shelf, setShelf] = useState('all')

  const addBook = (book) => setBooks([book, ...books])
  const changeBook = (id, changes) => setBooks(books.map((book) => (book.id === id ? { ...book, ...changes } : book)))
  const removeBook = (id) => setBooks(books.filter((book) => book.id !== id))

  const visible = shelf === 'all' ? books : books.filter((book) => book.status === shelf)
  const read = books.filter((book) => book.status === 'read')
  const rated = read.filter((book) => book.rating > 0)
  const average = rated.length ? (rated.reduce((sum, book) => sum + book.rating, 0) / rated.length).toFixed(1) : null
  const pages = read.reduce((sum, book) => sum + book.pages, 0)

  return (
    <main className="books">
      <h1 className="books__title">Book Library</h1>
      <section className="books__card books__goal">
        <label className="books__field">
          Yearly goal
          <input className="books__input" type="number" min="1" value={goal} onChange={(event) => setGoal(Math.max(1, Number(event.target.value)))} />
        </label>
        <div className="books__progress" role="progressbar" aria-valuemin={0} aria-valuemax={goal} aria-valuenow={Math.min(read.length, goal)}>
          <div style={{ width: `${Math.min(100, (read.length / goal) * 100)}%` }} />
        </div>
        <p className="books__meta">
          {read.length} of {goal} books read
          {pages > 0 && ` · ${pages} pages`}
          {average && ` · Average: ${average} ★`}
        </p>
      </section>
      <Search titles={books.map((book) => book.title)} onAdd={addBook} />
      <section className="books__card">
        <BookForm onAdd={addBook} />
        <div className="books__tabs">
          {['all', ...STATUSES].map((name) => (
            <button key={name} type="button" className={shelf === name ? 'books__tab is-active' : 'books__tab'} aria-pressed={shelf === name} onClick={() => setShelf(name)}>
              {name === 'all' ? 'All' : LABELS[name]} ({name === 'all' ? books.length : books.filter((book) => book.status === name).length})
            </button>
          ))}
        </div>
        {visible.length === 0 ? (
          <p className="books__status">No books here yet.</p>
        ) : (
          <ul className="books__list">
            {visible.map((book) => (
              <BookRow key={book.id} book={book} onChange={(changes) => changeBook(book.id, changes)} onRemove={() => removeBook(book.id)} />
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}

export default App
```

:::check Check
Mark two books as read: the bar fills to 2 of 12, the pages add up (for books added from the catalog), and the average follows your stars. Change the goal to 2: the bar is
full. Refresh: everything is kept.
:::

:::try Try it
Count only the books finished **this year**, with `finishedAt` (`new Date(book.finishedAt).getFullYear() === new Date().getFullYear()`). Or let the list be sorted by rating. Login and cloud
saving need a real server, with accounts: the pretend server's `/api/posts`-style collection (`POST /api/books-mine`) is the first step, instead of `localStorage`.
:::

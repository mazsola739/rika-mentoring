# Mit építünk?

Egy személyes könyvtár: a saját könyvlistád **olvasási állapottal** (olvasnám, olvasom, elolvastam), keresés egy könyv-**katalógusban**, hogy ne kelljen mindent begépelni,
értékelések és jegyzetek, és egy éves olvasási cél. Egyesíti egy valódi app kétféle adatát: azt, ami **a tiéd** (a listád, a böngészőben tartva), és azt, amit
**lekérsz** (a katalógus, egy szerverről). Az új készség: valamit átvinni a kettő között, és **átalakítani**, amit a szerver küld, arra az alakra, amit az appod akar.

A katalógus a kurzus kamu szervere (`src/fakeApi.js`): a `/api/books?q=ilse` tíz kitalált könyvet ad borítóval.

:::levels
- A saját listád: könyv hozzáadása (cím, szerző), állapot választása, törlés. | kb. 1,5 óra
- Keresés a katalógusban, egy találat a listádra tétele, és állapot szerint szűrő polcok. | kb. 2 óra
- Csillagos értékelés és jegyzet az elolvasott könyvekhez, és egy olvasási cél statisztikával. | kb. 2 óra
:::

**Jó, ha előtte ismered** (ajánlott, de nem kötelező): állapot és props, űrlapok vezérelt mezőkkel, listák megjelenítése, `localStorage`, adatbetöltés és saját hookok, például `useFetch` és `useDebounce`.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 21-book-library/start https://github.com/mazsola739/rika-mentoring.git book-library
cd book-library
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `book-library` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldal a "Book Library" címet mutatja. A `src/App.css` kész (osztályok: `books`, `books__row`, `books__tab`, …). A feladatban benne vannak a
kész hookok (`use`-zal kezdődő nevű függvények): `useLocalStorage.js`, `useFetch.js`, `useDebounce.js`, és a `fakeApi.js` kamu szerver.
:::

### A könyv egy objektum

A könyvtárad egy könyve objektum, és mi döntjük el, mit tartalmaz: `title`, `author`, egy `status` (`'want'`, `'reading'` vagy `'read'`), és néhány mező későbbre. Egy
függvény, ami újat csinál, azt jelenti, hogy minden könyv, az űrlapról vagy a katalógusból, ugyanolyan alakú. Hozd létre a `src/books.js` fájlt:

```jsx file=src/books.js
export const STATUSES = ['want', 'reading', 'read']

// A könyvtár egy könyve: amit megtartunk róla.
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

A paraméter egy objektum, amit rögtön a fejlécben bontunk szét, **alapértékekkel** (`cover = null`): a hívó csak azt nevezi meg, amit tud (`newBook({ title, author })`), a többinek van
ésszerű alapértéke. Most az űrlap, `src/components/BookForm.jsx`, három vezérelt mezővel: (vezérelt: a mező értéke **állapotban** van, amit a `useState` hoz létre, és minden változás frissíti). Az `onAdd` egy **prop**: függvény, amit a szülő ad át.

```jsx file=src/components/BookForm.jsx
import { useState } from 'react'
import { STATUSES, newBook } from '../books.js'

const LABELS = { want: 'Olvasnám', reading: 'Olvasom', read: 'Elolvastam' }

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
      <input className="books__input" value={title} placeholder="Cím" aria-label="Cím" onChange={(event) => setTitle(event.target.value)} />
      <input className="books__input" value={author} placeholder="Szerző" aria-label="Szerző" onChange={(event) => setAuthor(event.target.value)} />
      <select className="books__input" value={status} aria-label="Állapot" onChange={(event) => setStatus(event.target.value)}>
        {STATUSES.map((name) => (
          <option key={name} value={name}>{LABELS[name]}</option>
        ))}
      </select>
      <button type="submit" className="books__button">Hozzáad</button>
    </form>
  )
}

export default BookForm
```

### A lista

A lista az `App`-ban él, a `localStorage`-ban (hogy megmaradjon), három függvénnyel: hozzáadás, módosítás (egy könyv bármelyik mezője), törlés. A `changeBook(id, changes)` általános:
egy változásobjektumot olvaszt egy könyvbe, így minden későbbi funkció (állapot, értékelés, jegyzet) csak egy hívás. A `useLocalStorage` az egyik kész hook: úgy működik, mint a `useState`, de az értéket a böngészőben is megőrzi. A sorok `key`-e egyedi azonosító, amiből a React megkülönbözteti őket.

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
      <h1 className="books__title">Könyvtár</h1>
      <section className="books__card">
        <BookForm onAdd={addBook} />
        {books.length === 0 ? (
          <p className="books__status">Itt még nincs könyv.</p>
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

Egy sor mutatja a könyvet, egy választóval az állapot módosítására és egy törlés gombbal. `src/components/BookRow.jsx`:

```jsx file=src/components/BookRow.jsx
import { STATUSES } from '../books.js'

const LABELS = { want: 'Olvasnám', reading: 'Olvasom', read: 'Elolvastam' }

function BookRow({ book, onChange, onRemove }) {
  return (
    <li className="books__row">
      {book.cover ? <img className="books__cover" src={book.cover} alt="" /> : <div className="books__cover" />}
      <div>
        <h3 className="books__name">{book.title}</h3>
        <p className="books__meta">
          {book.author}
          {book.pages > 0 && ` · ${book.pages} oldal`}
        </p>
      </div>
      <div className="books__side">
        <select className="books__input" value={book.status} aria-label="Állapot" onChange={(event) => onChange({ status: event.target.value })}>
          {STATUSES.map((name) => (
            <option key={name} value={name}>{LABELS[name]}</option>
          ))}
        </select>
        <button type="button" className="books__button books__button--ghost" onClick={onRemove}>Törlés</button>
      </div>
    </li>
  )
}

export default BookRow
```

:::check Ellenőrzés
Adj hozzá három könyvet különböző állapottal. Módosítsd az egyik állapotát a sorában. Törölj egyet. Frissíts: a lista megvan. Egy üres cím nem ad hozzá semmit.
Commitold a kezdő szintet.
:::

## Középső szint {level=2}

### Keresés a katalógusban

Minden könyvet begépelni lassú, ezért katalóguskeresést adunk két kész hookkal. A `useDebounce(érték, 400)` csak akkor adja vissza az értéket, amikor az 400 ms-ig nem változott, így nem kérdezzük a szervert minden billentyűnél. A `useFetch(url)` betölti a címről az adatot, és `{ data, loading, error }` értékeket ad. Egy új trükk: ha a mező
üres, **nincs mit kérdezni**, ezért az URL `null`, és a `useFetch` nem tölt be semmit (a hook ezt szándékosan támogatja). Hozd létre a `src/components/Search.jsx` fájlt:

```jsx file=src/components/Search.jsx mark=2,6-7,9-10
import { useState } from 'react'
import { fromApi } from '../books.js'
import { useDebounce } from '../useDebounce.js'
import { useFetch } from '../useFetch.js'

// A katalógusban (a könyv API-ban) keres, és egy találatot a könyvtárhoz ad.
function Search({ titles, onAdd }) {
  const [text, setText] = useState('')
  const q = useDebounce(text.trim(), 400)
  const { data, loading, error } = useFetch(q === '' ? null : `/api/books?q=${encodeURIComponent(q)}`)

  return (
    <section className="books__card">
      <label className="books__field">
        Keress könyvet a katalógusban
        <input className="books__input" type="search" value={text} placeholder="Cím, szerző vagy műfaj…" onChange={(event) => setText(event.target.value)} />
      </label>
      {loading && <p className="books__status">Keresés…</p>}
      {error && <p className="books__error">Hiba: {error}</p>}
      {data && data.results.length === 0 && <p className="books__status">Nincs találat.</p>}
      {data && (
        <ul className="books__results">
          {data.results.map((book) => (
            <li key={book.id} className="books__result">
              <span>
                <strong>{book.title}</strong> · {book.author} ({book.year})
              </span>
              <button type="button" className="books__button books__button--ghost" disabled={titles.includes(book.title)} onClick={() => onAdd(fromApi(book))}>
                {titles.includes(book.title) ? 'Már megvan' : 'Listára'}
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

A katalógus válaszai `{ id, title, author, year, genre, pages, cover }` alakúak; a mi könyveink nem ilyenek. A **gomb le van tiltva** egy olyan címnél, ami már a könyvtárban van,
így egy könyv nem kerülhet fel kétszer (a `titles` a nálunk lévő címek listája).

### API-adat átalakítása

A katalógus `id`-ja a katalógusé (és nem lehet a miénk: ugyanaz a könyv kétszer, vagy két forrás ütközne), a nem kellő mezők (`year`, `genre`) pedig csak a böngésző tárolóját
töltenék. Az adat ezért egy kis **fordítón** megy át útközben. Add a `src/books.js` fájlhoz:

```jsx file=src/books.js
// A könyv API egy válaszából csinált könyvtári könyv.
export const fromApi = (apiBook) => newBook({ title: apiBook.title, author: apiBook.author, cover: apiBook.cover, pages: apiBook.pages })
```

(A `Search.jsx` már importálja a `fromApi`-t.) Az ilyen fordítót **egy helyen** tartani megtartandó szokás: ha az API megváltoztatja a mezőneveit, egy sor változik,
nem az egész app. Az `App`-ban importáld a `Search` komponenst, és mutasd a lista fölött.

A teljes `App.jsx`:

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
      <h1 className="books__title">Könyvtár</h1>
      <Search titles={books.map((book) => book.title)} onAdd={addBook} />
      <section className="books__card">
        <BookForm onAdd={addBook} />
        {books.length === 0 ? (
          <p className="books__status">Itt még nincs könyv.</p>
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

:::check Ellenőrzés
Írd be: `ilse`: két könyv jelenik meg ("Lanterns in the Fog", "The Winter Garden"). A "Listára" a listádra teszi az egyiket borítóval és oldalszámmal, a gomb pedig
"Már megvan" lesz. Ne írj semmit: az eredmények eltűnnek, és nem indul keresés. (A kamu szerver a böngészőben fut, ezért a Network lapon nem látsz kéréseket.)
:::

### Polcok

A könyveket polcokra rendezzük az állapotuk szerint. A polc egy állapot, `'all'` vagy egy státusz, a mutatott lista pedig szűréssel **származtatott**: minden rajzoláskor kiszámoljuk, nem tároljuk.
A fülek a polcon lévő könyvek számát is mutatják:

```jsx file=src/App.jsx mark=1,3,4,7-13
import { STATUSES } from './books.js'

// …az App-ban:
const [shelf, setShelf] = useState('all')
const visible = shelf === 'all' ? books : books.filter((book) => book.status === shelf)

// …a JSX-ben, a lista fölött:
<div className="books__tabs">
  {['all', ...STATUSES].map((name) => (
    <button key={name} type="button" className={shelf === name ? 'books__tab is-active' : 'books__tab'} aria-pressed={shelf === name} onClick={() => setShelf(name)}>
      {name === 'all' ? 'Mind' : LABELS[name]} ({name === 'all' ? books.length : books.filter((book) => book.status === name).length})
    </button>
  ))}
</div>
```

A lista a `books` helyett a `visible`-t járja be (és az üres szöveg a `visible.length`-et nézi). A `LABELS` objektumot az `App`-ban is definiáld (később átteheted a `books.js`-be, és
importáld mindenhol; egy jó kis rendrakás).

Az `App.jsx` most így néz ki:

```jsx file=src/App.jsx mark=1,6,9,13,19,27-34,38
import { useState } from 'react'
import './App.css'
import BookForm from './components/BookForm.jsx'
import BookRow from './components/BookRow.jsx'
import Search from './components/Search.jsx'
import { STATUSES } from './books.js'
import { useLocalStorage } from './useLocalStorage.js'

const LABELS = { want: 'Olvasnám', reading: 'Olvasom', read: 'Elolvastam' }

function App() {
  const [books, setBooks] = useLocalStorage('library-books', [])
  const [shelf, setShelf] = useState('all')

  const addBook = (book) => setBooks([book, ...books])
  const changeBook = (id, changes) => setBooks(books.map((book) => (book.id === id ? { ...book, ...changes } : book)))
  const removeBook = (id) => setBooks(books.filter((book) => book.id !== id))

  const visible = shelf === 'all' ? books : books.filter((book) => book.status === shelf)

  return (
    <main className="books">
      <h1 className="books__title">Könyvtár</h1>
      <Search titles={books.map((book) => book.title)} onAdd={addBook} />
      <section className="books__card">
        <BookForm onAdd={addBook} />
        <div className="books__tabs">
          {['all', ...STATUSES].map((name) => (
            <button key={name} type="button" className={shelf === name ? 'books__tab is-active' : 'books__tab'} aria-pressed={shelf === name} onClick={() => setShelf(name)}>
              {name === 'all' ? 'Mind' : LABELS[name]} ({name === 'all' ? books.length : books.filter((book) => book.status === name).length})
            </button>
          ))}
        </div>
        {visible.length === 0 ? (
          <p className="books__status">Itt még nincs könyv.</p>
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

:::check Ellenőrzés
Három fül és a "Mind", mindegyik egy számmal. Az "Olvasom" csak a most olvasott könyveket mutatja; egy könyv állapotának módosítása az "Olvasom" fülön kiviszi a nézetből,
és a számok változnak. Commitold a középső szintet.
:::

## Haladó szint {level=3}

### Értékelések és jegyzetek

Ha egy könyvet **elolvastál**, el akarod mondani, mit gondoltál róla. A csillagos értékelés újrahasználható komponens: egy 0 és 5 közötti érték és egy `onChange`. Ha arra a csillagra kattintasz,
ami már az értékelés, az törlődik (vissza 0-ra). `src/components/Stars.jsx`:

```jsx file=src/components/Stars.jsx
// Öt csillag, amire kattintani lehet. Az éppen aktuális értékelésre kattintva törlődik.
function Stars({ value, onChange }) {
  return (
    <div className="books__stars">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          className={n <= value ? 'books__star is-on' : 'books__star'}
          aria-label={`${n} csillag`}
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

A csillagok és egy jegyzet csak az elolvasott könyveknél jelennek meg a sorban. A jegyzet egy **nem vezérelt** textarea: `defaultValue`-val indul, és csak akkor szól az appnak, amikor
elhagyod (`onBlur`), hogy ne mentsük az egész könyvtárat minden billentyűnél. És amikor az állapot `read`-re vált, jegyezzük meg a dátumot: `finishedAt`.

```jsx file=src/components/BookRow.jsx mark=1,3-5,7,10-18
import Stars from './Stars.jsx'

// …a BookRow-ban:
const setStatus = (status) => onChange({ status, finishedAt: status === 'read' ? new Date().toISOString() : null })

// …a select onChange-e így alakul: (event) => setStatus(event.target.value)
// …a szerzősor alatt:
{book.status === 'read' && <Stars value={book.rating} onChange={(rating) => onChange({ rating })} />}

// …az <li> utolsó gyerekeként:
{book.status === 'read' && (
  <textarea
    className="books__input books__note"
    defaultValue={book.note}
    placeholder="Jegyzet"
    aria-label="Jegyzet"
    onBlur={(event) => onChange({ note: event.target.value })}
  />
)}
```

A teljes `BookRow.jsx` ezekkel a változtatásokkal:

```jsx file=src/components/BookRow.jsx mark=2,7,18,21,28-36
import { STATUSES } from '../books.js'
import Stars from './Stars.jsx'

const LABELS = { want: 'Olvasnám', reading: 'Olvasom', read: 'Elolvastam' }

function BookRow({ book, onChange, onRemove }) {
  const setStatus = (status) => onChange({ status, finishedAt: status === 'read' ? new Date().toISOString() : null })

  return (
    <li className="books__row">
      {book.cover ? <img className="books__cover" src={book.cover} alt="" /> : <div className="books__cover" />}
      <div>
        <h3 className="books__name">{book.title}</h3>
        <p className="books__meta">
          {book.author}
          {book.pages > 0 && ` · ${book.pages} oldal`}
        </p>
        {book.status === 'read' && <Stars value={book.rating} onChange={(rating) => onChange({ rating })} />}
      </div>
      <div className="books__side">
        <select className="books__input" value={book.status} aria-label="Állapot" onChange={(event) => setStatus(event.target.value)}>
          {STATUSES.map((name) => (
            <option key={name} value={name}>{LABELS[name]}</option>
          ))}
        </select>
        <button type="button" className="books__button books__button--ghost" onClick={onRemove}>Törlés</button>
      </div>
      {book.status === 'read' && (
        <textarea
          className="books__input books__note"
          defaultValue={book.note}
          placeholder="Jegyzet"
          aria-label="Jegyzet"
          onBlur={(event) => onChange({ note: event.target.value })}
        />
      )}
    </li>
  )
}

export default BookRow
```

:::check Ellenőrzés
Állíts egy könyvet "Elolvastam"-ra: megjelennek a csillagok és egy jegyzetmező. Kattints 4 csillagra, írj egy jegyzetet, kattints máshova, frissíts: mindkettő megmarad. Kattints újra a negyedik
csillagra: az értékelés törlődik. Egy "Olvasom" könyv egyiket sem mutatja.
:::

### Olvasási cél és statisztika

Egy cél játékká teszi a listát: "12 könyv idén". Az elolvasott könyvek, az oldalak és az átlagos értékelés mind a listából **származtatottak**, `filter`-rel és `reduce`-szal
(a `reduce` egy listát jár be futó összeggel). Maga a cél mentett:

```jsx file=src/App.jsx
const [goal, setGoal] = useLocalStorage('library-goal', 12)

// …származtatott értékek:
const read = books.filter((book) => book.status === 'read')
const rated = read.filter((book) => book.rating > 0)
const average = rated.length ? (rated.reduce((sum, book) => sum + book.rating, 0) / rated.length).toFixed(1) : null
const pages = read.reduce((sum, book) => sum + book.pages, 0)

// …a JSX-ben, legfelül:
<section className="books__card books__goal">
  <label className="books__field">
    Éves cél
    <input className="books__input" type="number" min="1" value={goal} onChange={(event) => setGoal(Math.max(1, Number(event.target.value)))} />
  </label>
  <div className="books__progress" role="progressbar" aria-valuemin={0} aria-valuemax={goal} aria-valuenow={Math.min(read.length, goal)}>
    <div style={{ width: `${Math.min(100, (read.length / goal) * 100)}%` }} />
  </div>
  <p className="books__meta">
    {read.length} / {goal} könyv elolvasva
    {pages > 0 && ` · ${pages} oldal`}
    {average && ` · Átlag: ${average} ★`}
  </p>
</section>
```

A `Math.min(100, …)` megakadályozza, hogy a sáv a végén túlfusson, ha túlteljesíted a célt. A `role="progressbar"` és az `aria-` értékek megmondják a képernyőolvasónak, mit jelent
a sáv.

A teljes `App.jsx` a céllal:

```jsx file=src/App.jsx mark=13,21-24,29-42
import { useState } from 'react'
import './App.css'
import BookForm from './components/BookForm.jsx'
import BookRow from './components/BookRow.jsx'
import Search from './components/Search.jsx'
import { STATUSES } from './books.js'
import { useLocalStorage } from './useLocalStorage.js'

const LABELS = { want: 'Olvasnám', reading: 'Olvasom', read: 'Elolvastam' }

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
      <h1 className="books__title">Könyvtár</h1>
      <section className="books__card books__goal">
        <label className="books__field">
          Éves cél
          <input className="books__input" type="number" min="1" value={goal} onChange={(event) => setGoal(Math.max(1, Number(event.target.value)))} />
        </label>
        <div className="books__progress" role="progressbar" aria-valuemin={0} aria-valuemax={goal} aria-valuenow={Math.min(read.length, goal)}>
          <div style={{ width: `${Math.min(100, (read.length / goal) * 100)}%` }} />
        </div>
        <p className="books__meta">
          {read.length} / {goal} könyv elolvasva
          {pages > 0 && ` · ${pages} oldal`}
          {average && ` · Átlag: ${average} ★`}
        </p>
      </section>
      <Search titles={books.map((book) => book.title)} onAdd={addBook} />
      <section className="books__card">
        <BookForm onAdd={addBook} />
        <div className="books__tabs">
          {['all', ...STATUSES].map((name) => (
            <button key={name} type="button" className={shelf === name ? 'books__tab is-active' : 'books__tab'} aria-pressed={shelf === name} onClick={() => setShelf(name)}>
              {name === 'all' ? 'Mind' : LABELS[name]} ({name === 'all' ? books.length : books.filter((book) => book.status === name).length})
            </button>
          ))}
        </div>
        {visible.length === 0 ? (
          <p className="books__status">Itt még nincs könyv.</p>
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

:::check Ellenőrzés
Jelölj két könyvet elolvasottnak: a sáv 2 / 12-ig telik, az oldalak összeadódnak (a katalógusból hozzáadott könyveknél), és az átlag a csillagaidat követi. Állítsd a célt 2-re: a sáv
tele van. Frissíts: minden megmarad.
:::

:::try Próbáld ki
Csak az **idén** befejezett könyveket számold a `finishedAt`-tal (`new Date(book.finishedAt).getFullYear() === new Date().getFullYear()`). Vagy rendezd a listát értékelés szerint. A bejelentkezéshez és a felhőmentéshez
valódi szerver kell, fiókokkal: a kamu szerver `/api/posts`-szerű gyűjteménye (`POST /api/books-mine`) az első lépés a `localStorage` helyett.
:::

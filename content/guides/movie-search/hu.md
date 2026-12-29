# Mit építünk?

Egy filmkereső: beírsz egy címet, látod a találatokat a plakátjukkal, megnyitsz egyet a részletekhez, és megtartod a kedvenceidet. Ez az első app **több
oldallal**, így megismered a **routingot**: a böngésző címe dönti el, mi van a képernyőn, és a Vissza gomb működik. Közben a keresés **okos** lesz:
megvárja, amíg abbahagyod a gépelést (debounce), mielőtt kérdez a szervertől, és a címben él, így egy keresés könyvjelzőzhető és megosztható.

A filmek a kurzus kamu szerveréről jönnek (`src/fakeApi.js`): tizenkét kitalált film kódból rajzolt plakáttal, a `/api/movies?q=moon&page=1` címre válaszolva, mint egy
valódi filmadatbázis.

:::levels
- Egy keresőmező és egy találatrács címekkel és plakátokkal. | kb. 1,5 óra
- Keresés gépelés közben debounce-szal, üres és hiba állapot, és egy részletes oldal React Routerrel. | kb. 2,5 óra
- Oldalszámok, a címben tartott keresés, és kedvencek saját oldalon. | kb. 2 óra
:::

**Jó, ha ismered (ajánlott, nem kötelező):** komponensek, props, állapot, `useEffect`, `fetch`, saját hookok. Mindegyiket elmagyarázzuk, amikor először előkerül.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 20-movie-search/start https://github.com/mazsola739/rika-mentoring.git movie-search
cd movie-search
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `movie-search` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldal a "Movie Search" címet mutatja. A `src/App.css` kész (osztályok: `movies`, `movies__grid`, `movies__card`, …). A
`src/fakeApi.js` a kamu szerver, a `src/useFetch.js` egy kész [[saját hook|custom hook]], amely adatot tölt be, a `src/useLocalStorage.js` pedig egy hook, amely egy értéket a böngészőben tart meg. A feladat `package.json` fájlja már
tartalmazza a `react-router-dom`-ot, amit az `npm install` letöltött: a középső szinten használjuk.
:::

### Egy keresőmező

A keresés egy **kérés**, amiben egy szó van: `/api/movies?q=moon`. A `?` utáni rész a **lekérdezés** (query string): nevek és értékek a szervernek. A szöveget
címbarát alakra kell hozni (a szóköz és az `&` elrontaná), amit az `encodeURIComponent` tesz meg. Két [[állapot|state]]-ot tartunk (`useState`: megjegyzett érték, amelynek változása újrarajzolja a képernyőt): mi van a mezőben (`text`), és mire
kerestünk (`query`); az Enter egy űrlapban az egyiket átmásolja a másikba. Az eredmény a `useFetch(url)`-ből jön: ez egy hook (`use`-zal kezdődő függvény), amely visszaadja a `data`, `loading` (még vár), `error` és `reload` értékeket, és újra kérdez, ha a cím változik:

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
      <h1 className="movies__title">Filmkereső</h1>
      <form onSubmit={search}>
        <input
          className="movies__input"
          type="search"
          value={text}
          placeholder="Film címe…"
          aria-label="Keresés"
          onChange={(event) => setText(event.target.value)}
        />
      </form>
      {loading && !data && <p className="movies__status">Filmek betöltése…</p>}
      {error && <p className="movies__error">Hiba: {error}</p>}
      {data && <p className="movies__status">{data.total} film</p>}
    </main>
  )
}

export default App
```

Az üres keresés mindent visszaad, ez a szerver saját szabálya: nincs szó, nincs szűrés. A szerver hat filmet küld egy oldalon,
ezért a számláló 12-t mutat, de a `data.results`-ban az első 6 van.

:::check Ellenőrzés
Az elején egy pillanat múlva megjelenik "12 film". Írd be: `moon`, Enter: "1 film" (a Moon Garden). Egy szó, ami semmire sem illik: "0 film".
:::

### Plakátok és címek

Minden film egy kártya lesz. A `data.results` tömb `{ id, title, year, rating, overview, poster }` objektumokat tartalmaz (a plakát kódból rajzolt kép, tehát csak egy URL az
`<img>`-nek). Hozd létre a `src/components/MovieCard.jsx` fájlt:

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

A plakát `alt=""` üres: a cím mellette van, és egy dekoratív képet nem kell kétszer felolvasni. A `movie` egy [[prop|props]] (bemenet a szülő komponenstől), a listában pedig minden kártya `key`-t kap: egyedi értéket, amelyről a React megkülönbözteti az elemeket. Az `App`-ban cseréld le a "film" számláló sort:

```jsx file=src/App.jsx mark=1,4-8
import MovieCard from './components/MovieCard.jsx'

// …a `{data && …}` sor helyett:
{data && (
  <ul className="movies__grid">
    {data.results.map((movie) => (
      <MovieCard key={movie.id} movie={movie} />
    ))}
  </ul>
)}
```

:::check Ellenőrzés
Színes plakátok rácsa címekkel és évszámokkal. Keress rá: `garden`: csak azok a filmek, amiknek a címében vagy leírásában benne van. Commitold a kezdő szintet.
:::

## Középső szint {level=2}

### Keresés gépelés közben

A legtöbben Enter nélkül várják az eredményt. Az egyszerű megoldás, a kérés minden billentyűleütésre, pazarló: a "moon" négy kérést küld, és az első
hármat eldobjuk. A **debounce** megvárja, amíg a gépelés **megáll** (mondjuk 400 ms-ra), és csak ekkor használja az értéket. Még egy kis hook, `src/useDebounce.js`:

```jsx file=src/useDebounce.js mark=5-8
import { useEffect, useState } from 'react'

// Az `value`-t adja vissza, de csak akkor, ha `delay` ezredmásodpercig nem változott.
export function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debounced
}
```

A [[useEffect]] a rajzolás után futtat kódot, és újra, ha a listájában lévő érték változik; a visszaadott függvény (a takarítás) ez előtt fut le. Így a `value` minden változása elindít egy időzítőt, és a takarítóban **törli az előzőt**: csak ha 400 ms telik el újabb változás nélkül, fejeződik be az időzítő, és a
`debounced` felveszi az értéket. Az űrlapra már nincs szükség:

```jsx file=src/App.jsx mark=1,3-4,6-12
import { useDebounce } from './useDebounce.js'

// …az App-ban, a query állapot és a search függvény helyett:
const query = useDebounce(text.trim(), 400)

// …és az űrlapból csak a mező marad:
<input
  className="movies__input"
  type="search"
  value={text}
  placeholder="Film címe…"
  aria-label="Keresés"
  onChange={(event) => setText(event.target.value)}
/>
```

Hogy lásd, hányszor kérdezi meg az app a szervert, egy időre írd be a `src/useFetch.js`-be, a `fakeFetch(url)` fölötti sorba: `console.log(url)`.
(A kamu szerver az oldalon belül fut, ezért a böngésző Network fülén nem látszik semmi.)

:::check Ellenőrzés
Írd be a `paper` szót lassan, aztán gyorsan: a rács körülbelül fél másodperccel az után frissül, hogy abbahagytad. Gyors gépelésnél a böngésző
konzoljában (++F12++) egyetlen új sor jelenik meg, `q=paper` a végén, nem öt. Enter nem kell. Utána töröld a `console.log` sort.
:::

### Nincs találat, vagy valami elromlott

Két állapot még hiányzik: egy **találat nélküli** keresés (más, mint a "még tölt"), és egy **hibás** kérés, újrapróbálás lehetőségével. A hook
adja a `reload`-ot:

```jsx file=src/App.jsx mark=1,3-7,9-10
const { data, loading, error, reload } = useFetch(`/api/movies?q=${encodeURIComponent(query)}`)

// …a hibasor helyett, és a betöltés sor után:
{error && (
  <p className="movies__error">
    Hiba: {error} <button type="button" className="movies__button" onClick={reload}>Újra</button>
  </p>
)}
{data && data.results.length === 0 && <p className="movies__status">Nincs találat erre: „{query}”.</p>}
{data && data.results.length > 0 && ( …a rács… )}
```

A hiba kipróbálásához egy időre írd be ezt a két sort a `src/App.jsx`-be: az importot a többi import mellé, a hívást az importok
alá, az `App`-on kívülre. Keress rá néhány szóra, nyomd meg a(z) „Újra” gombot, aztán vedd ki mindkét sort.

```jsx file=src/App.jsx
import { fakeApi } from './fakeApi.js'

fakeApi.config({ failRate: 0.5 })
```

### Routing React Routerrel

Eddig az egész app egyetlen képernyő. Egy filmnek **saját oldal** kell, saját címmel, hogy a Vissza működjön, és a linket el lehessen küldeni egy barátnak.
Ez a **routing**: a cím egy része dönti el, melyik komponens látszik. A React Router ennek a szokásos könyvtára. Mi a hash-os változatot, a `HashRouter`-t használjuk, ami az oldalt a
`#` utáni részben tartja, így bármilyen statikus tárhelyen működik.

Először vidd ki a kereső képernyőt az `App`-ból egy saját fájlba, a `src/pages/Search.jsx`-be. Ide kerül az állapot, a hookok és
minden, ami a `<main>`-ben a címen kívül van, `<main>` helyett egy `<>…</>` fragmentben visszaadva:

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
        placeholder="Film címe…"
        aria-label="Keresés"
        onChange={(event) => setText(event.target.value)}
      />
      {loading && !data && <p className="movies__status">Filmek betöltése…</p>}
      {error && (
        <p className="movies__error">
          Hiba: {error} <button type="button" className="movies__button" onClick={reload}>Újra</button>
        </p>
      )}
      {data && data.results.length === 0 && <p className="movies__status">Nincs találat erre: „{query}”.</p>}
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

Az `App` ezután csak azt dönti el, melyik oldalt mutassa. Cseréld le a teljes `src/App.jsx`-et erre (a `Detail.jsx`-et is importálja,
amelyet a következő lépésben, az „Egy részletes oldal” részben hozol létre, addig az oldal hibát mutat):

```jsx file=src/App.jsx
import { HashRouter, NavLink, Route, Routes } from 'react-router-dom'
import './App.css'
import Detail from './pages/Detail.jsx'
import Search from './pages/Search.jsx'

function App() {
  return (
    <HashRouter>
      <main className="movies">
        <h1 className="movies__title">Filmkereső</h1>
        <nav className="movies__nav">
          <NavLink to="/" end>Keresés</NavLink>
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

A `<Routes>` az **első** olyan útvonalat mutatja, aminek a `path`-ja illik a címhez. Az `:id` **paraméter**: a `/movie/3` és a `/movie/7` is illik, és az oldal megkérdezheti, melyik.
A `NavLink` olyan link, ami nem tölti újra az oldalt, és az aktuális oldalon `active` osztályt kap (a CSS formázza). A kártyán a plakát és a cím a filmre mutató link lesz:

```jsx file=src/components/MovieCard.jsx
import { Link } from 'react-router-dom'

// …az <li>-n belül:
<Link to={`/movie/${movie.id}`}>
  <img className="movies__poster" src={movie.poster} alt="" />
  <h2 className="movies__name">{movie.title}</h2>
  <p className="movies__meta">{movie.year}</p>
</Link>
```

### Egy részletes oldal

A `useParams()` a cím paramétereit adja (`{ id: '3' }`), a `/api/movies/3` pedig azt az egy filmet. Hozd létre a `src/pages/Detail.jsx` fájlt:

```jsx file=src/pages/Detail.jsx mark=6-7
import { Link, useParams } from 'react-router-dom'
import { useFetch } from '../useFetch.js'

function Detail() {
  const { id } = useParams()
  const { data: movie, loading, error } = useFetch(`/api/movies/${id}`)

  return (
    <>
      <Link to="/">← Vissza a kereséshez</Link>
      {loading && <p className="movies__status">Filmek betöltése…</p>}
      {error && <p className="movies__error">Ez a film nem található.</p>}
      {movie && (
        <article className="movies__detail">
          <img className="movies__poster" src={movie.poster} alt="" />
          <div>
            <h2 className="movies__title">{movie.title}</h2>
            <p className="movies__meta">
              {movie.year} · Értékelés: {movie.rating} / 10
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

A `data: movie` kibontás közben átnevezi a tulajdonságot, így a kód természetesen olvasható.

:::check Ellenőrzés
Kattints egy kártyára: a cím változik (`#/movie/3`), és megjelenik a részletes oldal. A böngésző Vissza gombja a listára visz (a keresőszöveg egyelőre elveszik; a következő szint
javítja). Nyisd meg kézzel a `#/movie/99` címet: "Ez a film nem található.", a kamu szerver 404-e. Commit.
:::

:::mistake Gyakori hiba
Egy sima `<a href="/movie/3">` használata az oldalak között. A böngésző **mindent újratölt**, és az app a nulláról indul. React Router appban használj
`Link`-et és `NavLink`-et (kódból pedig a `useNavigate` hookot).
:::

## Haladó szint {level=3}

### Oldalak, és a keresés a címben

A keresőszövegnek a címben kell élnie, `#/?q=moon&page=2`: így a Vissza az előző keresésre visz, és egy link megosztja. A query string olyan állapot, amit a
**router** tart, a `useSearchParams`-on át (úgy működik, mint a `useState`, de az értéke a címben van). A debounce-olt szöveg oda íródik, a kérés pedig onnan olvas:

```jsx file=src/pages/Search.jsx
import { useEffect, useState } from 'react' // a régi `useState` import helyett
import { useSearchParams } from 'react-router-dom'

// …a Search-ben a `text` állapot, a `query` sor és a `useFetch` sor helyére:
const [params, setParams] = useSearchParams()
const q = params.get('q') ?? ''
const page = Number(params.get('page')) || 1
const [text, setText] = useState(q) // ami a mezőben van, a címből indulva
const typed = useDebounce(text, 400)
const { data, loading, error, reload } = useFetch(`/api/movies?q=${encodeURIComponent(q)}&page=${page}`)

// Ha a gépelés megáll, az új szöveg a ?q= -ba kerül (és az oldal újra 1-ről indul).
useEffect(() => {
  if (typed !== q) setParams(typed ? { q: typed } : {})
}, [typed])

// A cím gépelés nélkül változott (Vissza gomb, hivatkozás): a mező is azt mutassa.
useEffect(() => {
  if (q !== typed) setText(q)
}, [q])

const goTo = (next) => setParams(q ? { q, page: next } : { page: next })
```

A két effekt egymással ellentétes irányba dolgozik: az első a beírt szöveget írja a címbe, a második a címet másolja vissza a
mezőbe, ha az magától változik. Amikor az első épp most írta be a szövegedet, `q` és `typed` egyforma, így a második nem csinál
semmit, és nem írja felül a betűidet. A „nincs találat” sorban a `{query}`-t cseréld `{q}`-ra.

A `params.get('page')` szöveg (vagy `null`), ezért a `Number(…) || 1` számot csinál belőle, hiányzás esetén 1-et. A szerver `page`, `totalPages` és `total` értéket ad vissza, két gomb
pedig lapoz:

A `Search`-ben a rács alá kerülnek, közvetlenül a záró `</>` elé. Csak akkor látszanak, ha van mit lapozni:

```jsx file=src/pages/Search.jsx
{data && data.results.length > 0 && (
  <div className="movies__pager">
    <button type="button" className="movies__button movies__button--ghost" disabled={page <= 1} onClick={() => goTo(page - 1)}>
      Előző
    </button>
    <span>{data.page}. oldal / {data.totalPages}</span>
    <button type="button" className="movies__button movies__button--ghost" disabled={page >= data.totalPages} onClick={() => goTo(page + 1)}>
      Következő
    </button>
  </div>
)}
```

Ürítsd ki a keresőmezőt, hogy mind a tizenkét filmet lásd két oldalon (oldalanként hat).

:::check Ellenőrzés
Keress rá: `s`: a címben `?q=s` látszik. Menj a 2. oldalra, nyiss meg egy filmet, nyomd a Vissza gombot: ugyanannak a keresésnek a 2. oldalán vagy. Töltsd újra az oldalt: a keresés
és az oldal megvan, és a mező a szöveget mutatja.
:::

### Kedvencek

Egy szív minden kártyán, és egy kedvencek oldal. A lista a `localStorage`-ban (a böngésző kis, frissítés után is megmaradó tárolójában) él; a `useLocalStorage` úgy működik, mint a `useState`, de oda is menti az értéket. egy kis hook egy helyen tartja a három műveletet, és csak azt menti, amire a kártyának szüksége van (így a kedvencek oldal
a szerver megkérdezése nélkül meg tudja mutatni). Hozd létre a `src/useFavorites.js` fájlt:

```jsx file=src/useFavorites.js
import { useLocalStorage } from './useLocalStorage.js'

// A kedvenc filmek, a böngészőben tartva. Egy kedvenc: { id, title, year, poster }.
export function useFavorites() {
  const [favorites, setFavorites] = useLocalStorage('movie-favorites', [])
  const isFavorite = (id) => favorites.some((movie) => movie.id === id)
  const toggle = ({ id, title, year, poster }) =>
    setFavorites(isFavorite(id) ? favorites.filter((movie) => movie.id !== id) : [...favorites, { id, title, year, poster }])
  return { favorites, isFavorite, toggle }
}
```

A kártya egy szív gombot kap (a linken kívül, így a rákattintás nem nyitja meg a filmet), `favorite` és `onToggle` propokkal:

```jsx file=src/components/MovieCard.jsx
function MovieCard({ movie, favorite, onToggle }) {

// …a </Link> után, az <li>-n belül:
<button
  type="button"
  className="movies__heart"
  aria-pressed={favorite}
  aria-label={`${favorite ? 'Törlés a kedvencek közül' : 'Kedvenc'}: ${movie.title}`}
  onClick={() => onToggle(movie)}
>
  {favorite ? '♥' : '♡'}
</button>
```

A `Search`-ben importáld a hookot (`import { useFavorites } from '../useFavorites.js'`), aztán írd be: `const { isFavorite, toggle } = useFavorites()` és `<MovieCard … favorite={isFavorite(movie.id)} onToggle={toggle} />`. A kedvencek oldal,
a `src/pages/Favorites.jsx`, ugyanaz a rács a mentett filmekkel, egy útvonal és egy nav-link pedig bekötik az appba:

```jsx file=src/pages/Favorites.jsx
import MovieCard from '../components/MovieCard.jsx'
import { useFavorites } from '../useFavorites.js'

function Favorites() {
  const { favorites, isFavorite, toggle } = useFavorites()

  if (favorites.length === 0) return <p className="movies__status">Még nincs kedvenc film.</p>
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

Az `App`-ban: `<Route path="/favorites" element={<Favorites />} />` és `<NavLink to="/favorites">Kedvencek</NavLink>`. A részletes oldalon egy gomb
ugyanazt a `toggle(movie)`-t használhatja.

:::check Ellenőrzés
Kattints szívekre három kártyán (kitöltődnek), nyisd meg a "Kedvencek"-et: a három ott van. Kattints egy szívre ott: kikerül a listából. Frissíts: a lista megmarad.
:::

:::try Próbáld ki
Adj egy "rendezés értékelés szerint" gombot a keresőoldalra (előbb másold a tömböt: `[...data.results].sort(…)`). Vagy szűrj évre egy számmezővel, `data.results.filter(…)`:
a kamu szerver nem szűr évre, az oldal tesz meg. Egy valódi szolgáltatásnak a műfajokra és évekre is vannak végpontjai.
:::

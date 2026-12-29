# Mit építünk?

Egy értékelő app: egy lista dolgokról (itt társasjátékokról), ahol a látogatók **csillagos értékelést** adnak és **véleményt** írnak, az app pedig megmutatja az átlagot, lehet rendezni és szűrni vele, és minden
játéknak saját oldala van. A lecke témája a **származtatott adat**: senki sem írja be, hogy "átlag 4,2", ez a vélemények alapján **kiszámolódik**, minden alkalommal. Közben csinálsz egy igazán újrahasználható komponenst (a
csillagokat, amik mutatnak is és értékelést is fogadnak), dolgozol rendezéssel és szűréssel, és látod, hogyan alakítja a kódot egy kis szabály ("személyenként egy vélemény").

Az öt játék és néhány kezdő vélemény a `src/items.js` fájlban van, erre a leckére kitalálva. Minden a böngészőben marad; az utolsó szakasz arról szól, mi változna egy valódi back enddel.

:::levels
- Játékok csillagos értékeléssel és írott véleménnyel, és mindegyik alatt a vélemények listája. | kb. 2 óra
- Az átlag és a vélemények száma, rendezés és szűrés értékelés szerint, és egy oldal minden játékhoz eloszlás-diagrammal. | kb. 2,5 óra
- Személyenként egy vélemény, "hasznos" szavazatok, és egy játék véleményei ezek szerint rendezve. | kb. 2 óra
:::

**Jó, ha előtte ismered** (ajánlott, de nem kötelező): állapot és props, űrlapok, listák megjelenítése, `localStorage` és React Router.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 24-review-rating/start https://github.com/mazsola739/rika-mentoring.git review-rating
cd review-rating
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `review-rating` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldal a "Review & Rating App" címet mutatja. A `src/App.css` kész (osztályok: `reviews`, `reviews__card`, `reviews__stars`, …). A `src/items.js` az `ITEMS`-t (öt játék) és a `SEED_REVIEWS`-t
(hat kezdő vélemény, mindegyik `{ id, itemId, author, stars, text, helpful }`) tartalmazza. A `src/useLocalStorage.js` a tároló hook.
:::

### Egy újrahasználható csillag-komponens

A csillagokra háromféleképp van szükség: egy értékelés **kiválasztására** (űrlap), egy értékelés **mutatására** (egy vélemény), és egy **átlag** mutatására (lista). Egy komponens mind a hármat tudhatja, ha két döntésből áll: ha kap
`onChange`-et, a csillagok gombok; ha nem, csak a `value`-t mutatják. Az átlag tizedes szám (4,2), ezért a megjelenítés a színes csillagokhoz kerekíti. `src/components/Stars.jsx`:

```jsx file=src/components/Stars.jsx
// Öt csillag. `onChange`-gel kattintható gombok; nélküle csak a `value`-t mutatják (szám, lehet tizedes).
function Stars({ value, onChange }) {
  const shown = Math.round(value)

  if (!onChange) {
    return (
      <span className="reviews__stars" role="img" aria-label={`${value.toFixed(1)} / 5`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <span key={n} className={n <= shown ? 'is-on' : ''}>★</span>
        ))}
      </span>
    )
  }
  return (
    <span className="reviews__stars" role="group" aria-label="Értékelésed">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          className={n <= value ? 'reviews__star is-on' : 'reviews__star'}
          aria-label={`${n} csillag`}
          aria-pressed={n === value}
          onClick={() => onChange(n)}
        >
          ★
        </button>
      ))}
    </span>
  )
}

export default Stars
```

A csak megjelenítő változat **egy** elem `role="img"`-gel és szöveges címkével ("4,2 / 5"): a képernyőolvasó egyszer mondja ki, nem öt csillagot egyenként.

### Egy vélemény megírása

Egy űrlap a csillagokkal és egy szöveggel, `src/components/ReviewForm.jsx`. Nem tudja, hová kerülnek a vélemények: küldéskor az `onSubmit`-ot hívja azzal, amit beírtak. Az `onSubmit` egy **prop** (érték vagy függvény, amit a szülő ad át), a mezők pedig **állapotban** vannak (`useState`), így minden változás újrarajzolja az űrlapot. A csillagos értékelés kötelező (egy 0 csillagos
véleménynek nincs értelme), ezért problémát mutatunk, ha hiányzik:

```jsx file=src/components/ReviewForm.jsx
import { useState } from 'react'
import Stars from './Stars.jsx'

function ReviewForm({ itemId, onSubmit }) {
  const [author, setAuthor] = useState('')
  const [stars, setStars] = useState(0)
  const [text, setText] = useState('')
  const [problem, setProblem] = useState('')

  const submit = (event) => {
    event.preventDefault()
    if (author.trim() === '') return setProblem('Add meg a neved.')
    if (stars === 0) return setProblem('Válassz csillagot.')
    onSubmit({ itemId, author: author.trim(), stars, text: text.trim() })
    setProblem('')
    setStars(0)
    setText('')
  }

  return (
    <form className="reviews__form" onSubmit={submit}>
      <label className="reviews__field">
        A neved
        <input className="reviews__input" value={author} onChange={(event) => setAuthor(event.target.value)} />
      </label>
      <Stars value={stars} onChange={setStars} />
      <label className="reviews__field">
        Vélemény (nem kötelező)
        <textarea className="reviews__input" rows={3} value={text} onChange={(event) => setText(event.target.value)} />
      </label>
      {problem && <p className="reviews__error">{problem}</p>}
      <button type="submit" className="reviews__button">Küldés</button>
    </form>
  )
}

export default ReviewForm
```

A `return setProblem(…)` az üzenet beállítása után azonnal kilép a függvényből (rövid írásmód arra, hogy "állítsd be, és állj meg").

### A játékok a véleményeikkel

Az `App` tartja a vélemények listáját (a `localStorage`-ban, a mintavéleményekből indulva), és minden játékot kártyaként mutat: név, leírás, a vélemények és az űrlap. Egy vélemény az **elejére** kerül, így a legújabb van felül: A `useLocalStorage` kész hook, úgy működik, mint a `useState`, de az értéket a böngészőben is megőrzi; a lista elemein a `key` egyedi azonosító, amiből a React megkülönbözteti őket.

```jsx file=src/App.jsx mark=1-6,9-10,12,18-35
import './App.css'
import ReviewForm from './components/ReviewForm.jsx'
import Stars from './components/Stars.jsx'
import { ITEMS, SEED_REVIEWS } from './items.js'
import { useLocalStorage } from './useLocalStorage.js'

function App() {
  const [reviews, setReviews] = useLocalStorage('review-app-reviews', SEED_REVIEWS)

  const addReview = ({ itemId, author, stars, text }) =>
    setReviews([{ id: crypto.randomUUID(), itemId, author, stars, text, helpful: 0 }, ...reviews])

  return (
    <main className="reviews">
      <h1 className="reviews__title">Társasjáték-értékelő</h1>
      <ul className="reviews__list">
        {ITEMS.map((item) => (
          <li key={item.id} className="reviews__card">
            <h2 className="reviews__name">{item.name}</h2>
            <p className="reviews__meta">{item.blurb}</p>
            {reviews
              .filter((review) => review.itemId === item.id)
              .map((review) => (
                <div key={review.id} className="reviews__review">
                  <Stars value={review.stars} />
                  <strong>{review.author}</strong>
                  {review.text && <p>{review.text}</p>}
                </div>
              ))}
            <ReviewForm itemId={item.id} onSubmit={addReview} />
          </li>
        ))}
      </ul>
    </main>
  )
}

export default App
```

:::check Ellenőrzés
Öt kártya a mintavélemények-kel. Írj véleményt értékelés nélkül: "Válassz csillagot." Értékeléssel: megjelenik a játék véleményeinek tetején, a csillagaival. Frissíts: megmarad. Commitold a kezdő szintet.
:::

## Középső szint {level=2}

### Származtatott adat: az átlag

Hány vélemény van, és mennyi az átlag? Ezek a számok nincsenek eltárolva sehol: a véleményekből jönnek, minden alkalommal, amikor kellenek, vagyis **sosem lehetnek elavultak**. Tedd a számolást egy sima függvénybe,
`src/stats.js`, és kiszolgálja a listát és a részletes oldalt (és az eloszlás-diagramot):

```jsx file=src/stats.js mark=3-6
// Egy elem véleményei mire jönnek ki: hány van, az átlag, és az egyes csillagszámokból hány (5-től 1-ig).
export function summarize(reviews) {
  const count = reviews.length
  const average = count === 0 ? 0 : reviews.reduce((sum, review) => sum + review.stars, 0) / count
  const distribution = [5, 4, 3, 2, 1].map((stars) => reviews.filter((review) => review.stars === stars).length)
  return { count, average, distribution }
}
```

A `reduce` összeadja az összes csillagot (a `sum` 0-ról indul), a darabszámmal osztva pedig az átlagot kapjuk; vélemények nélkül 0-t osztanánk 0-val, ezért ezt az esetet előbb kezeljük. Az eloszlás
öt szám: hány 5 csillagos vélemény van, hány 4 csillagos, és így tovább.

### Egy listaoldal rendezéssel és szűréssel

Az első képernyő a játékok listája lesz az összegzésükkel, a vélemények pedig minden játék saját oldalára költöznek. Most egy **router** kell (`react-router-dom`, már telepítve): minden címhez más oldalt mutat. A `HashRouter` körülveszi az appot, minden `Route` egy címet köt egy komponenshez, a `/` a lista, a `/item/:id` egy játék. Készítsd el a `src/pages/Home.jsx` fájlt, ami minden
játékból egy **sort** csinál a játékkal és az összegzésével, szűri a sorokat, aztán rendezi őket. A `sort` megváltoztatja a tömböt, amin hívják, de a `filter` és a `map` már új tömböket csinált, így itt biztonságos
(közvetlenül a `reviews`-n nem lenne az: előbb másolj, `[...reviews].sort(…)`).

```jsx file=src/pages/Home.jsx mark=1-2,5-7
const [sort, setSort] = useState('top')
const [minStars, setMinStars] = useState(0)

// …a komponensben, a `reviews` beolvasása után:
const rows = ITEMS.map((item) => ({ item, ...summarize(reviews.filter((review) => review.itemId === item.id)) }))
  .filter((row) => row.average >= minStars)
  .sort((a, b) => {
    if (sort === 'name') return a.item.name.localeCompare(b.item.name)
    if (sort === 'most') return b.count - a.count
    return b.average - a.average
  })
```

A `sort` összehasonlító függvénye negatív számot ad, ha az `a` megy előre, pozitívat, ha a `b`: a `b.average - a.average` a **magasabb** átlagot teszi előre; a `localeCompare` helyesen hasonlít össze szövegeket, ékezetekkel együtt. A kártyák fölött
két választó változtatja a `sort`-ot és a `minStars`-t, és minden kártya mutatja a `<Stars value={average} />`-t a számmal és a darabszámmal:

```jsx file=src/pages/Home.jsx
<select className="reviews__input" value={sort} onChange={(event) => setSort(event.target.value)}>
  <option value="top">Legjobbra értékelt</option>
  <option value="most">Legtöbb vélemény</option>
  <option value="name">Név szerint</option>
</select>
<select className="reviews__input" value={minStars} onChange={(event) => setMinStars(Number(event.target.value))}>
  <option value={0}>Bármennyi csillag</option>
  <option value={3}>3+ csillag</option>
  <option value={4}>4+ csillag</option>
</select>

// …játékonként:
<Link to={`/item/${item.id}`}><h2 className="reviews__name">{item.name}</h2></Link>
<Stars value={average} /> <span className="reviews__meta">{average.toFixed(1)} · {count} vélemény</span>
```

(Az oldal a véleményeket a `useLocalStorage('review-app-reviews', SEED_REVIEWS)`-zel olvassa, mint az `App`; a következő szint ezt hookba teszi.) Az `App` most már csak a routert és a címet tartalmazza.

A teljes `Home.jsx` és `App.jsx` (az `ItemPage.jsx` a következő lépésben jön, addig az oldal hibát jelez):

```jsx file=src/pages/Home.jsx
import { useState } from 'react'
import { Link } from 'react-router-dom'
import Stars from '../components/Stars.jsx'
import { ITEMS, SEED_REVIEWS } from '../items.js'
import { summarize } from '../stats.js'
import { useLocalStorage } from '../useLocalStorage.js'

function Home() {
  const [reviews] = useLocalStorage('review-app-reviews', SEED_REVIEWS)
  const [sort, setSort] = useState('top')
  const [minStars, setMinStars] = useState(0)

  const rows = ITEMS.map((item) => ({ item, ...summarize(reviews.filter((review) => review.itemId === item.id)) }))
    .filter((row) => row.average >= minStars)
    .sort((a, b) => {
      if (sort === 'name') return a.item.name.localeCompare(b.item.name)
      if (sort === 'most') return b.count - a.count
      return b.average - a.average
    })

  return (
    <>
      <div className="reviews__bar">
        <label className="reviews__field">
          Rendezés
          <select className="reviews__input" value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="top">Legjobbra értékelt</option>
            <option value="most">Legtöbb vélemény</option>
            <option value="name">Név szerint</option>
          </select>
        </label>
        <label className="reviews__field">
          Minimum értékelés
          <select className="reviews__input" value={minStars} onChange={(event) => setMinStars(Number(event.target.value))}>
            <option value={0}>Bármennyi csillag</option>
            <option value={3}>3+ csillag</option>
            <option value={4}>4+ csillag</option>
          </select>
        </label>
      </div>
      <ul className="reviews__list">
        {rows.map(({ item, count, average }) => (
          <li key={item.id} className="reviews__card">
            <Link to={`/item/${item.id}`}><h2 className="reviews__name">{item.name}</h2></Link>
            <p className="reviews__meta">{item.blurb}</p>
            <div>
              <Stars value={average} /> <span className="reviews__meta">{average.toFixed(1)} · {count} vélemény</span>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}

export default Home
```

```jsx file=src/App.jsx
import { HashRouter, Link, Route, Routes } from 'react-router-dom'
import './App.css'
import Home from './pages/Home.jsx'
import ItemPage from './pages/ItemPage.jsx'

function App() {
  return (
    <HashRouter>
      <main className="reviews">
        <h1 className="reviews__title">
          <Link to="/" style={{ color: 'inherit', textDecoration: 'none' }}>Társasjáték-értékelő</Link>
        </h1>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/item/:id" element={<ItemPage />} />
        </Routes>
      </main>
    </HashRouter>
  )
}

export default App
```

:::check Ellenőrzés
Csempék az átlaggal és a vélemények számával. A "Legtöbb vélemény" a "Lantern Race"-t és a "Tiny Tides"-t teszi előre (kettő-kettő); a "Legjobbra értékelt" a "Lantern Race"-t és a "Tiny Tides"-t (mindkettő 4,5) teszi legfelülre; a "4+ csillag" csak ezt a kettőt hagyja meg. A név betűrendbe rendez.
:::

### Egy oldal minden játékhoz

A `/item/:id` egy játékot mutat: az összegzést **eloszlás-diagrammal** (minden csillagszámhoz egy sáv, olyan széles, amilyen az aránya), az értékelő űrlapot és a véleményeket. Ugyanazok az elemek, mint korábban, egy oldalon; a `useParams` adja a címből az `:id`-t. `src/pages/ItemPage.jsx`:

```jsx file=src/pages/ItemPage.jsx mark=1-3,5-6,13-14
const { id } = useParams()
const item = ITEMS.find((candidate) => candidate.id === id)
if (!item) return <p className="reviews__error">Ez a játék nem található.</p>

const mine = reviews.filter((review) => review.itemId === id)
const { count, average, distribution } = summarize(mine)

// …a diagram:
<div className="reviews__bars">
  {distribution.map((n, i) => (
    <div key={i} className="reviews__row">
      <span>{5 - i}★</span>
      <div className="reviews__track">
        <div style={{ width: count ? `${(n / count) * 100}%` : 0 }} />
      </div>
      <span>{n}</span>
    </div>
  ))}
</div>
```

A `distribution[0]` az 5 csillagos vélemények száma, ezért a felirat `5 - i`. A színes sáv szélessége `n / count`, százalékban (és `0`, ha nincs vélemény, hogy ne osszunk nullával). Alatta jön a `ReviewForm` és a játék véleményeinek
(`mine`) listája, ugyanaz a jelölés, mint a kezdő változatban.

A teljes `ItemPage.jsx`:

```jsx file=src/pages/ItemPage.jsx
import { Link, useParams } from 'react-router-dom'
import ReviewForm from '../components/ReviewForm.jsx'
import Stars from '../components/Stars.jsx'
import { ITEMS, SEED_REVIEWS } from '../items.js'
import { summarize } from '../stats.js'
import { useLocalStorage } from '../useLocalStorage.js'

function ItemPage() {
  const { id } = useParams()
  const [reviews, setReviews] = useLocalStorage('review-app-reviews', SEED_REVIEWS)
  const item = ITEMS.find((candidate) => candidate.id === id)
  if (!item) return <p className="reviews__error">Ez a játék nem található.</p>

  const addReview = ({ itemId, author, stars, text }) =>
    setReviews([{ id: crypto.randomUUID(), itemId, author, stars, text, helpful: 0 }, ...reviews])

  const mine = reviews.filter((review) => review.itemId === id)
  const { count, average, distribution } = summarize(mine)

  return (
    <>
      <Link to="/">← Vissza</Link>
      <section className="reviews__card">
        <h2 className="reviews__name">{item.name}</h2>
        <p className="reviews__meta">{item.blurb}</p>
        <div>
          <Stars value={average} /> <span className="reviews__meta">{average.toFixed(1)} · {count} vélemény</span>
        </div>
        <div className="reviews__bars">
          {distribution.map((n, i) => (
            <div key={i} className="reviews__row">
              <span>{5 - i}★</span>
              <div className="reviews__track">
                <div style={{ width: count ? `${(n / count) * 100}%` : 0 }} />
              </div>
              <span>{n}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="reviews__card">
        <ReviewForm itemId={id} onSubmit={addReview} />
      </section>
      <ul className="reviews__list">
        {mine.map((review) => (
          <li key={review.id} className="reviews__review">
            <Stars value={review.stars} />
            <strong>{review.author}</strong>
            {review.text && <p>{review.text}</p>}
          </li>
        ))}
      </ul>
    </>
  )
}

export default ItemPage
```

:::check Ellenőrzés
Kattints egy játékra: az oldala az átlaggal, az öt sávval, az űrlappal és a véleményeivel. Írj véleményt: az átlag, a sávok és a lista együtt frissül, mert mind ugyanabból a listából számolódik. A Vissza a listára visz, ahol a számok is
változtak. Commitold a középső szintet.
:::

## Haladó szint {level=3}

### Személyenként egy vélemény

Most egy ember húsz véleményt is írhat ugyanarról a játékról. Egy szabály: **személyenként és játékonként egy vélemény**; az újraírás felülírja a korábbit. Az embereket a beírt nevük azonosítja (egy valódi app belépést használna), és megjegyezzük a nevet, hogy ne kelljen újra
beírni. A vélemények minden módosítását jó **egy helyen** tartani, egy **saját hookban** (saját, `use`-zal kezdődő nevű függvény, ami más hookokat használ) a logikával és a mentett állapottal. `src/useReviews.js`:

```jsx file=src/useReviews.js mark=5-9
import { SEED_REVIEWS } from './items.js'
import { useLocalStorage } from './useLocalStorage.js'

// Az összes vélemény, a böngészőben tartva. Személyenként és elemenként egy vélemény: az újraírás felülírja a régit.
export function useReviews() {
  const [reviews, setReviews] = useLocalStorage('review-app-reviews', SEED_REVIEWS)
  const [voted, setVoted] = useLocalStorage('review-app-voted', [])

  const addReview = ({ itemId, author, stars, text }) => {
    const existing = reviews.find((review) => review.itemId === itemId && review.author === author)
    if (existing) setReviews(reviews.map((review) => (review === existing ? { ...review, stars, text } : review)))
    else setReviews([{ id: crypto.randomUUID(), itemId, author, stars, text, helpful: 0 }, ...reviews])
  }

  // Bárki (ebben a böngészőben) egyszer jelölheti hasznosnak a véleményt.
  const markHelpful = (id) => {
    if (voted.includes(id)) return
    setVoted([...voted, id])
    setReviews(reviews.map((review) => (review.id === id ? { ...review, helpful: review.helpful + 1 } : review)))
  }

  return { reviews, voted, addReview, markHelpful }
}
```

Az oldalak most a `const { reviews, voted, addReview, markHelpful } = useReviews()`-t használják a saját `useLocalStorage` és `addReview` helyett. A `ReviewForm`-ban a név a sima `useState` helyett a
`useLocalStorage('review-author', '')`-zel mentődik, és az űrlap megmondja, ha **felülírja** a felhasználó véleményét: `const mine = reviews.some((review) => review.itemId === itemId && review.author === author.trim())`, megjegyzésként és a gomb szövegeként
("Véleményem frissítése" a "Küldés" helyett). Ehhez propként megkapja a `reviews`-t.

A teljes `ReviewForm.jsx` és `ItemPage.jsx`. A `Home.jsx`-ben elég a `useLocalStorage`-os sort a `const { reviews } = useReviews()` sorra cserélni, a `useLocalStorage` és a `SEED_REVIEWS` importját törölni, és importálni a `useReviews`-t a `../useReviews.js`-ből.

```jsx file=src/components/ReviewForm.jsx mark=2,5-6,10,33,35
import { useState } from 'react'
import { useLocalStorage } from '../useLocalStorage.js'
import Stars from './Stars.jsx'

function ReviewForm({ itemId, reviews, onSubmit }) {
  const [author, setAuthor] = useLocalStorage('review-author', '')
  const [stars, setStars] = useState(0)
  const [text, setText] = useState('')
  const [problem, setProblem] = useState('')
  const mine = reviews.some((review) => review.itemId === itemId && review.author === author.trim())

  const submit = (event) => {
    event.preventDefault()
    if (author.trim() === '') return setProblem('Add meg a neved.')
    if (stars === 0) return setProblem('Válassz csillagot.')
    onSubmit({ itemId, author: author.trim(), stars, text: text.trim() })
    setProblem('')
    setStars(0)
    setText('')
  }

  return (
    <form className="reviews__form" onSubmit={submit}>
      <label className="reviews__field">
        A neved
        <input className="reviews__input" value={author} onChange={(event) => setAuthor(event.target.value)} />
      </label>
      <Stars value={stars} onChange={setStars} />
      <label className="reviews__field">
        Vélemény (nem kötelező)
        <textarea className="reviews__input" rows={3} value={text} onChange={(event) => setText(event.target.value)} />
      </label>
      {mine && <p className="reviews__meta">Erről a játékról már írtál: az új véleményed felülírja a régit.</p>}
      {problem && <p className="reviews__error">{problem}</p>}
      <button type="submit" className="reviews__button">{mine ? 'Véleményem frissítése' : 'Küldés'}</button>
    </form>
  )
}

export default ReviewForm
```

```jsx file=src/pages/ItemPage.jsx mark=4,6,10,39
import { Link, useParams } from 'react-router-dom'
import ReviewForm from '../components/ReviewForm.jsx'
import Stars from '../components/Stars.jsx'
import { ITEMS } from '../items.js'
import { summarize } from '../stats.js'
import { useReviews } from '../useReviews.js'

function ItemPage() {
  const { id } = useParams()
  const { reviews, addReview } = useReviews()
  const item = ITEMS.find((candidate) => candidate.id === id)
  if (!item) return <p className="reviews__error">Ez a játék nem található.</p>

  const mine = reviews.filter((review) => review.itemId === id)
  const { count, average, distribution } = summarize(mine)

  return (
    <>
      <Link to="/">← Vissza</Link>
      <section className="reviews__card">
        <h2 className="reviews__name">{item.name}</h2>
        <p className="reviews__meta">{item.blurb}</p>
        <div>
          <Stars value={average} /> <span className="reviews__meta">{average.toFixed(1)} · {count} vélemény</span>
        </div>
        <div className="reviews__bars">
          {distribution.map((n, i) => (
            <div key={i} className="reviews__row">
              <span>{5 - i}★</span>
              <div className="reviews__track">
                <div style={{ width: count ? `${(n / count) * 100}%` : 0 }} />
              </div>
              <span>{n}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="reviews__card">
        <ReviewForm itemId={id} reviews={reviews} onSubmit={addReview} />
      </section>
      <ul className="reviews__list">
        {mine.map((review) => (
          <li key={review.id} className="reviews__review">
            <Stars value={review.stars} />
            <strong>{review.author}</strong>
            {review.text && <p>{review.text}</p>}
          </li>
        ))}
      </ul>
    </>
  )
}

export default ItemPage
```

:::check Ellenőrzés
Írj véleményt "Ana"-ként egy játékra: megjelenik. Írj újra "Ana"-ként más csillagokkal: **felülírja** az elsőt, az átlag változik, és a gomb azt mondta: "Véleményem frissítése". "Ben"-ként a sajátodat adod hozzá. Frissíts: a név már a mezőben van.
:::

### Hasznos szavazatok

A vélemények akkor a leghasznosabbak, ha a legjobbak vannak elöl. Egy "Hasznos" gomb szavazni enged (véleményenként egyszer, amit a `voted` megjegyez, itt csak ebben a böngészőben), és a lista a szavazatok szerint rendezett. A lista saját komponens,
`src/components/ReviewList.jsx`:

```jsx file=src/components/ReviewList.jsx
import Stars from './Stars.jsx'

function ReviewList({ reviews, voted, onHelpful }) {
  if (reviews.length === 0) return <p className="reviews__status">Még nincs vélemény.</p>

  // A leghasznosabb elöl. (Rendezés előtt másolj: a sort megváltoztatja a tömböt, amin hívják.)
  const sorted = [...reviews].sort((a, b) => b.helpful - a.helpful)
  return (
    <ul className="reviews__list">
      {sorted.map((review) => (
        <li key={review.id} className="reviews__review">
          <Stars value={review.stars} />
          <strong>{review.author}</strong>
          {review.text && <p>{review.text}</p>}
          <button type="button" className="reviews__button reviews__button--ghost" disabled={voted.includes(review.id)} onClick={() => onHelpful(review.id)}>
            {voted.includes(review.id) ? `Hasznos ✓ (${review.helpful})` : `Hasznos (${review.helpful})`}
          </button>
        </li>
      ))}
    </ul>
  )
}

export default ReviewList
```

A játék oldalán: `<ReviewList reviews={mine} voted={voted} onHelpful={markHelpful} />`. A rendezés előbb másolja a tömböt, mert a `sort` megváltoztatja a tömböt, amin hívják, egy állapot-tömböt pedig sosem szabad helyben módosítani.

A teljes `ItemPage.jsx`:

```jsx file=src/pages/ItemPage.jsx mark=3,11,42
import { Link, useParams } from 'react-router-dom'
import ReviewForm from '../components/ReviewForm.jsx'
import ReviewList from '../components/ReviewList.jsx'
import Stars from '../components/Stars.jsx'
import { ITEMS } from '../items.js'
import { summarize } from '../stats.js'
import { useReviews } from '../useReviews.js'

function ItemPage() {
  const { id } = useParams()
  const { reviews, voted, addReview, markHelpful } = useReviews()
  const item = ITEMS.find((candidate) => candidate.id === id)
  if (!item) return <p className="reviews__error">Ez a játék nem található.</p>

  const mine = reviews.filter((review) => review.itemId === id)
  const { count, average, distribution } = summarize(mine)

  return (
    <>
      <Link to="/">← Vissza</Link>
      <section className="reviews__card">
        <h2 className="reviews__name">{item.name}</h2>
        <p className="reviews__meta">{item.blurb}</p>
        <div>
          <Stars value={average} /> <span className="reviews__meta">{average.toFixed(1)} · {count} vélemény</span>
        </div>
        <div className="reviews__bars">
          {distribution.map((n, i) => (
            <div key={i} className="reviews__row">
              <span>{5 - i}★</span>
              <div className="reviews__track">
                <div style={{ width: count ? `${(n / count) * 100}%` : 0 }} />
              </div>
              <span>{n}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="reviews__card">
        <ReviewForm itemId={id} reviews={reviews} onSubmit={addReview} />
      </section>
      <ReviewList reviews={mine} voted={voted} onHelpful={markHelpful} />
    </>
  )
}

export default ItemPage
```

:::check Ellenőrzés
A "Lantern Race"-nél Mira véleménye (4 hasznos) Benéé (1) fölött van. Kattints ötször a "Hasznos"-ra Ben véleményén: egyszer számít, és a gomb letiltva, pipával. Frissíts: a szavazatok megmaradnak.
:::

:::try Próbáld ki
**Moderálás és back end.** Mi változik, ha a vélemények egy szerveren élnek? A `useReviews` az egyetlen hely, ami tudja, hol vannak a vélemények: a három függvénye `fetch` hívásokká válna (`GET`, `POST`, `PATCH` a `/api/reviews`-on; a kamu szerver
már kínál ilyen gyűjteményt), egy belépés a valódi szerzőt adná a beírt név helyett, a "vélemény elrejtése" pedig egy moderátor `PATCH`-e lenne. Az oldalak egyáltalán nem változnának.
:::

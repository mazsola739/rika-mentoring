# Mit építünk?

Egy **rajongói wiki**: egy kitalált világ, az Ezüst-völgy szereplőinek katalógusa, mindegyikhez egy oldallal. Ez a klasszikus **lista és részletek**
szerkezet, ami szinte minden tartalmi oldal mögött áll: egy lista, amiben kereshetsz, szűrhetsz és lapozhatsz, és egy oldal egyetlen elemhez, mindennel, ami hozzá tartozik, és
kapcsolódó elemekre mutató linkekkel. Gyakorlod a paraméteres routingot, egy kérés több szűrőből építését, a szűrők címben tartását, és azt, hogyan kérj le **két** dolgot egy oldalon.

Az adat a kurzus kamu szerveréről jön (`src/fakeApi.js`): tizenkét szereplő öt fajból, a `/api/characters?species=Glimmerfox&page=1` címre válaszolva.

:::levels
- A szereplők listája képpel és névvel. | kb. 1,5 óra
- Egy oldal minden szereplőhöz, egy keresőmező, és szűrők fajra és állapotra, mind az API-ból. | kb. 2,5 óra
- Oldalszámok, azonos fajú szereplők és epizódlista a részletes oldalon, és a saját, szerkeszthető jegyzeteid. | kb. 2 óra
:::

**Jó, ha előtte ismered** (ajánlott, de nem kötelező): állapot és props, listák megjelenítése, adatbetöltés `useFetch`-csel, `useDebounce`, React Router és `localStorage`.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 23-fan-wiki/start https://github.com/mazsola739/rika-mentoring.git fan-wiki
cd fan-wiki
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `fan-wiki` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldal a "Fan Wiki" címet mutatja. A `src/App.css` kész (osztályok: `wiki`, `wiki__grid`, `wiki__card`, …). A feladatban benne van a kamu szerver (`src/fakeApi.js`)
és a `useFetch`, `useDebounce` és `useLocalStorage` hookok; a `react-router-dom` a `package.json` fájlban van.
:::

### A lista

Egy kérés, és egy rács. Egy szereplő így néz ki: `{ id, name, species, status, origin, image, episodes }`; a lista válasza `{ page, totalPages, total, results, species }`. Mindegyikhez egy kártya,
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

És az `App`-ban, minden kérés három állapotával (betöltés, hiba, kész). A `useFetch` egy kész **hook** (`use`-zal kezdődő nevű függvény): betölti a címet, és `data`, `loading`, `error` és `reload` értékeket ad. A kártyák `key`-e egyedi azonosító, amiből a React megkülönbözteti őket:

```jsx file=src/App.jsx mark=1-3,6,11-19
import './App.css'
import CharacterCard from './components/CharacterCard.jsx'
import { useFetch } from './useFetch.js'

function App() {
  const { data, loading, error, reload } = useFetch('/api/characters')

  return (
    <main className="wiki">
      <h1 className="wiki__title">Rajongói wiki: az Ezüst-völgy lakói</h1>
      {loading && !data && <p className="wiki__status">Betöltés…</p>}
      {error && (
        <p className="wiki__error">
          Hiba: {error} <button type="button" className="wiki__button" onClick={reload}>Újra</button>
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

:::check Ellenőrzés
Egy pillanat múlva hat színes négyzet jelenik meg olyan nevekkel, mint "Aria Mossglen", a fajjal és az állapottal. (A szerver oldalanként hatot ad; a lapozás a haladó szinten jön.)
Commitold a kezdő szintet.
:::

## Középső szint {level=2}

### Egy oldal minden szereplőhöz

Told a listát a `src/pages/List.jsx` fájlba (a `useFetch` és a rács, egy `<>…</>` fragmentet visszaadva), és az `App` egy **routerrel** válasszon oldalt: a `react-router-dom` minden címhez más komponenst mutat, a `HashRouter` pedig a `#` utáni részben tartja a címet. Az újdonság a `/character/:id` útvonal:
az `:id` **paraméter**, az a rész, ami minden szereplőnél más.

Az új `src/pages/List.jsx` (a `Detail.jsx` kicsit lejjebb jön, addig az oldal hibát jelez, mert az `App` már importálja):

```jsx file=src/pages/List.jsx
import CharacterCard from '../components/CharacterCard.jsx'
import { useFetch } from '../useFetch.js'

function List() {
  const { data, loading, error, reload } = useFetch('/api/characters')

  return (
    <>
      {loading && !data && <p className="wiki__status">Betöltés…</p>}
      {error && (
        <p className="wiki__error">
          Hiba: {error} <button type="button" className="wiki__button" onClick={reload}>Újra</button>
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
          <Link to="/" className="wiki__home">Rajongói wiki: az Ezüst-völgy lakói</Link>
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

A cím a főoldalra mutató link: a szokásos út vissza. A kártya a szereplő oldalára mutat (a `Link` a router linkje: újratöltés nélkül vált oldalt):

```jsx file=src/components/CharacterCard.jsx
import { Link } from 'react-router-dom'

// …az <li>-n belül:
<Link to={`/character/${character.id}`}>
  <img className="wiki__image" src={character.image} alt="" />
  <h2 className="wiki__name">{character.name}</h2>
  <p className="wiki__meta">
    {character.species} · {character.status}
  </p>
</Link>
```

Egy szereplő oldala, `src/pages/Detail.jsx`: a `useParams` megmondja, melyik, a `/api/characters/:id` pedig visszaadja a `origin` és `episodes` mezőkkel:

```jsx file=src/pages/Detail.jsx
import { Link, useParams } from 'react-router-dom'
import { useFetch } from '../useFetch.js'

function Detail() {
  const { id } = useParams()
  const { data: character, loading, error } = useFetch(`/api/characters/${id}`)

  return (
    <>
      <Link to="/">← Vissza a listához</Link>
      {loading && <p className="wiki__status">Betöltés…</p>}
      {error && <p className="wiki__error">Ez a szereplő nem található.</p>}
      {character && (
        <article className="wiki__detail">
          <img className="wiki__image" src={character.image} alt="" />
          <div className="wiki__section">
            <h2 className="wiki__title">{character.name}</h2>
            <dl className="wiki__facts">
              <dt>Faj</dt>
              <dd>{character.species}</dd>
              <dt>Állapot</dt>
              <dd>{character.status}</dd>
              <dt>Származás</dt>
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

:::check Ellenőrzés
Kattints egy kártyára: egy oldal nagy képpel és tényekkel. A Vissza gomb és a "Vissza a listához" link is visszavisz. Nyisd meg kézzel a `#/character/99` címet: a "nem található" üzenet.
:::

### Keresés és szűrők

A lista három vezérlőt kap: szöveges keresést, egy faj választót és egy állapot választót. Három kis érték változtatja a kérést, így a kérést belőlük **építjük**. Az értékek **állapotban** vannak (`useState`: adat, amire a komponens emlékszik, és a változás újrarajzolja). A kész `useDebounce` hook csak akkor adja tovább a szöveget, amikor a gépelés megállt, így nem megy betűnként kérés. A `URLSearchParams` egy objektumból helyes
query stringet csinál (`q=aria&species=&status=&page=1`), a speciális karakterek escape-elésével együtt:

```jsx file=src/pages/List.jsx
import { useState } from 'react'
import { useDebounce } from '../useDebounce.js'

// …a List-ben:
const [text, setText] = useState('')
const [species, setSpecies] = useState('')
const [status, setStatus] = useState('')
const q = useDebounce(text.trim(), 400)
const { data, loading, error, reload } = useFetch(`/api/characters?${new URLSearchParams({ q, species, status })}`)
```

Az üres szűrő üresen megy (`species=`), és a szerver ezt "nincs szűrő"-nek olvassa. A fajok listáját nem kézzel kell beírni: a szerver **minden válasszal elküldi a fajok listáját** (`data.species`), így a
választó ebből épül, és egy új faj, amit a szerver felvesz, magától megjelenik. A rács fölött:

```jsx file=src/pages/List.jsx
<div className="wiki__filters">
  <input className="wiki__input" type="search" value={text} placeholder="Keresés névre" aria-label="Keresés névre" onChange={(event) => setText(event.target.value)} />
  <select className="wiki__input" value={species} aria-label="Faj" onChange={(event) => setSpecies(event.target.value)}>
    <option value="">Faj: Mind</option>
    {(data?.species ?? []).map((name) => (
      <option key={name} value={name}>{name}</option>
    ))}
  </select>
  <select className="wiki__input" value={status} aria-label="Állapot" onChange={(event) => setStatus(event.target.value)}>
    <option value="">Állapot: Mind</option>
    {['Alive', 'Deceased', 'Unknown'].map((name) => (
      <option key={name} value={name}>{name}</option>
    ))}
  </select>
</div>
```

A `data?.species ?? []` jelentése: "a fajok, vagy egy üres lista, amíg még semmi sem érkezett". Mutass egy sort az üres válaszra is: `{data && data.results.length === 0 && <p className="wiki__status">Nincs ilyen szereplő.</p>}`.

A teljes `List.jsx`:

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
        <input className="wiki__input" type="search" value={text} placeholder="Keresés névre" aria-label="Keresés névre" onChange={(event) => setText(event.target.value)} />
        <select className="wiki__input" value={species} aria-label="Faj" onChange={(event) => setSpecies(event.target.value)}>
          <option value="">Faj: Mind</option>
          {(data?.species ?? []).map((name) => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
        <select className="wiki__input" value={status} aria-label="Állapot" onChange={(event) => setStatus(event.target.value)}>
          <option value="">Állapot: Mind</option>
          {['Alive', 'Deceased', 'Unknown'].map((name) => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
      </div>
      {loading && !data && <p className="wiki__status">Betöltés…</p>}
      {error && (
        <p className="wiki__error">
          Hiba: {error} <button type="button" className="wiki__button" onClick={reload}>Újra</button>
        </p>
      )}
      {data && data.results.length === 0 && <p className="wiki__status">Nincs ilyen szereplő.</p>}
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

:::check Ellenőrzés
Írd be: `a`: a lista egy rövid szünet után szűkül. Válaszd a "Cloudsinger" fajt: csak az ilyen szereplők. Kombináld az "Alive" állapottal. Egy találat nélküli kombináció az üres sort mutatja. Commitold a középső szintet.
:::

## Haladó szint {level=3}

### Szűrők és oldalak a címben

A szűrők most `useState`-ben élnek, és egy frissítés elveszíti őket; és ha megnyitsz egy szereplőt és megnyomod a Vissza gombot, a lista újra üres. Told őket a **címbe** a router `useSearchParams` hookjával, ami a `?` utáni részt olvassa és írja, így a lista egy link, amit bárki megoszthat.
Egy függvény módosít egy szűrőt és újra az első oldalról indít, mert egy másik keresés 3. oldalának nincs értelme. (A részlet a `useEffect`-et is használja, a `react`-ből importálva: rajzolás után futtat kódot, itt akkor, ha a `typed` változik.)

```jsx file=src/pages/List.jsx mark=1,3-9,11-17,19-25
import { useSearchParams } from 'react-router-dom'

// …a három szűrőállapot helyett (a `text` marad a mezőnek):
const [params, setParams] = useSearchParams()
const q = params.get('q') ?? ''
const species = params.get('species') ?? ''
const status = params.get('status') ?? ''
const page = Number(params.get('page')) || 1
const [text, setText] = useState(q)
const typed = useDebounce(text.trim(), 400)

// Minden szűrő a címben él. Egy módosítása újra az 1. oldalról indít.
const setFilter = (name, value) =>
  setParams((old) => {
    const next = new URLSearchParams(old)
    if (value) next.set(name, value)
    else next.delete(name)
    next.delete('page')
    return next
  })

// …a keresőszöveg a címbe kerül, ha a gépelés megáll:
useEffect(() => {
  if (typed !== q) setFilter('q', typed)
}, [typed])
```

A kérés most a `new URLSearchParams({ q, species, status, page })`-et használja, a választók pedig a `setFilter('species', event.target.value)`-t és a `setFilter('status', event.target.value)`-t hívják. A `setParams`-nak adott
függvény megkapja az **aktuális** paramétereket, és az újakat adja vissza, így az egyik módosítása nem felejti el a többit. A lapozó ugyanígy működik:

```jsx file=src/pages/List.jsx mark=1-5,8-13
const goTo = (next) =>
  setParams((old) => {
    const params = new URLSearchParams(old)
    params.set('page', next)
    return params
  })

// …a rács alatt:
<div className="wiki__pager">
  <button type="button" className="wiki__button wiki__button--ghost" disabled={page <= 1} onClick={() => goTo(page - 1)}>Előző</button>
  <span>{data.page}. oldal / {data.totalPages}</span>
  <button type="button" className="wiki__button wiki__button--ghost" disabled={page >= data.totalPages} onClick={() => goTo(page + 1)}>Következő</button>
</div>
```

A teljes `List.jsx` a címmel és a lapozóval:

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

  // Minden szűrő a címben él. Egy módosítása újra az 1. oldalról indít.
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
        <input className="wiki__input" type="search" value={text} placeholder="Keresés névre" aria-label="Keresés névre" onChange={(event) => setText(event.target.value)} />
        <select className="wiki__input" value={species} aria-label="Faj" onChange={(event) => setFilter('species', event.target.value)}>
          <option value="">Faj: Mind</option>
          {(data?.species ?? []).map((name) => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
        <select className="wiki__input" value={status} aria-label="Állapot" onChange={(event) => setFilter('status', event.target.value)}>
          <option value="">Állapot: Mind</option>
          {['Alive', 'Deceased', 'Unknown'].map((name) => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
      </div>
      {loading && !data && <p className="wiki__status">Betöltés…</p>}
      {error && (
        <p className="wiki__error">
          Hiba: {error} <button type="button" className="wiki__button" onClick={reload}>Újra</button>
        </p>
      )}
      {data && data.results.length === 0 && <p className="wiki__status">Nincs ilyen szereplő.</p>}
      {data && (
        <ul className="wiki__grid">
          {data.results.map((character) => (
            <CharacterCard key={character.id} character={character} />
          ))}
        </ul>
      )}
      {data && (
        <div className="wiki__pager">
          <button type="button" className="wiki__button wiki__button--ghost" disabled={page <= 1} onClick={() => goTo(page - 1)}>Előző</button>
          <span>{data.page}. oldal / {data.totalPages}</span>
          <button type="button" className="wiki__button wiki__button--ghost" disabled={page >= data.totalPages} onClick={() => goTo(page + 1)}>Következő</button>
        </div>
      )}
    </>
  )
}

export default List
```

:::check Ellenőrzés
Tizenkét szereplő két oldalt jelent. Menj a 2. oldalra, nyiss meg egy szereplőt, nyomd a Vissza gombot: a 2. oldalon vagy. Válassz fajt: a címben `?species=…` látszik, és az oldalszámláló újra 1-ről indul. Másold a címet egy új fülre: ugyanaz a nézet.
:::

### Kapcsolódó szereplők és epizódok

A wiki egy **háló**: egy szereplő oldala továbbmutat. Az **azonos fajú** szereplők kapcsolódnak, és egy második `useFetch`-csel kérjük le őket, ami az elsőtől függ: amíg a szereplő nem érkezett meg, az URL `null` (nincs kérés), aztán a faj címe lesz.
A szereplő saját `episodes` listája már az adatban van (egy szám néha kétszer szerepel benne, ezért a `new Set` kiszűri az ismétlést, mert a `key`-nek egyedinek kell lennie). Add a `Detail`-hez:

```jsx file=src/pages/Detail.jsx
const species = character?.species
const { data: sameSpecies } = useFetch(species ? `/api/characters?species=${encodeURIComponent(species)}` : null)
const related = (sameSpecies?.results ?? []).filter((other) => other.id !== id)

// …a tények oszlopában, a <dl> után:
<h3 className="wiki__meta">Epizódok</h3>
<ul className="wiki__episodes">
  {[...new Set(character.episodes)].map((n) => (
    <li key={n}>{n}. epizód</li>
  ))}
</ul>

// …az <article> után:
{related.length > 0 && (
  <section className="wiki__section">
    <h3 className="wiki__meta">További {character.species} szereplők</h3>
    <ul className="wiki__grid">
      {related.map((other) => (
        <CharacterCard key={other.id} character={other} />
      ))}
    </ul>
  </section>
)}
```

(Importáld a `CharacterCard`-ot, és csomagold az article-t és a section-t egy fragmentbe.) A `filter` kiveszi magát a szereplőt a saját "kapcsolódó" listájából. A `useParams` `id`-ja szöveg, és az `other.id` is az, így az összehasonlítás működik.

A teljes `Detail.jsx`:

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
      <Link to="/">← Vissza a listához</Link>
      {loading && <p className="wiki__status">Betöltés…</p>}
      {error && <p className="wiki__error">Ez a szereplő nem található.</p>}
      {character && (
        <>
          <article className="wiki__detail">
            <img className="wiki__image" src={character.image} alt="" />
            <div className="wiki__section">
              <h2 className="wiki__title">{character.name}</h2>
              <dl className="wiki__facts">
                <dt>Faj</dt>
                <dd>{character.species}</dd>
                <dt>Állapot</dt>
                <dd>{character.status}</dd>
                <dt>Származás</dt>
                <dd>{character.origin}</dd>
              </dl>
              <h3 className="wiki__meta">Epizódok</h3>
              <ul className="wiki__episodes">
                {[...new Set(character.episodes)].map((n) => (
                  <li key={n}>{n}. epizód</li>
                ))}
              </ul>
            </div>
          </article>
          {related.length > 0 && (
            <section className="wiki__section">
              <h3 className="wiki__meta">További {character.species} szereplők</h3>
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

:::check Ellenőrzés
Nyisd meg az "Aria Mossglen"-t: a tényei, három epizód-gomb, és alatta a többi Glimmerfox kártyaként. Kattints egyre: arra a szereplőre kerülsz, és a kapcsolódó lista változik.
:::

### A saját jegyzeteid

Egy rajongói wiki abból él, amit a rajongók hozzáadnak. A közös szerverre nem írhatunk, de **saját jegyzeteket** tarthatsz minden szereplőhöz a böngészőben, egy id szerint kulcsolt objektumban (`{ '1': '…', '3': '…' }`): egy szerkeszthető bejegyzés. A kész `useLocalStorage` hook úgy működik, mint a `useState`, de az értéket a böngészőben is megőrzi.

```jsx file=src/pages/Detail.jsx mark=1-2,5-13
import { useLocalStorage } from '../useLocalStorage.js'

const [notes, setNotes] = useLocalStorage('wiki-notes', {})

// …a tények oszlopában, a végén:
<label className="wiki__field">
  Saját jegyzeted
  <textarea
    className="wiki__input"
    rows={3}
    value={notes[id] ?? ''}
    placeholder="Írj ide bármit erről a szereplőről…"
    onChange={(event) => setNotes({ ...notes, [id]: event.target.value })}
  />
</label>
```

A `{ ...notes, [id]: value }` lemásolja az összes jegyzetet, és lecseréli ennek a szereplőnek az övét (a szögletes zárójeles `[id]` **számított kulcs**: az `id` értéke lesz a tulajdonság neve).

:::check Ellenőrzés
Írj egy jegyzetet egy szereplőre, menj egy másikra és vissza, frissíts: megmarad. A többi szereplőnek saját, üres jegyzete van.
:::

:::try Próbáld ki
Csinálj az állapotból színes pontot (osztály a `character.status`-ból). Vagy adj egy "véletlen szereplő" gombot: válassz egy véletlen id-t `1` és `12` között, és navigálj a `useNavigate`-tel. Az **mindenki** számára szerkeszthető bejegyzésekhez közös
back end kell; a kamu szerver saját gyűjteményei (`/api/posts`-szerűek) az első lépés.
:::

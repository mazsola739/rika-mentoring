# Mit építünk?

Egy ablak az égboltra: a **nap csillagászati képe** címmel és magyarázattal, egy naptár, amivel bármelyik korábbi napra
ellátogathatsz, kedvencek, és az előző napok galériája. A kép egy szerverről jön, így gyakorolod a betöltés és
hiba állapot kezelését egy `useFetch` hookkal, és három újdonságot tanulsz: a **dátumok** kezelését, azt, hogyan mutass mást attól
függően, mit küld a szerver (egyik nap képet, másik nap videót), és a **gyorsítótárat**, hogy ugyanazt a napot sose kérjük kétszer.

A szerver a kurzus kamu szervere (`src/fakeApi.js`): a múlt minden napjához van egy kódból rajzolt képe, így nincs képfájl és
nincs API-kulcs.

:::levels
- A mai kép címmel és magyarázattal. | kb. 1,5 óra
- Dátumválasztó az archívumhoz, videós napok és kedvencek. | kb. 2 óra
- Gyorsítótár, előző / következő / véletlen nap, és az előző napok galériája nagy nézettel. | kb. 2 óra
:::

**Jó, ha ismered (ajánlott, nem kötelező):** adatok betöltése `fetch`-csel, betöltés és hiba állapot, saját hookok. Mindegyiket elmagyarázzuk, amikor először előkerül.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 15-space-explorer/start https://github.com/mazsola739/rika-mentoring.git space-explorer
cd space-explorer
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `space-explorer` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldal a "Space Explorer" címet mutatja. A `src/App.css` kész (osztályok: `space`, `space__card`, …). A `src/useFetch.js` egy kész
[[saját hook|custom hook]], amely adatot tölt be, a `src/fakeApi.js` a kamu szerver, a `src/useLocalStorage.js` pedig egy hook, amely egy értéket a böngészőben tart meg.
:::

### Hányadika van ma?

A szerver a dátumot szövegként várja, `2025-03-01` alakban (év, hónap, nap). Ezt az alakot használja az `<input type="date">` is.
A JavaScriptnek van `Date` objektuma, és a `toISOString()` olyan szöveget ad, mint `2025-03-01T09:30:00.000Z`: az első tíz karakter
pont a nap. Hozd létre a `src/dates.js` fájlt, a dátumos dolgok kis tárát:

```jsx file=src/dates.js
// A dátumok szövegként utaznak, 2025-03-01 alakban (ezt használja az <input type="date"> és a szerver is).
export const todayISO = () => new Date().toISOString().slice(0, 10)
```

:::concept Időzónák
A `toISOString()` mindig UTC-ben beszél, a nulladik hosszúsági kör idejében. Egy másik országban késő este a "ma" UTC szerint már
"holnap" lehet. Egy napi kép appnál pár óra eltérés nem számít, és minden egyszerű marad. Valódi határidős appokban a dátumokkal
sokkal óvatosabban kell bánni.
:::

### Elkérjük a képet

A hook egy `use`-zal kezdődő függvény, amely valamilyen képességet ad a komponensnek. A `useFetch(url)` adatot kér a címtől, és visszaadja a `data`, `loading` (még vár), `error` és `reload` (kérd újra) értékeket; ha a cím változik, újra kérdez. A cím: `/api/apod?date=…`. Cseréld le a `src/App.jsx` tartalmát:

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

      {loading && !data && <p className="space__status">A kép betöltése…</p>}
      {error && (
        <p className="space__error">
          Nem sikerült betölteni: {error}{' '}
          <button type="button" className="space__chip" onClick={reload}>
            Újra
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

Három feltétel, az oldal három szakasza. A `loading && !data` csak akkor mutatja a "betöltés" sort, ha még nincs mit mutatni. A
kép `alt` szövege a címe: a képernyőolvasó ezt olvassa fel, és a böngésző is ezt írja ki, ha a kép nem tölt be.

:::check Ellenőrzés
Egy pillanat múlva megjelenik a mai kép címmel, dátummal és magyarázattal. Ha nem látsz képet, és a magyarázat "Time-lapse"-t
mond, ma videós nap van: ilyenkor a szerver nem küld képet. A következő lépések ezt kezelik.
:::

## Középső szint {level=2}

### Napot választunk

A dátum [[állapot|state]] lesz (`useState`: megjegyzett érték, amelynek változása újrarajzolja a képernyőt), és egy dátummező változtatja. A `max` attribútum megakadályozza, hogy a böngésző jövőbeli napot kínáljon (a
szerver hibával válaszolna rájuk, ezért a kódban is védekezünk):

```jsx file=src/App.jsx
import { useState } from 'react'

// …az App-ban, a `const date = todayISO()` helyett:
const today = todayISO()
const [date, setDate] = useState(today)

const goTo = (value) => value && value <= today && setDate(value)

// …a JSX-ben, a cím alatt:
<div className="space__bar">
  <label className="space__field">
    Nap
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

Az ilyen alakú dátumokat szövegként is össze lehet hasonlítani: `'2025-03-01' < '2025-03-02'` igaz, mert a legfontosabb rész (az év)
van elöl. A `value &&` figyelmen kívül hagyja az üres mezőt (a felhasználó kitörölte).

Amikor a `date` változik, a `useFetch`-nek átadott URL is változik, és a hook újra kérdez: nincs több teendő. Ez a hook haszna.

:::check Ellenőrzés
Válassz másik napot: egy pillanatra "A kép betöltése…", aztán másik kép és cím. Ugyanazt a napot kétszer megnézve ugyanazt a képet
kapod, a szerver kiszámítható.
:::

### Képek és videók

Bizonyos napokon a szerver `media_type: 'video'`-t küld, és az `url`-ben nincs kép. Egy `null`-t az `<img src>`-be téve törött kép
látszana. A nap kétféle lehet, ezért a képnek saját komponens kell, ami választ. Hozd létre a `src/components/Picture.jsx` fájlt:

```jsx file=src/components/Picture.jsx
function Picture({ item }) {
  if (item.media_type === 'image') return <img className="space__image" src={item.url} alt={item.title} />
  return <div className="space__video">Ez a nap videó: az égbolt időzített felvétele. A leírását lent olvashatod.</div>
}

export default Picture
```

Igazi szolgáltatásnál a videós ág egy `<video src>` vagy egy `<iframe>` lenne a videó címével; a kamu szervernek nincs videófájlja,
ezért egy megjegyzést mutatunk. Az `App`-ban használd az `<img>` helyett:

```jsx file=src/App.jsx mark=1,4
import Picture from './components/Picture.jsx'

// …a cikken belül, az <img> sor helyett:
<Picture item={data} />
```

:::check Ellenőrzés
Kattints végig néhány napon, amíg a cím "Time-lapse"-t nem mond: a szaggatott keretes megjegyzés jelenik meg kép helyett, a
magyarázat pedig megvan.
:::

:::mistake Gyakori hiba
Az `<img src={data.url}>` kirakása a médiatípus megkérdezése nélkül. A hiba csak bizonyos napokon jön elő, és ha csak a mai képen
tesztelsz, nem találod meg. Ha az adat többféle lehet, mindegyik fajtát próbáld ki.
:::

### Kedvencek

Egy tetsző napot könnyű legyen megtalálni. A kedvenc egy kis objektum, `{ date, title }`, a lista pedig a `localStorage`-ban él a
`useLocalStorage` révén (a `localStorage` a böngésző kis tárolója, frissítés után is megmarad; a hook úgy működik, mint a `useState`, de az értéket a megadott néven el is menti). Egy gomb kapcsolgatja az aktuális napot: ha már kedvenc, kivesszük, különben hozzáadjuk.

```jsx file=src/App.jsx mark=1,4-8,11-12,16-25
import { useLocalStorage } from './useLocalStorage.js'

// …az App-ban:
const [favorites, setFavorites] = useLocalStorage('space-favorites', [])
const isFavorite = favorites.some((item) => item.date === date)
const toggleFavorite = () =>
  setFavorites(isFavorite ? favorites.filter((item) => item.date !== date) : [...favorites, { date, title: data.title }])

// …a cikken belül, a magyarázat után:
<button type="button" className="space__button space__button--ghost" onClick={toggleFavorite}>
  {isFavorite ? 'Kedvenc ★' : 'Kedvenc'}
</button>

// …és a cikk alatt egy lista:
<section className="space__card">
  <h2 className="space__name">Kedvenceid</h2>
  <div className="space__chips">
    {favorites.length === 0 && <span className="space__status">Még nincs kedvenc nap.</span>}
    {favorites.map((item) => (
      <button key={item.date} type="button" className="space__chip" onClick={() => setDate(item.date)}>
        {item.date} · {item.title}
      </button>
    ))}
  </div>
</section>
```

A címet a dátummal együtt mentjük, így a lista úgy mutathatja, hogy nem kérdezi meg a szervert minden kedvencről. A gombok `key`-e egyedi érték, amelyről a React megkülönbözteti a lista elemeit.

:::check Ellenőrzés
Jelölj meg két napot kedvencnek: két gomb jelenik meg a listában. Kattints az egyikre: az oldal arra a napra ugrik. Kattints a
"Kedvenc ★" gombra egy napnál: kikerül a listából. Frissíts: a lista megvan. Commitold a középső szintet.
:::

## Haladó szint {level=3}

### Jegyezzük meg, mit töltöttünk be

Ha visszalépsz egy perce látott napra, újra a szervert kérdezzük, és újra megjelenik a betöltés. A **gyorsítótár** (cache) egy hely,
ami megjegyzi a válaszokat: ha a nap ismert, azonnal válaszol. Hozd létre a `src/apod.js` fájlt, ami ebben az appban a `useFetch`
helyét veszi át:

```jsx file=src/apod.js
import { useEffect, useState } from 'react'
import { fakeFetch } from './fakeApi.js'

const cache = new Map() // dátum -> válasz, amíg az oldal nyitva van

// Egy nap képe. Az egyszer betöltött napot sosem kérjük újra.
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

A [[useEffect]] a rajzolás után futtat kódot, és újra, ha a listájában lévő érték változik; a visszaadott függvény (a takarítás) ez előtt fut le, így a későn érkező választ figyelmen kívül hagyjuk. A `Map` olyan, mint egy objektum, de bármi lehet a kulcsa, és van `has`, `get`, `set` művelete. A komponenseken **kívül**, a fájl
tetején él: megmarad, amikor a komponensek jönnek-mennek, így az egész app közösen használja. A `getApod` sima függvény (bárhol
használható, az alábbi galériában is), a `useApod` pedig a hook körülötte, ugyanazzal a `data`, `loading`, `error` és `reload`
értékkel, mint a `useFetch`. Az `App`-ban egy importot és egy sort cserélünk:

```jsx file=src/App.jsx mark=1,4
import { useApod } from './apod.js'

// …az App-ban, a useFetch sor helyett:
const { data, loading, error, reload } = useApod(date)
```

A gyorsítótár az oldal frissítésekor elvész. Ez a képeknél nem baj: a szerver válasza egy múltbeli napra sosem változik.

:::check Ellenőrzés
Látogass meg három napot, aztán menj vissza az elsőre: a kép azonnal ott van, "Betöltés…" nélkül. Frissíts: újra betöltés.
:::

### Előző, következő, véletlen

Az archívumban böngészni egy-egy napnyi lépést jelent. Adj két segédfüggvényt a `src/dates.js`-hez:

```jsx file=src/dates.js mark=1-6,8
// Az `iso` utáni (vagy, negatívnál, előtti) `days`. nap dátuma.
export function shiftDate(iso, days) {
  const day = new Date(`${iso}T00:00:00Z`)
  day.setUTCDate(day.getUTCDate() + days)
  return day.toISOString().slice(0, 10)
}

export const randomDate = () => shiftDate(todayISO(), -Math.floor(Math.random() * 365))
```

A `setUTCDate` a hónapon kívüli értéket is elfogad (32. nap, 0. nap), és helyesen átfordul a következő vagy előző hónapra, így senkinek
nem kell a hónapok hosszát számolnia. Három gomb használja őket a dátummező mellett (a "következő" ma le van tiltva):

```jsx file=src/App.jsx
import { randomDate, shiftDate, todayISO } from './dates.js'

// …a "space__bar" divben, a dátumcímke után:
<button type="button" className="space__button space__button--ghost" aria-label="Előző nap" onClick={() => goTo(shiftDate(date, -1))}>
  ←
</button>
<button type="button" className="space__button space__button--ghost" disabled={date >= today} aria-label="Következő nap" onClick={() => goTo(shiftDate(date, 1))}>
  →
</button>
<button type="button" className="space__button space__button--ghost" onClick={() => setDate(randomDate())}>
  Véletlen nap
</button>
```

:::check Ellenőrzés
A ← és → egy napot lép, hónaphatáron át is (lépj vissza egy hónap elsejéről). Ma a → le van tiltva. A "Véletlen nap" az elmúlt
év valamelyik napjára ugrik.
:::

### Az előző napok galériája

A fő kép alatt a kiválasztott nap előtti hat nap rácsa, mindegyik egy kis bélyegkép. Egy kattintás nagyobb nézetet nyit egy
`<dialog>`-ban: ez egy beépített HTML-elem, egy ablak az oldal fölött, halványított háttérrel, ami az ++Esc++-re bezárul. Egy
**ref** kell (a `useRef` adja: egy doboz, amelynek a `.current` értékébe a React azt az elemet teszi, amelyen a `ref={…}` van) a `showModal()` metódusához, mert a megnyitás egy művelet, nem olyasmi, amit a JSX-ben leírsz. Hozd létre a
`src/components/Gallery.jsx` fájlt:

```jsx file=src/components/Gallery.jsx mark=7-8,10-19,21-23,28-38
import { useEffect, useRef, useState } from 'react'
import { getApod } from '../apod.js'
import { shiftDate } from '../dates.js'
import Picture from './Picture.jsx'

// A `date` előtti hat nap; egy kattintás nagy nézetben nyitja meg valamelyiket.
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
      <h2 className="space__name">Az előző hat nap</h2>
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
              <button className="space__button">Bezár</button>
            </form>
          </>
        )}
      </dialog>
    </section>
  )
}

export default Gallery
```

A `days.map(getApod)` hat kérést indít egyszerre, a `Promise.all` pedig megvárja, amíg **mind** kész, és ugyanabban a sorrendben adja
a válaszokat. A gyorsítótár miatt a már látott napok semmibe sem kerülnek. A `<form method="dialog">` a gombja kattintására kód nélkül
bezárja a dialógust, a dialógus `onClose` eseménye (az ++Esc++-re is elsül) pedig törli a `selected`-et. Az `App` `<main>`
elemének végére, a kedvencek után tedd be a galériát:

```jsx file=src/App.jsx mark=1,4
import Gallery from './components/Gallery.jsx'

// …a JSX-ben, a <main> utolsó gyerekeként:
<Gallery date={date} />
```

:::check Ellenőrzés
A kedvencek alatt hat bélyegkép jelenik meg; válts másik napra, és változnak. Kattints egyre: nagy kép nyílik a magyarázatával, az
++Esc++ vagy a "Bezár" gomb bezárja. Egy videós nap bélyegképe a szaggatott keretes megjegyzés.
:::

:::try Próbáld ki
A dialógus címére kattintva ugorjon az adott napra (`setDate(selected.date)` és bezárás). Vagy tölts be tíz napot egy "Több"
gombbal, ami egy számot növel az állapotban. Egy igazi szolgáltatás egy kéréssel egy egész dátumtartományt is ad: akkor egyetlen
`useFetch` hívás váltaná a hatot.
:::

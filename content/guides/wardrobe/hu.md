# Mit építünk?

Egy ruhatár a képernyőn: minden ruhadarabot felveszel fotóval, kategóriával, színnel, évszakkal és alkalommal, egyszerre több szempont szerint szűröd őket, **szettekké** állítod össze őket, és megkérdezed az appot: „mit
vegyek fel ma?” A válasz az **időjárástól** függ, amit az app egy (kitalált) időjárás-szolgáltatástól kér. Az új tudnivalók: a **fotófeltöltés** kezelése, a **több szempont egyszerre** szerinti szűrés, két lista adatainak összekapcsolása, és
kombináció előállítása szabályokból.

:::levels
- Ruhák felvétele fotóval és kategóriával, megjelenítés rácsban. | kb. 1,5 óra
- Szín, évszak és alkalom, együtt működő szűrők, és mentett szettek. | kb. 2 óra
- „Mit vegyek fel ma?” ötlet az időjárásból, és viselésszámláló minden darabhoz. | kb. 2 óra
:::

**Jó, ha ismered (ajánlott, de nem kötelező):** komponensek, állapot, űrlapok, `useEffect`, adatlekérés, `localStorage`, fájlmező. Mindegyiket röviden elmagyarázzuk, ahol előkerül.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 34-wardrobe/start https://github.com/mazsola739/rika-mentoring.git wardrobe
cd wardrobe
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `wardrobe` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldal a „Digital Wardrobe” címet mutatja. A `src/App.css` kész (osztályok: `wardrobe`, `wardrobe__grid`, `wardrobe__piece`, …). A feladatban kész kis fájlok is vannak: a `src/options.js` (a kategóriák, a színek az árnyalatukkal, az évszakok és az alkalmak
listái), a `src/photo.js` (a `readPhoto`, ami lekicsinyíti a kiválasztott képet, hogy elférjen a böngésző tárhelyén), a `src/sample.js` (néhány fotó nélküli darab), a `src/fakeApi.js` (a kurzus kitalált szervere, a haladó szinten használjuk) és a
`src/useLocalStorage.js`. A minta szövegei angolok, nyugodtan fordítsd le őket.
:::

### Egy kép minden darabhoz

Egy darabnak van fotója, vagy nincs. Ha nincs, az app a darab színében rajzol egy négyzetet a kategória első betűjével. A `Picture` egy kis komponens mindkét esetre, amit a rács és a szettek is használnak.
Hozd létre a `src/components/Piece.jsx` fájlt:

```jsx file=src/components/Piece.jsx
import { COLORS } from '../options.js'

// Egy darab képe: a fotója, vagy egy színes négyzet a kategóriája első betűjével.
export const Picture = ({ item }) =>
  item.photo ? (
    <img className="wardrobe__picture" src={item.photo} alt={item.name} />
  ) : (
    <svg className="wardrobe__picture" viewBox="0 0 100 100" role="img" aria-label={item.name}>
      <rect width="100" height="100" fill={COLORS[item.color]} />
      <text x="50" y="52" fill="#fff" fillOpacity="0.85" fontSize="44" fontWeight="700" textAnchor="middle" dominantBaseline="middle">
        {item.category.charAt(0).toUpperCase()}
      </text>
    </svg>
  )
```

Egy fájlnak **több nevesített exportja** is lehet (`export const Picture`), az importáló pedig kapcsos zárójelben veszi át: `import { Picture } from './Piece.jsx'`. A `COLORS[item.color]` a szín neve szerint keresi ki az
árnyalatot (a `'blue'` `'#013e8e'` lesz). Az `({ item }) => …` nyílfüggvényként írt komponens, az `item` pedig egy [[prop|props]], vagyis a szülőtől kapott érték.

### Az űrlap

Egy darab egy [[objektum|object]], ezért az űrlap **egy objektumot** tart az állapotában mezőnkénti állapot helyett, egy kis `set(field)` segéd pedig elkészíti az egyes mezők kezelőjét. Ez sok mezőre is skálázódik,
mezőnként új `useState` nélkül. Egyelőre: egy név, egy kategória és egy fotó. Hozd létre a `src/components/ItemForm.jsx` fájlt:

```jsx file=src/components/ItemForm.jsx
import { useState } from 'react'
import { CATEGORIES } from '../options.js'
import { readPhoto } from '../photo.js'

const ItemForm = ({ onAdd }) => {
  const [item, setItem] = useState({ name: '', category: 'top', color: 'black', photo: null })
  const set = (field) => (value) => setItem({ ...item, [field]: value })

  const submit = (event) => {
    event.preventDefault()
    if (item.name.trim() === '') return
    onAdd({ ...item, name: item.name.trim() })
    setItem({ ...item, name: '', photo: null })
    event.target.reset()
  }

  return (
    <form className="wardrobe__form" onSubmit={submit}>
      <input className="wardrobe__input" value={item.name} onChange={(event) => set('name')(event.target.value)} placeholder="A ruhadarab neve" aria-label="A ruhadarab neve" />
      <select className="wardrobe__select" value={item.category} onChange={(event) => set('category')(event.target.value)} aria-label="Kategória">
        {CATEGORIES.map((name) => (
          <option key={name} value={name}>
            {name}
          </option>
        ))}
      </select>
      <input
        className="wardrobe__file"
        type="file"
        accept="image/*"
        aria-label="Fotó"
        onChange={async (event) => set('photo')(event.target.files[0] ? await readPhoto(event.target.files[0]) : null)}
      />
      <button type="submit" className="wardrobe__button">
        Hozzáad
      </button>
    </form>
  )
}

export default ItemForm
```

A `set('name')` egy függvény, ami függvényt ad: hívd meg egy mezőnévvel, és kapsz egy kezelőt, ami csak azt a mezőt állítja. A szögletes zárójeles `[field]` **számolt kulcs**, vagyis a `field` értéke lesz a tulajdonság neve. Az állapot a `useState`-ből jön (egy érték, amit a React megjegyez; ha beállítod, újrarajzol), és minden mező onnan veszi az értékét (vezérelt mező). Az `await readPhoto(…)` megvárja, amíg a kép beolvasódik. Hozzáadás után az űrlap
megtartja a kiválasztott kategóriát és színt (jól jön, ha egymás után három felsőt veszel fel), és csak a nevet meg a fotót törli. A `src/useLocalStorage.js`-ben kész `useLocalStorage` úgy működik, mint a `useState`, de a böngésző `localStorage`-ában is megőrzi az értéket. Most az `App`, ami a darabokat a böngészőben menti:

```jsx file=src/App.jsx
import './App.css'
import ItemForm from './components/ItemForm.jsx'
import { Picture } from './components/Piece.jsx'
import { useLocalStorage } from './useLocalStorage.js'

const App = () => {
  const [items, setItems] = useLocalStorage('wardrobe-items', [])

  return (
    <main className="wardrobe">
      <h1 className="wardrobe__title">Digitális ruhatár</h1>
      <ItemForm onAdd={(item) => setItems([...items, { id: crypto.randomUUID(), ...item }])} />

      {items.length === 0 ? (
        <p className="wardrobe__empty">Még üres a ruhatár. Adj hozzá egy darabot!</p>
      ) : (
        <ul className="wardrobe__grid">
          {items.map((item) => (
            <li key={item.id} className="wardrobe__piece">
              <Picture item={item} />
              <span className="wardrobe__label">
                {item.name}
                <button type="button" className="wardrobe__icon" aria-label={`Törlés: ${item.name}`} onClick={() => setItems(items.filter((other) => other.id !== item.id))}>
                  ×
                </button>
              </span>
              <span className="wardrobe__meta">{item.category}</span>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}

export default App
```

:::check Ellenőrzés
Add hozzá a „Piros tornacipő”-t cipőként, fotó nélkül: egy „S” betűs négyzet jelenik meg (egyelőre fekete: a színválasztó a következő). Adj hozzá egy darabot a gépedről választott fotóval: az lesz a képe. Frissíts: minden
darab, a fotókkal együtt, megvan. A kezdő szint kész: commitold.
:::

## Közép szint {level=2}

### Szín, évszak és alkalom

Darabonként három újabb adat, három újabb választó. Az űrlap úgy nő, hogy a kezdő objektumhoz mezőket adunk, mezőnként még egy választóval; a lehetőségek az `options.js`-ből jönnek. Hogy ne kelljen négyszer ugyanazt a
`<select>`-et leírni, csinálj egy kis komponenst az `ItemForm.jsx` tetején:

```jsx file=src/components/ItemForm.jsx
import { CATEGORIES, COLORS, OCCASIONS, SEASONS } from '../options.js'

const Choice = ({ label, value, onChange, options }) => (
  <select className="wardrobe__select" value={value} onChange={(event) => onChange(event.target.value)} aria-label={label} title={label}>
    {options.map((option) => (
      <option key={option} value={option}>
        {option}
      </option>
    ))}
  </select>
)

// …a kezdő objektum bővül:
const [item, setItem] = useState({ name: '', category: 'top', color: 'black', season: 'all', occasion: 'casual', photo: null })

// …az űrlapban, a kategória-választó helyett:
<Choice label="Kategória" value={item.category} onChange={set('category')} options={CATEGORIES} />
<Choice label="Szín" value={item.color} onChange={set('color')} options={Object.keys(COLORS)} />
<Choice label="Évszak" value={item.season} onChange={set('season')} options={SEASONS} />
<Choice label="Alkalom" value={item.occasion} onChange={set('occasion')} options={OCCASIONS} />
```

A rácsban minden darab alatt mutasd a részleteket a puszta kategória helyett: `{item.category} · {item.color} · {item.occasion}`.

### Együtt működő szűrők

Három választó, alapból „mind”, szűkíti a rácsot. Egy darab akkor látszik, ha **minden** beállított szűrőnek megfelel: minden szűrőnél a `!filter.color || item.color === filter.color` azt jelenti: „ez a szűrő ki van kapcsolva, vagy a darab egyezik”. A három `&&`-sel összefűzve adja a
több szempontos keresést. A szűrők megint egy állapotobjektum:

```jsx file=src/App.jsx
import { useState } from 'react'
import { COLORS, OCCASIONS, SEASONS } from './options.js'

// …az App-ban:
const [filter, setFilter] = useState({ color: '', season: '', occasion: '' })

const visible = items.filter(
  (item) => (!filter.color || item.color === filter.color) && (!filter.season || item.season === filter.season) && (!filter.occasion || item.occasion === filter.occasion),
)

const filterSelect = (field, options) => (
  <select className="wardrobe__select" value={filter[field]} onChange={(event) => setFilter({ ...filter, [field]: event.target.value })} aria-label={field}>
    <option value="">{field}: mind</option>
    {options.map((option) => (
      <option key={option} value={option}>
        {option}
      </option>
    ))}
  </select>
)

// …a JSX-ben, az űrlap és a rács között:
<div className="wardrobe__filters">
  {filterSelect('color', Object.keys(COLORS))}
  {filterSelect('season', SEASONS)}
  {filterSelect('occasion', OCCASIONS)}
</div>
{items.length > 0 && visible.length === 0 && <p className="wardrobe__empty">Erre a szűrésre nincs ruhadarab.</p>}

// …a rácsban az items.map( sor helyett ez áll:
// {visible.map((item) => (
```

A `filterSelect` nem komponens, hanem egy sima függvény, ami **JSX-et ad vissza**, és közvetlenül a jelölésben hívjuk: jól jön egy kis ismétléshez, aminek nincs saját állapota. A rács a `visible`-t járja be, egy
második üres üzenettel a „semmi sem egyezik” esetre (`visible.length === 0`, miközben `items.length > 0`). Add hozzá a példák gombját is: a `src/sample.js` `sampleItems` listája nyolc darabbal tölti fel a ruhatárat:

```jsx file=src/App.jsx
import { sampleItems } from './sample.js'

// …a JSX-ben, a wardrobe__filters divben, a három választó után:
<button type="button" className="wardrobe__button wardrobe__button--ghost" onClick={() => setItems([...items, ...sampleItems.map((item) => ({ id: crypto.randomUUID(), ...item }))])}>
  Példák betöltése
</button>
```

:::check Ellenőrzés
Töltsd be a példákat. Válaszd a „blue” színt: két darab. Add hozzá az évszakot, „warm”: mindkettő marad, mert mindkettő meleg időre való. Add hozzá az alkalmat, „work”: nulla, és megjelenik a „Erre a szűrésre nincs ruhadarab” sor. Állítsd a szűrőket vissza „mind”-re: minden darab visszatér.
:::

### Szettek

Egy szett egy név és a darabjainak **azonosítói** (nem másolatok): ha egy darabot törölsz, a szett egyszerűen eggyel kevesebbet mutat, egy darab képe pedig mindig az aktuális. Az összeállítónak minden részhez van egy
választója (mindegyik csak a saját kategóriája darabjait listázza), egy névmezője és egy mentés gombja. Hozd létre a `src/components/Outfits.jsx` fájlt:

```jsx file=src/components/Outfits.jsx
import { useState } from 'react'
import { Picture } from './Piece.jsx'

const SLOTS = ['top', 'bottom', 'shoes', 'outer']

const Outfits = ({ items, outfits, onSave, onRemove }) => {
  const [picked, setPicked] = useState({})
  const [name, setName] = useState('')
  const ids = SLOTS.map((slot) => picked[slot]).filter(Boolean)

  const save = (event) => {
    event.preventDefault()
    if (ids.length === 0 || name.trim() === '') return
    onSave({ name: name.trim(), ids })
    setPicked({})
    setName('')
  }

  return (
    <section className="wardrobe__card">
      <h2 className="wardrobe__heading">Szettek</h2>
      <form className="wardrobe__form" onSubmit={save}>
        {SLOTS.map((slot) => (
          <select key={slot} className="wardrobe__select" value={picked[slot] ?? ''} onChange={(event) => setPicked({ ...picked, [slot]: event.target.value })} aria-label={slot}>
            <option value="">{slot}: válassz</option>
            {items
              .filter((item) => item.category === slot)
              .map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
          </select>
        ))}
        <input className="wardrobe__input" value={name} onChange={(event) => setName(event.target.value)} placeholder="A szett neve" aria-label="A szett neve" />
        <button type="submit" className="wardrobe__button">
          Szett mentése
        </button>
      </form>
      {outfits.length === 0 ? (
        <p className="wardrobe__meta">Még nincs mentett szett.</p>
      ) : (
        <ul className="wardrobe__outfits">
          {outfits.map((outfit) => (
            <li key={outfit.id} className="wardrobe__item">
              <span className="wardrobe__outfit">
                {outfit.ids.map((id) => items.find((item) => item.id === id)).filter(Boolean).map((item) => <Picture key={item.id} item={item} />)}
              </span>
              <strong style={{ flex: 1 }}>{outfit.name}</strong>
              <button type="button" className="wardrobe__icon" aria-label={`Törlés: ${outfit.name}`} onClick={() => onRemove(outfit.id)}>
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default Outfits
```

A `picked` egy `{ top: 'id-1', shoes: 'id-7' }` alakú objektum. A `SLOTS.map((slot) => picked[slot]).filter(Boolean)` összegyűjti a kiválasztott azonosítókat, és eldobja az üres részeket. Egy szett megjelenítéséhez az azonosítókat
`find`-dal alakítjuk vissza darabokká, a `filter(Boolean)` pedig kidobja azokat, amiket közben töröltek. Az `App`-ban a szettek is mentődnek:

```jsx file=src/App.jsx
import Outfits from './components/Outfits.jsx'

const [outfits, setOutfits] = useLocalStorage('wardrobe-outfits', [])

// …a JSX-ben, a végén:
<Outfits items={items} outfits={outfits} onSave={(outfit) => setOutfits([...outfits, { id: crypto.randomUUID(), ...outfit }])} onRemove={(id) => setOutfits(outfits.filter((outfit) => outfit.id !== id))} />
```

:::check Ellenőrzés
A példák betöltése után válaszd a csíkos pólót, a farmersortot és a tornacipőt, nevezd a szettet „Nyári séta”-nak, mentsd: három kis kép és a név. Töröld a tornacipőt a ruhatárból: a szett most
kettőt mutat. A középső szint kész: commitold.
:::

## Haladó szint {level=3}

### Az időjárás lekérése

A kurzus kitalált szervere (`src/fakeApi.js`) hat város időjárását ismeri: a `fakeFetch('/api/weather?city=Oslo')` pontosan úgy működik, mint a `fetch`, és
`{ city, current: { temp, sky, humidity, wind }, forecast: [...] }` választ ad. Az ötlet-komponens egy effektben tölti be, valahányszor a város változik, egy `ignore` jelzővel, amit az effekt takarítása állít be, hogy egy régi város lassú
válasza sosem írja felül egy újabbét. (Az effekt, a `useEffect`, a komponens kirajzolása után fut, és újra, ha a `city` változik. A `fetch` olyan adatot kér a szervertől, ami később érkezik meg: a `.then` akkor fut, amikor megjött.) Hozd létre a `src/components/TodayIdea.jsx` fájlt, először a betöltéssel:

```jsx file=src/components/TodayIdea.jsx
import { useEffect, useState } from 'react'
import { fakeFetch } from '../fakeApi.js'

const CITIES = ['Budapest', 'London', 'Tokyo', 'New York', 'Sydney', 'Oslo']

const TodayIdea = ({ items, onWear }) => {
  const [city, setCity] = useState('Budapest')
  const [weather, setWeather] = useState(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    let ignore = false
    setWeather(null)
    setError(false)
    fakeFetch(`/api/weather?city=${encodeURIComponent(city)}`)
      .then((res) => res.json())
      .then((data) => !ignore && setWeather(data))
      .catch(() => !ignore && setError(true))
    return () => {
      ignore = true
    }
  }, [city])

  // …az ötlet jön ezután
}
```

### Egy ötlet szabályai

A javaslat egy **tiszta függvény** a saját fájljában, így könnyű olvasni és változtatni. A szabályok: a hőmérsékletből, mely évszakok illenek (18 °C fölött meleg darabok, 10 °C-nál vagy alatta hidegek, köztük bármi); kabát, ha
14 °C alatt van, vagy az ég esős, havas vagy szeles; aztán minden részhez egy **véletlen** egyező darab. Ha egy részhez egyáltalán nincs egyező darab, nincs ötlet (`null`). Hozd létre a `src/suggest.js` fájlt:

```js file=src/suggest.js
const pick = (list) => list[Math.floor(Math.random() * list.length)]

// Mely évszakok illenek ehhez az időjáráshoz?
const seasonsFor = (temp) => (temp >= 18 ? ['warm', 'all'] : temp <= 10 ? ['cold', 'all'] : ['all', 'warm', 'cold'])

// Egy szett az időjáráshoz: minden részhez egy véletlen egyező darab, kabát, ha hideg, nedves vagy szeles van.
// Null, ha a ruhatárból hiányzik egy rész.
export const suggest = (items, weather) => {
  const { temp, sky } = weather.current
  const seasons = seasonsFor(temp)
  const needsCoat = temp < 14 || sky === 'rain' || sky === 'snow' || sky === 'windy'
  const parts = needsCoat ? ['top', 'bottom', 'shoes', 'outer'] : ['top', 'bottom', 'shoes']
  const chosen = parts.map((category) => pick(items.filter((item) => item.category === category && seasons.includes(item.season))))
  return chosen.includes(undefined) ? null : chosen
}
```

Egy üres lista `pick`-je `undefined`-ot ad, a `chosen.includes(undefined)` pedig így vesszük észre, hogy egy rész hiányzik. Most fejezd be a `TodayIdea`-t: az ötlet állapot, ami újra elkészül, valahányszor az időjárás vagy a ruhatár változik, egy gomb
pedig **másikat** kér (a véletlen minden alkalommal más választ ad):

```jsx file=src/components/TodayIdea.jsx
import { useEffect, useState } from 'react'
import { fakeFetch } from '../fakeApi.js'
import { suggest } from '../suggest.js'
import { Picture } from './Piece.jsx'

const CITIES = ['Budapest', 'London', 'Tokyo', 'New York', 'Sydney', 'Oslo']

const TodayIdea = ({ items, onWear }) => {
  const [city, setCity] = useState('Budapest')
  const [weather, setWeather] = useState(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    let ignore = false
    setWeather(null)
    setError(false)
    fakeFetch(`/api/weather?city=${encodeURIComponent(city)}`)
      .then((res) => res.json())
      .then((data) => !ignore && setWeather(data))
      .catch(() => !ignore && setError(true))
    return () => {
      ignore = true
    }
  }, [city])

  const [idea, setIdea] = useState(null)

  useEffect(() => {
    setIdea(weather ? suggest(items, weather) : null)
  }, [weather, items])

  return (
    <section className="wardrobe__card">
      <h2 className="wardrobe__heading">Mit vegyek fel ma?</h2>
      <div className="wardrobe__idea-bar">
        <select className="wardrobe__select" value={city} onChange={(event) => setCity(event.target.value)} aria-label="Város">
          {CITIES.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
        {weather && <p className="wardrobe__weather">Most {weather.current.temp} °C, {weather.current.sky}.</p>}
        {!weather && !error && <p className="wardrobe__weather">Időjárás betöltése…</p>}
        {error && <p className="wardrobe__error">Az időjárás nem érhető el.</p>}
      </div>
      {weather && !idea && <p className="wardrobe__meta">Ehhez az időjáráshoz nincs megfelelő darabod.</p>}
      {idea && (
        <>
          <ul className="wardrobe__grid">
            {idea.map((item) => (
              <li key={item.id} className="wardrobe__piece">
                <Picture item={item} />
                <span className="wardrobe__label">{item.name}</span>
              </li>
            ))}
          </ul>
          <div className="wardrobe__idea-bar">
            <button type="button" className="wardrobe__button wardrobe__button--ghost" onClick={() => setIdea(suggest(items, weather))}>
              Másik ötlet
            </button>
            <button type="button" className="wardrobe__button" onClick={() => onWear(idea.map((item) => item.id))}>
              Ezt veszem fel
            </button>
          </div>
        </>
      )}
    </section>
  )
}

export default TodayIdea
```

Ez a teljes fájl: a betöltés alá került az ötlet és a kirajzolás. Az `App`-ba a következő lépésben tesszük be, az `onWear`-rel együtt.

### Viselési napló

Az „Ezt veszem fel” egy sort ír egy naplóba: a napot és a darabok azonosítóit. A naplóból minden darab kap egy „N-szer viselve” számlálót. A számolás kétszer használja a `reduce`-t, **egymásba ágyazva**: a külső a napokon megy végig, a belső egy nap
azonosítóin, az összeg pedig egy `{ id: darab }` objektum:

```jsx file=src/App.jsx
import TodayIdea from './components/TodayIdea.jsx'

// …az App-ban:
const [log, setLog] = useLocalStorage('wardrobe-log', [])

// Hányszor viselték az egyes darabokat? A napló napok listája, mindegyikben a darabok azonosítóival.
const wornCount = log.reduce((counts, day) => day.ids.reduce((all, id) => ({ ...all, [id]: (all[id] ?? 0) + 1 }), counts), {})

// …a JSX-ben, az űrlap alatt:
<TodayIdea items={items} onWear={(ids) => setLog([...log, { date: new Date().toLocaleDateString('sv-SE'), ids }])} />

// …a rácsban, minden darab részletei alatt:
{wornCount[item.id] ? ` · ${wornCount[item.id]}× viselve` : ''}
```

:::check Ellenőrzés
Töltsd be a példákat. Az ötlet a budapesti felhős 11 fokhoz illő darabokat mutatja: egy felsőt, egy alsót, tornacipőt és egy kabátot. Válaszd a „Tokyo”-t (16 fok, napos): a kabát eltűnik. Az „Oslo” 3 fok és havas: kabát is kerül be, a nyári darabok (a csíkos póló és a farmersort) pedig kimaradnak. A „Másik ötlet” cseréli a darabokat, ha van miből választani. Kattints kétszer az „Ezt veszem fel”-re ugyanarra az ötletre: minden darabja „2× viselve”-t mutat. Ha az összes cipődet törlöd, az ötlet azt
mondja, nincs megfelelő darabod. A lecke kész: commitold.
:::

:::try Próbáld ki
Engedd, hogy egy szettet egy kattintással fel lehessen venni a szettek listájából (a naplóba is ír). Vagy rendezd a rácsot „a legkevesebbet viselt” szerint, hogy az elfelejtett darabok kerüljenek előre (`sort` egy másolaton, a `wornCount` használatával).
:::

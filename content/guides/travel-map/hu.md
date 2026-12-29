# Mit építünk?

Egy utazási kívánságlista egy térképen, de nem a mi Földünkén: **Cloudreach**-ét, egy kitalált világét, tizenkét égi szigettel négy régióban. Vezetsz egy listát helyekről, mindegyik „jártam ott” vagy „szeretnék menni”. A térképre kattintva kitűzöl egy helyet, aztán jegyzetet és fotót adsz hozzá. A meglátogatott régiók színesen kigyúlnak, egy kis statisztika-panel megszámolja a szigeteket és a régiókat, egy **megosztó link** pedig lehetővé teszi, hogy egy barátod megnyissa a térképedet (a jegyzeteid és a fotóid nélkül). Az egész térképet magunk rajzoljuk SVG-ként, így nincsenek térképcsempék és külső szolgáltatás.

:::levels
- Helyek listája státusszal, mindegyik egy szigethez kötve. | kb. 1,5 óra
- Az SVG-térkép, kattintással kitűzött jelölők, jegyzet és fotó minden helyhez. | kb. 2,5 óra
- Színesre festett meglátogatott régiók, statisztika és megosztható link. | kb. 2 óra
:::

**Jó, ha ismered** (ajánlott, de nem feltétel): állapot és refek, `localStorage`, fájlfeltöltés és SVG.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 42-travel-map/start https://github.com/mazsola739/rika-mentoring.git travel-map
cd travel-map
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `travel-map` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldal a „Travel Bucket List” címet mutatja. A `src/App.css` kész (osztályok: `trip`, `trip__map`, `trip__pin`, `trip__row`, …). Szintén a `src/`-ben: a `world.js` (a szigetek és a régiók), a `seed.js` (öt kezdő hely), a `photo.js` (a `readPhoto` lekicsinyíti a kiválasztott képet, hogy el lehessen menteni) és a `useLocalStorage.js`.
:::

### A világ adat

Nyisd meg a `src/world.js` fájlt. A világ sima adat. A `REGIONS` négy régiót tartalmaz egy-egy színnel. Az `ISLANDS` tizenkét szigetet, mindegyik a saját `region`-jével, egy középponttal (`cx`, `cy`) és egy sugárral (`r`) egy `800 x 520` egységes lapon. Ez ugyanaz az ötlet, mint a **GeoJSON**, az alakzatok szabványos szöveges formája a térképeken (pontlisták, régiókba csoportosítva); a miénk egyszerűbb, mert a szigeteket puha foltokként generáljuk egy középpontból és egy sugárból (`blobPath`). Két segéd válaszol a térképpel kapcsolatos kérdésekre: az `islandAt(x, y)` megmondja, melyik szigeten van egy pont (vagy `null`-t ad a tengerre), az `islandById` / `regionById` pedig az id alapján talál meg egyet.

Egy **hely**: `{ id, name, island, x, y, status, note, photo }`, ahol az `island` egy sziget id-ja, az `x` és az `y` egy pont a lapon, a `status` pedig `'been'` vagy `'want'`.

### A lista

A kódban a függvényeket [[arrow function|nyílfüggvényként]] írjuk: a `const Name = () => { … }` ugyanazt csinálja, mint a `function Name() { … }`, és ha a törzs egyetlen kifejezés, azt `return` nélkül adja vissza. Az űrlap mezői *vezéreltek*: mindegyik egy state értéket mutat, és minden változást visszaír bele.

A `useState` megőriz egy értéket, és ha változik, újrarajzolja a komponenst. A `useLocalStorage` (kész a feladatban) ugyanígy működik, de az értéket a `localStorage`-be, a böngésző kis szövegtárába is elmenti, így túléli az újratöltést. Tartsd ebben a helyeket, a seeddel mint első értékkel, és adj hozzá egy űrlapot. Ezen a szinten egy új hely a listából választott sziget közepére kerül; a következő szinten a térképre kattintva lehet majd.

```jsx file=src/components/AddPlace.jsx
import { useState } from 'react'
import { ISLANDS } from '../world.js'

const AddPlace = ({ onAdd }) => {
  const [name, setName] = useState('')
  const [island, setIsland] = useState(ISLANDS[0].id)
  const [status, setStatus] = useState('want')

  const submit = (event) => {
    event.preventDefault()
    if (!name.trim()) return
    onAdd(name.trim(), island, status)
    setName('')
  }

  return (
    <form className="trip__form" onSubmit={submit}>
      <input className="trip__input" value={name} onChange={(event) => setName(event.target.value)} placeholder="Új hely neve" aria-label="Új hely neve" />
      <select className="trip__input trip__select" value={island} onChange={(event) => setIsland(event.target.value)} aria-label="Sziget">
        {ISLANDS.map((item) => (
          <option key={item.id} value={item.id}>
            {item.name}
          </option>
        ))}
      </select>
      <select className="trip__input trip__select" value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Állapot">
        <option value="want">Szeretnék menni</option>
        <option value="been">Jártam ott</option>
      </select>
      <button type="submit" className="trip__button">
        Hozzáadás
      </button>
    </form>
  )
}

export default AddPlace
```

```jsx file=src/App.jsx
import './App.css'
import AddPlace from './components/AddPlace.jsx'
import { SEED } from './seed.js'
import { useLocalStorage } from './useLocalStorage.js'
import { islandById } from './world.js'

const App = () => {
  const [places, setPlaces] = useLocalStorage('travel-places', SEED)

  const add = (name, islandId, status) => {
    const island = islandById(islandId)
    setPlaces([...places, { id: `p${Date.now()}`, name, island: islandId, x: island.cx, y: island.cy, status, note: '', photo: '' }])
  }
  const change = (id, changes) => setPlaces(places.map((place) => (place.id === id ? { ...place, ...changes } : place)))
  const remove = (id) => setPlaces(places.filter((place) => place.id !== id))

  return (
    <main className="trip">
      <h1 className="trip__title">Utazási lista</h1>
      <p className="trip__meta">Cloudreach: egy kitalált égi szigetvilág</p>
      <AddPlace onAdd={add} />
      <ul className="trip__list">
        {places.map((place) => (
          <li key={place.id} className="trip__item">
            <span className={place.status === 'been' ? 'trip__dot trip__dot--been' : 'trip__dot'} aria-hidden="true" />
            <span>
              <strong>{place.name}</strong> <span className="trip__meta">{islandById(place.island)?.name}</span>
            </span>
            <select className="trip__input trip__select" value={place.status} aria-label={`Állapot: ${place.name}`} onChange={(event) => change(place.id, { status: event.target.value })}>
              <option value="want">Szeretnék menni</option>
              <option value="been">Jártam ott</option>
            </select>
            <button type="button" className="trip__icon" aria-label={`Törlés: ${place.name}`} onClick={() => remove(place.id)}>
              ×
            </button>
          </li>
        ))}
      </ul>
    </main>
  )
}

export default App
```

Az `add`, a `change` és a `remove` sosem módosítja a régi listát: mindegyik új tömböt készít, a `change` pedig új objektumot a megváltozott helynek, mert a React csak akkor veszi észre a változást, ha új értéket kap.

:::check Ellenőrzés
Öt hely, kitöltött ponttal azoknál, ahol jártál. Adj hozzá egyet egy általad választott szigeten: a végén jelenik meg, és túléli az újratöltést. Változtass meg egy állapotot, törölj egyet. A kezdő szint kész: commitold.
:::

:::mistake Gyakori hiba
A sziget **nevének** mentése az id helyett. A neveket meg lehet változtatni vagy máshogy beírni; egy id (`kettle`, `lantern`) stabil kulcs, amiből a nevet kikeresed (`islandById`). Mindig a kulcsot tárold, a címkét mutasd.
:::

## Közép szint {level=2}

### A térkép megrajzolása

Egy SVG koordinátákkal rendelkező alakzatokból álló kép, a világunk pedig már koordináta, így a rajzolás egy ciklus. Kezdd el a `src/components/WorldMap.jsx`-et. A `viewBox="0 0 800 520"` azt mondja: „ennek a képnek 800 x 520 egységes koordináta-rendszere van”, a böngésző pedig akkora szélességre méretezi, amekkorát kap; minden benne ezekben az egységekben rajzolódik, így egy `x: 266, y: 74` helyű jelölő mindig a térkép ugyanazon a pontján van, bármekkora a képernyő:

```jsx file=src/components/WorldMap.jsx
import { ISLANDS, MAP_H, MAP_W, blobPath, regionById } from '../world.js'

// Az alakzatok sosem változnak, ezért a körvonalaikat egyszer rajzoljuk meg.
const PATHS = Object.fromEntries(ISLANDS.map((island, i) => [island.id, blobPath(island.cx, island.cy, island.r, i + 1)]))
const PIN = 'M0 0C-10-12-14-18-14-24a14 14 0 1 1 28 0c0 6-4 12-14 24z'

const WorldMap = ({ places, selected, onSelect }) => (
  <div className="trip__scroll">
    <svg className="trip__map" viewBox={`0 0 ${MAP_W} ${MAP_H}`} role="img" aria-label="Cloudreach térképe">
      <defs>
        <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#cfe8f3" />
          <stop offset="1" stopColor="#a9d3e6" />
        </linearGradient>
      </defs>
      <rect width={MAP_W} height={MAP_H} fill="url(#sea)" />

      {ISLANDS.map((island) => (
        <g key={island.id}>
          <path d={PATHS[island.id]} fill="#e3ebe4" stroke="#b8c6bb" strokeWidth="1.5" />
          <text x={island.cx} y={island.cy + island.r + 14} textAnchor="middle" className="trip__label">
            {island.name}
          </text>
        </g>
      ))}

      {places.map((place) => (
        <g key={place.id} transform={`translate(${place.x} ${place.y})`} className={place.id === selected ? 'trip__pin is-selected' : 'trip__pin'} role="button" tabIndex={0} aria-label={place.name} onClick={() => onSelect(place.id)} onKeyDown={(event) => (event.key === 'Enter' || event.key === ' ') && onSelect(place.id)}>
          <path d={PIN} fill={place.status === 'been' ? '#017b6b' : '#f70677'} stroke="#fff" strokeWidth="2" />
          <circle cx="0" cy="-24" r="5" fill="#fff" />
        </g>
      ))}
    </svg>
  </div>
)

export default WorldMap
```

Olvasd a darabokat. A tenger egy téglalap **színátmenetes** kitöltéssel (az `url(#sea)` a `defs`-ben lévő `linearGradient`-re mutat). Minden sziget egy `<path>`: a `blobPath` egy középpontból, egy sugárból és egy magszámból (hogy minden szigetnek saját hullámzása legyen) csinálja az útvonalszöveget, a `d`-t. Egy jelölő egy `<g>` (egy csoport), amit a `transform="translate(x y)"` a helyére visz; benne a könnycsepp-útvonal és egy fehér pont **a jelölő hegyéhez képest** rajzolódik, így a hegy pontosan a ponton ül. A jelölő `role="button"` és `tabIndex={0}`, így Tabbal elérhető és Enterrel működtethető, nem csak kattintható.

A térképet a következő két lépés végén kötjük be az `App`-ba: a kijelölt hely id-ja (`selected`) egy állapot lesz, és a listából vagy a térképről kijelölni ugyanazt jelenti.

### Kattintás a térképen kitűzéshez

Most jön az igazi: a sziget-választót cseréld **mutogatásra**. Az űrlap „hely hozzáadása” helyett „hely hozzáadásának megkezdése” lesz: csak a nevet és az állapotot kérdezi, aztán az oldal egy kattintásra vár a térképen. Ez a várakozás egy kis állapot: a `pending`, ami vagy `null`, vagy `{ name, status }`.

Az `AddPlace` elveszti a sziget-választót és az `onAdd`-ot: küldéskor az `onStart({ name, status })`-t hívja, és amíg a `pending` be van állítva, az űrlap helyett egy üzenetet és egy Mégse gombot mutat. Cseréld le a teljes fájlt:

```jsx file=src/components/AddPlace.jsx
import { useState } from 'react'

const AddPlace = ({ pending, onStart, onCancel }) => {
  const [name, setName] = useState('')
  const [status, setStatus] = useState('want')

  const submit = (event) => {
    event.preventDefault()
    if (!name.trim()) return
    onStart({ name: name.trim(), status })
    setName('')
  }

  if (pending) {
    return (
      <p className="trip__pick">
        <strong>{pending.name}</strong>: Most kattints a térképen egy szigetre, hogy kitűzd.{' '}
        <button type="button" className="trip__button trip__button--ghost" onClick={onCancel}>
          Mégse
        </button>
      </p>
    )
  }

  return (
    <form className="trip__form" onSubmit={submit}>
      <input className="trip__input" value={name} onChange={(event) => setName(event.target.value)} placeholder="Új hely neve" aria-label="Új hely neve" />
      <select className="trip__input trip__select" value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Állapot">
        <option value="want">Szeretnék menni</option>
        <option value="been">Jártam ott</option>
      </select>
      <button type="submit" className="trip__button">
        Hozzáadás
      </button>
    </form>
  )
}

export default AddPlace
```

Az utolsó kérdés: a térkép **képernyőpixelben** ad kattintást, de az `islandAt` **térképegységet** vár. A böngésző át tud váltani, mert tudja, hogyan méretezte a `viewBox`-ot. A `WorldMap`-ben tartunk egy refet az `svg`-re (a `useRef` egy doboz, ami újrarajzolás nélkül őriz egy értéket, itt magát az elemet). Megkapja a `picking`, `onPick` és a nagyításhoz a `scale` propot is. A teljes `src/components/WorldMap.jsx` most ez:

```jsx file=src/components/WorldMap.jsx
import { useRef } from 'react'
import { ISLANDS, MAP_H, MAP_W, blobPath, regionById } from '../world.js'

// Az alakzatok sosem változnak, ezért a körvonalaikat egyszer rajzoljuk meg.
const PATHS = Object.fromEntries(ISLANDS.map((island, i) => [island.id, blobPath(island.cx, island.cy, island.r, i + 1)]))
const PIN = 'M0 0C-10-12-14-18-14-24a14 14 0 1 1 28 0c0 6-4 12-14 24z'

const WorldMap = ({ places, selected, picking, scale, onSelect, onPick }) => {
  const svgRef = useRef(null)

  // A képernyőn kattintást a térkép egy pontjává alakítjuk: a böngésző tudja, hogyan méreteződött a térkép.
  const click = (event) => {
    if (!picking) return
    const svg = svgRef.current
    const point = svg.createSVGPoint()
    point.x = event.clientX
    point.y = event.clientY
    const spot = point.matrixTransform(svg.getScreenCTM().inverse())
    onPick(spot.x, spot.y)
  }

  return (
    <div className="trip__scroll">
      <svg
        ref={svgRef}
        className={picking ? 'trip__map is-picking' : 'trip__map'}
        style={{ width: `${scale * 100}%` }}
        viewBox={`0 0 ${MAP_W} ${MAP_H}`}
        role="img"
        aria-label="Cloudreach térképe"
        onClick={click}
      >
        <defs>
          <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#cfe8f3" />
            <stop offset="1" stopColor="#a9d3e6" />
          </linearGradient>
        </defs>
        <rect width={MAP_W} height={MAP_H} fill="url(#sea)" />

        {ISLANDS.map((island) => (
          <g key={island.id}>
            <path d={PATHS[island.id]} fill="#e3ebe4" stroke="#b8c6bb" strokeWidth="1.5" />
            <text x={island.cx} y={island.cy + island.r + 14} textAnchor="middle" className="trip__label">
              {island.name}
            </text>
          </g>
        ))}

        {places.map((place) => (
          <g
            key={place.id}
            transform={`translate(${place.x} ${place.y})`}
            className={place.id === selected ? 'trip__pin is-selected' : 'trip__pin'}
            role="button"
            tabIndex={0}
            aria-label={place.name}
            onClick={(event) => {
              event.stopPropagation() // a jelölőre kattintás ne számítson tengerre kattintásnak is
              onSelect(place.id)
            }}
            onKeyDown={(event) => (event.key === 'Enter' || event.key === ' ') && onSelect(place.id)}
          >
            <path d={PIN} fill={place.status === 'been' ? '#017b6b' : '#f70677'} stroke="#fff" strokeWidth="2" />
            <circle cx="0" cy="-24" r="5" fill="#fff" />
          </g>
        ))}
      </svg>
    </div>
  )
}

export default WorldMap
```

A `getScreenCTM()` az a mátrix, ami a térképegységeket képernyőpixelekre váltja; az **inverze** visszafelé visz. Ez az egy sor az egész titka annak, hogyan lehet egérrel dolgokat elhelyezni egy SVG-n.

### Nagyítás, jegyzet és fotó

A nagyítás a szélesség: az SVG `width: ${scale * 100}%` egy görgethető dobozban, a `viewBox` pedig arányosan tart mindent (a kattintás-átváltást is, ami bármilyen nagyításnál működik). Két gomb változtat egy `scale` állapotot 1 és 2,5 között, 0,5-ös lépésekben.

A kijelölt hely kap egy részletkártyát: a szigete és a régiója, egy állapotválasztó, egy `textarea` a jegyzetnek és egy fotó feltöltés és törlés gombbal, mind a `change(id, { … })`-en át. A fotó a `photo.js` `readPhoto(file)` függvényét használja, ami a kép kicsinyített másolatát adja vissza szövegként, így a hellyel együtt elmenthető; a jegyzet minden leütésre mentődik. A `readOnly` propot az utolsó szint használja majd. Hozd létre a `src/components/Detail.jsx`-et:

```jsx file=src/components/Detail.jsx
import { useRef } from 'react'
import { readPhoto } from '../photo.js'
import { islandById, regionById } from '../world.js'

const Detail = ({ place, readOnly, onChange, onRemove }) => {
  const fileRef = useRef(null)

  if (!place) {
    return (
      <section className="trip__card">
        <p className="trip__meta">Válassz egy helyet a térképen vagy a listában.</p>
      </section>
    )
  }

  const island = islandById(place.island)
  const onFile = async (event) => {
    const file = event.target.files[0]
    event.target.value = ''
    if (file) onChange(place.id, { photo: await readPhoto(file) })
  }

  return (
    <section className="trip__card trip__detail">
      <h2 className="trip__heading">{place.name}</h2>
      <p className="trip__meta">
        {island?.name} · {regionById(island?.region)?.name}
      </p>
      {!readOnly && (
        <>
          <label className="trip__field">
            Állapot
            <select className="trip__input" value={place.status} onChange={(event) => onChange(place.id, { status: event.target.value })}>
              <option value="want">Szeretnék menni</option>
              <option value="been">Jártam ott</option>
            </select>
          </label>
          <label className="trip__field">
            Jegyzet
            <textarea className="trip__input trip__textarea" value={place.note} onChange={(event) => onChange(place.id, { note: event.target.value })} />
          </label>
          {place.photo && <img className="trip__photo" src={place.photo} alt="" />}
          <div className="trip__row-buttons">
            <button type="button" className="trip__button trip__button--ghost" onClick={() => fileRef.current.click()}>
              Fotó hozzáadása
            </button>
            {place.photo && (
              <button type="button" className="trip__button trip__button--ghost" onClick={() => onChange(place.id, { photo: '' })}>
                Fotó törlése
              </button>
            )}
            <button type="button" className="trip__button trip__button--danger" onClick={() => onRemove(place.id)}>
              Hely törlése
            </button>
          </div>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />
        </>
      )}
    </section>
  )
}

export default Detail
```

Végül kösd be mindezt. A lista sorai most gombok, amik kijelölnek (`trip__row` / `is-selected`), a szerkesztés pedig a részletkártyára került. A `pick` függvény kapja a kattintás helyét: ha tenger, tippet ír ki, ha sziget, hozzáadja a helyet. A teljes `src/App.jsx`:

```jsx file=src/App.jsx
import { useState } from 'react'
import './App.css'
import AddPlace from './components/AddPlace.jsx'
import Detail from './components/Detail.jsx'
import WorldMap from './components/WorldMap.jsx'
import { SEED } from './seed.js'
import { useLocalStorage } from './useLocalStorage.js'
import { islandAt, islandById } from './world.js'

const App = () => {
  const [places, setPlaces] = useLocalStorage('travel-places', SEED)
  const [selected, setSelected] = useState(null)
  const [pending, setPending] = useState(null) // egy kitűzésre váró hely: { name, status }
  const [hint, setHint] = useState('')
  const [scale, setScale] = useState(1)

  const place = places.find((item) => item.id === selected)
  const change = (id, changes) => setPlaces(places.map((item) => (item.id === id ? { ...item, ...changes } : item)))
  const remove = (id) => {
    setPlaces(places.filter((item) => item.id !== id))
    setSelected(null)
  }

  // A térképre kattintottak az (x, y) pontnál: szigeten van?
  const pick = (x, y) => {
    const island = islandAt(x, y)
    if (!island) {
      setHint('Ez tenger. Kattints egy szigetre.')
      return
    }
    const id = `p${Date.now()}`
    setPlaces([...places, { id, name: pending.name, island: island.id, x, y, status: pending.status, note: '', photo: '' }])
    setPending(null)
    setHint('')
    setSelected(id)
  }

  const cancel = () => {
    setPending(null)
    setHint('')
  }

  return (
    <main className="trip">
      <h1 className="trip__title">Utazási lista</h1>
      <p className="trip__meta">Cloudreach: egy kitalált égi szigetvilág</p>
      <AddPlace pending={pending} onStart={setPending} onCancel={cancel} />
      {hint && <p className="trip__hint" role="status">{hint}</p>}
      <div className="trip__zoom">
        <button type="button" className="trip__button trip__button--ghost" aria-label="Kicsinyítés" disabled={scale <= 1} onClick={() => setScale(scale - 0.5)}>
          −
        </button>
        <button type="button" className="trip__button trip__button--ghost" aria-label="Nagyítás" disabled={scale >= 2.5} onClick={() => setScale(scale + 0.5)}>
          +
        </button>
      </div>
      <WorldMap places={places} selected={selected} picking={Boolean(pending)} scale={scale} onSelect={setSelected} onPick={pick} />
      <ul className="trip__list">
        {places.map((item) => (
          <li key={item.id}>
            <button type="button" className={item.id === selected ? 'trip__row is-selected' : 'trip__row'} aria-pressed={item.id === selected} onClick={() => setSelected(item.id)}>
              <span className={item.status === 'been' ? 'trip__dot trip__dot--been' : 'trip__dot'} aria-hidden="true" />
              <span>
                <strong>{item.name}</strong> <span className="trip__meta">{islandById(item.island)?.name}</span>
              </span>
              <span className="trip__tag">{item.status === 'been' ? 'Jártam ott' : 'Szeretnék menni'}</span>
            </button>
          </li>
        ))}
      </ul>
      <Detail place={place} onChange={change} onRemove={remove} />
    </main>
  )
}

export default App
```

:::check Ellenőrzés
A térkép tizenkét szigetet mutat a nevükkel és öt jelölőt, zöldet a „jártam”-hoz és rózsaszínt a „szeretnék”-hez. Kattints egy jelölőre vagy egy sorra: mindkettő kiemelődik. Írj be egy nevet, nyomd meg a „Hozzáadás”-t, aztán kattints egy szigetre: egy jelölő jelenik meg pontosan ott, ahová kattintottál, és megnyílik a kártya. Kattints a tengerre: a tipp azt mondja, hogy ez tenger, és nem adódik hozzá semmi. Nagyíts, és kattints újra: a jelölő még mindig a mutató alá kerül. Írj jegyzetet, adj hozzá fotót, töltsd újra: minden mentve. A közép szint kész: commitold.
:::

:::mistake Gyakori hiba
Az `event.offsetX` és az `event.offsetY` használata pozícióként. Ezek képernyőpixelek az elemen belül, és abban a pillanatban nem egyeznek a képpel, ahogy az SVG-t méretezik vagy nagyítják. Válts a `getScreenCTM().inverse()`-szel, és a koordináták mindig térképegységek.
:::

## Haladó szint {level=3}

### A meglátogatott régiók kigyújtása

Mely régiókban jártál? **Számold ki**, sosem tárold: egy régió akkor meglátogatott, ha legalább egy „jártam” állapotú hely van valamelyik szigetén. Ez adja a statisztikát is. `src/stats.js`:

```js file=src/stats.js
import { ISLANDS, REGIONS, islandById } from './world.js'

// Minden itt a helyek listájából számolt. Semmit nem tárolunk kétszer.
export const stats = (places) => {
  const been = places.filter((place) => place.status === 'been')
  const islands = new Set(been.map((place) => place.island))
  const regions = new Set([...islands].map((id) => islandById(id)?.region))
  return {
    been: been.length,
    want: places.length - been.length,
    islandIds: islands,
    regionIds: regions,
    islands: islands.size,
    regions: regions.size,
    islandsTotal: ISLANDS.length,
    regionsTotal: REGIONS.length,
  }
}
```

Egy `Set` minden id-t egyszer tart, így két hely ugyanazon a szigeten egy szigetnek számít. A térkép `summary` propként kapja (`const summary = stats(places)` az `App`-ban), és minden sziget maga dönti el a kinézetét: egy meglátogatott régió a **régiója színét** kapja, a többi halvány szürkészöld marad, egy sziget, ahol ténylegesen jártál, sötétebb körvonalat kap. A `WorldMap` propjai közé vedd fel a `summary`-t (`({ places, selected, picking, scale, summary, onSelect, onPick })`), és a régi `{ISLANDS.map(…)}` blokkot cseréld erre:

```jsx file=src/components/WorldMap.jsx
{ISLANDS.map((island) => {
  const region = regionById(island.region)
  const regionSeen = summary.regionIds.has(region.id)
  const islandSeen = summary.islandIds.has(island.id)
  return (
    <g key={island.id}>
      <path d={PATHS[island.id]} fill={regionSeen ? region.color : '#e3ebe4'} stroke={islandSeen ? '#1c2333' : '#b8c6bb'} strokeWidth={islandSeen ? 2.5 : 1.5} />
      <text x={island.cx} y={island.cy + island.r + 14} textAnchor="middle" className="trip__label">
        {island.name}
      </text>
    </g>
  )
})}
```

Ugyanez a `summary` tölt ki egy kis statisztika-kártyát, ami a megosztó linket is mutatja (a `shareUrl`-t mindjárt megírjuk). Mivel minden származtatott, egy hely állapotát „jártam”-ra váltani egyszerre kigyújtja az egész régióját, visszaváltani pedig újra elhalványítja.

### Megosztható térkép

Egy link, ami a térképet tartalmazza: a helyek becsomagolva a cím `#` utáni részébe (a **hash**-be). Egy oldal el tudja olvasni, egy szerver pedig meg sem kapja. `src/share.js`:

```js file=src/share.js
// Egy megosztható térkép: a helyek (név, pont, állapot) a link #hash-ébe csomagolva. A jegyzetek és a fotók privátak maradnak.
export const encodeShare = (places) => {
  const short = places.map((place) => [place.name, place.island, Math.round(place.x), Math.round(place.y), place.status === 'been' ? 1 : 0])
  return btoa(encodeURIComponent(JSON.stringify(short))) // előbb az encodeURIComponent: a btoa nem bír az olyan betűkkel, mint az é vagy az ő
}

export const decodeShare = (hash) => {
  const match = /^#map=(.+)$/.exec(hash)
  if (!match) return null
  try {
    return JSON.parse(decodeURIComponent(atob(match[1]))).map(([name, island, x, y, been], i) => ({ id: `s${i}`, name, island, x, y, status: been ? 'been' : 'want', note: '', photo: '' }))
  } catch {
    return null
  }
}

export const shareUrl = (places) => `${location.origin}${location.pathname}${location.search}#map=${encodeShare(places)}`
```

A helyek rövid listákba kerülnek (tömbök tömbje szövegként sokkal rövidebb, mint objektumok tömbje), onnan JSON-szövegbe, onnan a `btoa`-ba, ami linkbarát, betűkből és számokból álló szöveget csinál (az `atob` a visszaút). A jegyzeteket és a fotókat szándékosan hagyjuk ki, részben hogy rövid maradjon a link, részben mert a tieid. A dekódolás `try`-ban van, mert bárki írhat hülyeséget a `#` után.

Most a statisztika-kártya: a meglátogatott szigetek a tizenkettőből, a régiók a négyből, a helyek két száma, a link egy csak olvasható mezőben (fókuszkor az egész kijelölődik) és egy „Link másolása” gomb. A vágólap le lehet tiltva, ezért van `try`-ban. `src/components/Summary.jsx`:

```jsx file=src/components/Summary.jsx
import { shareUrl } from '../share.js'

const Summary = ({ places, summary }) => {
  const url = shareUrl(places)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
    } catch {
      // nincs vágólap: a szöveget még kézzel ki lehet jelölni
    }
  }

  return (
    <section className="trip__card">
      <h2 className="trip__heading">Statisztika</h2>
      <div className="trip__numbers">
        <div>
          <strong>
            {summary.islands}/{summary.islandsTotal}
          </strong>
          <span>meglátogatott sziget</span>
        </div>
        <div>
          <strong>
            {summary.regions}/{summary.regionsTotal}
          </strong>
          <span>meglátogatott régió</span>
        </div>
        <div>
          <strong>{summary.been}</strong>
          <span>hely, ahol jártam</span>
        </div>
        <div>
          <strong>{summary.want}</strong>
          <span>hely, ahová mennék</span>
        </div>
      </div>
      <h3 className="trip__subheading">Megosztó link</h3>
      <div className="trip__form">
        <input className="trip__input" readOnly value={url} aria-label="Megosztó link" onFocus={(event) => event.target.select()} />
        <button type="button" className="trip__button" onClick={copy}>
          Link másolása
        </button>
      </div>
    </section>
  )
}

export default Summary
```

Az `App`-ban egy ilyen link megnyitása egy **csak olvasható** másolatot mutat. A látható helyek a megosztottak, ha vannak, különben a tieid (a mentett lista neve ezért lesz `mine`). Amíg a `shared` be van állítva, az űrlap helyén egy szalag van, és a `Detail` `readOnly` módban elrejti a szerkesztő elemeket. A teljes `src/App.jsx`:

```jsx file=src/App.jsx
import { useState } from 'react'
import './App.css'
import AddPlace from './components/AddPlace.jsx'
import Detail from './components/Detail.jsx'
import Summary from './components/Summary.jsx'
import WorldMap from './components/WorldMap.jsx'
import { SEED } from './seed.js'
import { decodeShare } from './share.js'
import { stats } from './stats.js'
import { useLocalStorage } from './useLocalStorage.js'
import { islandAt, islandById } from './world.js'

const App = () => {
  const [mine, setMine] = useLocalStorage('travel-places', SEED)
  const [shared, setShared] = useState(() => decodeShare(location.hash)) // egy térkép, amit valaki küldött, vagy null
  const [selected, setSelected] = useState(null)
  const [pending, setPending] = useState(null) // egy kitűzésre váró hely: { name, status }
  const [hint, setHint] = useState('')
  const [scale, setScale] = useState(1)

  const places = shared ?? mine
  const summary = stats(places)
  const place = places.find((item) => item.id === selected)
  const change = (id, changes) => setMine(mine.map((item) => (item.id === id ? { ...item, ...changes } : item)))
  const remove = (id) => {
    setMine(mine.filter((item) => item.id !== id))
    setSelected(null)
  }

  // A térképre kattintottak az (x, y) pontnál: szigeten van?
  const pick = (x, y) => {
    const island = islandAt(x, y)
    if (!island) {
      setHint('Ez tenger. Kattints egy szigetre.')
      return
    }
    const id = `p${Date.now()}`
    setMine([...mine, { id, name: pending.name, island: island.id, x, y, status: pending.status, note: '', photo: '' }])
    setPending(null)
    setHint('')
    setSelected(id)
  }

  const cancel = () => {
    setPending(null)
    setHint('')
  }

  const leaveShared = () => {
    history.replaceState(null, '', location.pathname + location.search)
    setShared(null)
    setSelected(null)
  }

  return (
    <main className="trip">
      <h1 className="trip__title">Utazási lista</h1>
      <p className="trip__meta">Cloudreach: egy kitalált égi szigetvilág</p>
      {shared ? (
        <p className="trip__pick">
          Valaki térképét nézed.{' '}
          <button type="button" className="trip__button" onClick={leaveShared}>
            Vissza a saját térképemhez
          </button>
        </p>
      ) : (
        <AddPlace pending={pending} onStart={setPending} onCancel={cancel} />
      )}
      {hint && <p className="trip__hint" role="status">{hint}</p>}
      <div className="trip__zoom">
        <button type="button" className="trip__button trip__button--ghost" aria-label="Kicsinyítés" disabled={scale <= 1} onClick={() => setScale(scale - 0.5)}>
          −
        </button>
        <button type="button" className="trip__button trip__button--ghost" aria-label="Nagyítás" disabled={scale >= 2.5} onClick={() => setScale(scale + 0.5)}>
          +
        </button>
      </div>
      <WorldMap places={places} selected={selected} picking={Boolean(pending)} scale={scale} summary={summary} onSelect={setSelected} onPick={pick} />
      <ul className="trip__list">
        {places.map((item) => (
          <li key={item.id}>
            <button type="button" className={item.id === selected ? 'trip__row is-selected' : 'trip__row'} aria-pressed={item.id === selected} onClick={() => setSelected(item.id)}>
              <span className={item.status === 'been' ? 'trip__dot trip__dot--been' : 'trip__dot'} aria-hidden="true" />
              <span>
                <strong>{item.name}</strong> <span className="trip__meta">{islandById(item.island)?.name}</span>
              </span>
              <span className="trip__tag">{item.status === 'been' ? 'Jártam ott' : 'Szeretnék menni'}</span>
            </button>
          </li>
        ))}
      </ul>
      <Detail place={place} readOnly={Boolean(shared)} onChange={change} onRemove={remove} />
      <Summary places={places} summary={summary} />
    </main>
  )
}

export default App
```

:::check Ellenőrzés
A térkép meglátogatott régiói színesek: a seeddel a Northern Drift és az Amber Reach (egy zöld és egy arany terület), a többi halvány. Állítsd a „Lantern festival”-t „jártam”-ra: a Southern Lanterns korálszínben kigyúlnak, a statisztika 3 a 12 szigetből és 3 a 4 régióból. Másold ki a linket, és nyisd meg egy privát ablakban: ugyanazok a jelölők jelennek meg, szerkesztés nélkül, egy szalaggal. A lecke kész: commitold.
:::

:::try Próbáld ki
Húzz szaggatott vonalat a helyek között, ahol jártál, az id-jük sorrendjében, egy SVG `path`-szal; vagy adj hozzá egy „régióösszesítő” sort, ami megmutatja, hány hely van az egyes régiókban. Egy igazi, utcákkal, kereséssel és műholdnézettel ellátott térkép egy könyvtárat és egy szerverről érkező térképcsempéket használna; itt a saját képünk adja azt a részt, amiből valójában tanulsz: hogyan illeszkednek össze a koordináták, a kattintások és az adatok.
:::

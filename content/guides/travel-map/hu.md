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

Az `App`-ban tarts egy `selected` id-t, és mutasd a térképet a lista fölött. A lista soraira is tegyél ugyanígy kattintást (egy gomb, ami kijelöl), és add hozzá a CSS-ből a `trip__row` / `is-selected` osztályokat. A kijelölés a listából vagy a térképről ugyanaz az állapot.

### Kattintás a térképen kitűzéshez

Most jön az igazi: a sziget-választót cseréld **mutogatásra**. Az űrlap „hely hozzáadása” helyett „hely hozzáadásának megkezdése” lesz: csak a nevet és az állapotot kérdezi, aztán az oldal egy kattintásra vár a térképen. Ez a várakozás egy kis állapot: a `pending`, ami vagy `null`, vagy `{ name, status }`.

```jsx file=src/App.jsx
import { islandAt } from './world.js'

// …az App-ban:
const [pending, setPending] = useState(null) // egy kitűzésre váró hely: { name, status }
const [hint, setHint] = useState('')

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
```

Az `AddPlace` elveszti a sziget-választót és az `onAdd`-ot: küldéskor az `onStart({ name, status })`-t hívja; amíg a `pending` be van állítva, az űrlap helyett azt mutatja: „Most kattints a térképen egy szigetre, hogy kitűzd.”, és egy Mégse gombot. Az utolsó kérdés: a térkép **képernyőpixelben** ad kattintást, de az `islandAt` **térképegységet** vár. A böngésző át tud váltani, mert tudja, hogyan méretezte a `viewBox`-ot. A `WorldMap`-ben tarts egy refet az `svg`-re (a `useRef` egy doboz, ami újrarajzolás nélkül őriz egy értéket, itt magát az elemet), és kattintáskor:

```jsx file=src/components/WorldMap.jsx
import { useRef } from 'react'

// …a WorldMap-ben (most a `picking` és az `onPick` is propként érkezik):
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

// …és az <svg>-n: ref={svgRef} onClick={click} className={picking ? 'trip__map is-picking' : 'trip__map'}
// …minden jelölő onClick-jében előbb hívd az event.stopPropagation()-t, hogy egy jelölőre kattintás ne számítson tengerre kattintásnak is.
```

A `getScreenCTM()` az a mátrix, ami a térképegységeket képernyőpixelekre váltja; az **inverze** visszafelé visz. Ez az egy sor az egész titka annak, hogyan lehet egérrel dolgokat elhelyezni egy SVG-n. Az `App`-ban add át a térképnek a `picking={Boolean(pending)}` és az `onPick={pick}` propokat.

### Nagyítás, jegyzet és fotó

A nagyítás a szélesség: az SVG `width: ${scale * 100}%` egy görgethető dobozban, a `viewBox` pedig arányosan tart mindent (a kattintás-átváltást is, ami bármilyen nagyításnál működik). Két gomb változtat egy `scale` állapotot 1 és 2,5 között, 0,5-ös lépésekben.

A kijelölt hely kap egy részletkártyát (`src/components/Detail.jsx`): a szigete és a régiója, egy állapotválasztó, egy `textarea` a jegyzetnek és egy fotó feltöltés és törlés gombbal, mind a `change(id, { … })`-en át. A fotó a `photo.js` `readPhoto(file)` függvényét használja, ami a kép kicsinyített másolatát adja vissza szövegként, így a hellyel együtt elmenthető; a jegyzet minden leütésre mentődik, mert minden változás frissíti a `places`-t. Egy „Hely törlése” gomb a `selected` törlésével zárja be a kártyát.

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

Egy `Set` minden id-t egyszer tart, így két hely ugyanazon a szigeten egy szigetnek számít. A térkép `summary` propként kapja (`const summary = stats(places)` az `App`-ban), és minden sziget maga dönti el a kinézetét: egy meglátogatott régió a **régiója színét** kapja, a többi halvány szürkészöld marad, egy sziget, ahol ténylegesen jártál, sötétebb körvonalat kap:

```jsx file=src/components/WorldMap.jsx
{ISLANDS.map((island) => {
  const region = regionById(island.region)
  const regionSeen = summary.regionIds.has(region.id)
  const islandSeen = summary.islandIds.has(island.id)
  return (
    <g key={island.id}>
      <path d={PATHS[island.id]} fill={regionSeen ? region.color : '#e3ebe4'} stroke={islandSeen ? '#1c2333' : '#b8c6bb'} strokeWidth={islandSeen ? 2.5 : 1.5} />
      {/* …a felirat, mint eddig */}
    </g>
  )
})}
```

Ugyanez a `summary` tölt ki egy kis statisztika-kártyát, a `src/components/Summary.jsx`-et: a meglátogatott szigetek a tizenkettőből, a régiók a négyből, és a helyek két száma. Mivel minden származtatott, egy hely állapotát „jártam”-ra váltani egyszerre kigyújtja az egész régióját, visszaváltani pedig újra elhalványítja.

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

Az `App`-ban egy ilyen link megnyitása egy **csak olvasható** másolatot mutat. A látható helyek a megosztottak, ha vannak, különben a tieid:

```jsx file=src/App.jsx
import { decodeShare } from './share.js'

// …az App-ban:
const [shared, setShared] = useState(() => decodeShare(location.hash)) // egy térkép, amit valaki küldött, vagy null
const places = shared ?? mine // előbb nevezd át a mentett listádat `places`-ről `mine`-ra

const leaveShared = () => {
  history.replaceState(null, '', location.pathname + location.search)
  setShared(null)
  setSelected(null)
}
```

Rejtsd el a hozzáadó űrlapot, és mutass egy szalagot egy „Vissza a saját térképemhez” gombbal (ami a `leaveShared`-et hívja), amíg a `shared` be van állítva; add át a `readOnly={Boolean(shared)}`-et a `Detail`-nek, ami elrejti a szerkesztő elemeket. A `Summary` kártyában mutasd a `shareUrl(places)`-t egy csak olvasható szövegmezőben (fókuszkor jelöld ki az egészet), és egy „Link másolása” gombot, ami a `navigator.clipboard.writeText(url)`-t hívja `try`-ban: a vágólap le lehet tiltva, és akkor a szöveget még kézzel is ki tudod jelölni.

:::check Ellenőrzés
A térkép meglátogatott régiói színesek: a seeddel a Northern Drift és az Amber Reach (egy zöld és egy arany terület), a többi halvány. Állítsd a „Lantern festival”-t „jártam”-ra: a Southern Lanterns korálszínben kigyúlnak, a statisztika 3 a 12 szigetből és 3 a 4 régióból. Másold ki a linket, és nyisd meg egy privát ablakban: ugyanazok a jelölők jelennek meg, szerkesztés nélkül, egy szalaggal. A lecke kész: commitold.
:::

:::try Próbáld ki
Húzz szaggatott vonalat a helyek között, ahol jártál, az id-jük sorrendjében, egy SVG `path`-szal; vagy adj hozzá egy „régióösszesítő” sort, ami megmutatja, hány hely van az egyes régiókban. Egy igazi, utcákkal, kereséssel és műholdnézettel ellátott térkép egy könyvtárat és egy szerverről érkező térképcsempéket használna; itt a saját képünk adja azt a részt, amiből valójában tanulsz: hogyan illeszkednek össze a koordináták, a kattintások és az adatok.
:::

# Mit építünk?

Egy inspirációs tábla, mint egy parafa tábla a falon. Jegyzeteket, színeket és saját képeket tűzöl egy nagy lapra, **bárhová húzod** őket, egy sarkot meghúzva **átméretezed** őket, egy kattintással előre hozol egyet, és több táblát is vezetsz (egy faház, egy logóötlet, egy utazás). Tűzz fel egy képet, és a tábla kiolvassa a **fő színeit**, amiket színmintaként kitűzhetsz. A végén az egész táblát egyetlen PNG-ként mented. Minden a böngésződben marad.

:::levels
- Egy tábla jegyzetekkel, színekkel és feltöltött képekkel, lépcsőzetesen kitűzve. | kb. 2 óra
- Szabad húzás és átméretezés pointer eseményekkel, előrehozás, több tábla. | kb. 2,5 óra
- Egy polc kész képekkel, egy képből kiolvasott paletta, mentés képként. | kb. 2 óra
:::

**Jó, ha ismered (ajánlott, de nem kötelező):** állapot, refek, `useEffect`, a canvas, `localStorage`, fájlok olvasása, adatlekérés. Mindegyiket röviden elmagyarázzuk, ahol előkerül.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 40-mood-board/start https://github.com/mazsola739/rika-mentoring.git mood-board
cd mood-board
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `mood-board` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldal a „Mood Board” címet mutatja. A `src/App.css` kész (osztályok: `mood`, `mood__board`, `mood__item`, `mood__text`, …). Szintén a `src/`-ben: a `seed.js` (a kezdő tábla és két segéd), a `photo.js` (a `readPhoto`, ami legfeljebb 360 px-re kicsinyíti a kiválasztott képet), a `useLocalStorage.js` és a `fakeApi.js` (a hamis szerver, az utolsó szinthez).
:::

### A tábla adat

Nyisd meg a `src/seed.js` fájlt. A tábla egy fix méretű lap, `900 x 560` pixel, és **minden rajta egyetlen elemlista**: `{ id, type, x, y, w, h, z, … }`, ahol az `x` és az `y` a bal felső sarok helye, a `w` és a `h` a méret, a `z` a rétegsorrend (a nagyobb `z` felül van), a többi pedig a `type`-tól függ: a `note`-nak van `text`-je, az `image`-nek `src`-je, a `color`-nak `color`-ja. A hely **adat**, nem valami, amit az elrendezés dönt el, és ez az egész szabad tábla titka. Sok tábla elfér egy objektumban: `{ current, boards: { id: { name, items } } }`.

### Kitűzés

Az `App`-ban az egész a mentő hookban él: a `useLocalStorage` úgy működik, mint a `useState` (egy érték, amit a React megjegyez; beállításkor újrarajzol), és a böngésző `localStorage`-ában is megőrzi. Egy segéd, a `setItems`, az aktuális tábla elemeit változtatja; minden más erre épül:

A `pin` új elemet csinál a lépcső következő helyén (`startSpot`, hogy az új elemek kupaca ne takarja egymást), a verem tetején (`nextZ`), plusz a típusa mezőivel. A `readPhoto` beolvassa a kiválasztott fájlt, és egy kis JPEG-szöveggé zsugorítja, hogy pár kép elférjen a `localStorage`-ban. Az `event.target.value = ''` lehetővé teszi, hogy kétszer egymás után ugyanazt a fájlt válaszd. A „Kép feltöltése” gomb egy rejtett `<input type="file">`-ra kattint a [[ref]]-jén át (`useRef`: egy doboz, aminek a `.current`-jében itt a mező van). Alatta a JSX-ben a gombok és a tábla. Ez a teljes `src/App.jsx`:

```jsx file=src/App.jsx
import { useRef } from 'react'
import './App.css'
import { readPhoto } from './photo.js'
import { BOARD_H, BOARD_W, nextZ, SEED, startSpot } from './seed.js'
import Item from './components/Item.jsx'
import { useLocalStorage } from './useLocalStorage.js'

const App = () => {
  const [data, setData] = useLocalStorage('mood-boards', SEED)
  const fileRef = useRef(null)
  const board = data.boards[data.current]

  // Minden változtatás ezen megy át: az aktuális tábla elemeit kapja, az újakat adja vissza.
  const setItems = (change) => setData({ ...data, boards: { ...data.boards, [data.current]: { ...board, items: change(board.items) } } })

  const pin = (fields, size) => setItems((items) => [...items, { id: `i${Date.now()}`, ...startSpot(items.length), ...size, z: nextZ(items), ...fields }])
  const change = (id, changes) => setItems((items) => items.map((item) => (item.id === id ? { ...item, ...changes } : item)))
  const remove = (id) => setItems((items) => items.filter((item) => item.id !== id))

  const onFile = async (event) => {
    const file = event.target.files[0]
    event.target.value = ''
    if (file) pin({ type: 'image', src: await readPhoto(file) }, { w: 200, h: 200 })
  }

  return (
    <main className="mood">
      <h1 className="mood__title">Inspirációs tábla</h1>
      <div className="mood__row">
        <button type="button" className="mood__button" onClick={() => pin({ type: 'note', text: '' }, { w: 200, h: 130 })}>
          Jegyzet
        </button>
        <button type="button" className="mood__button" onClick={() => pin({ type: 'color', color: '#01c5ac' }, { w: 110, h: 110 })}>
          Szín
        </button>
        <button type="button" className="mood__button" onClick={() => fileRef.current.click()}>
          Kép feltöltése
        </button>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />
      </div>
      <div className="mood__scroll">
        <div className="mood__board" style={{ width: BOARD_W, height: BOARD_H }}>
          {board.items.length === 0 && <p className="mood__empty">A tábla üres. Tűzz fel egy jegyzetet, egy színt vagy egy képet.</p>}
          {board.items.map((item) => (
            <Item key={item.id} item={item} onChange={change} onRemove={remove} />
          ))}
        </div>
      </div>
    </main>
  )
}

export default App
```

A tábla a CSS-ben `position: relative`, az elemek pedig `position: absolute`, így a `left` és a `top` a tábla sarkától mérődik: pontosan a mi `x`-ünk és `y`-unk. Most a `src/components/Item.jsx`, egyelőre húzás nélkül:

```jsx file=src/components/Item.jsx
const Item = ({ item, onChange, onRemove }) => (
  <div
    className={`mood__item mood__item--${item.type}`}
    style={{ left: item.x, top: item.y, width: item.w, height: item.h, zIndex: item.z, background: item.type === 'color' ? item.color : undefined }}
  >
    {item.type === 'image' && <img className="mood__img" src={item.src} alt="" />}
    {item.type === 'note' && <textarea className="mood__text" value={item.text} aria-label="Jegyzet szövege" placeholder="Új gondolat…" onChange={(event) => onChange(item.id, { text: event.target.value })} />}
    {item.type === 'color' && (
      <label className="mood__swatch">
        <input type="color" value={item.color} aria-label="Szín" onChange={(event) => onChange(item.id, { color: event.target.value })} />
        <span>{item.color}</span>
      </label>
    )}
    <button type="button" className="mood__remove" aria-label="Törlés" onClick={() => onRemove(item.id)}>
      ×
    </button>
  </div>
)

export default Item
```

Egy komponens háromféle elemhez: mindegyiknek egy `item.type === '…' && …` sor. Az `<input type="color">` a böngésző saját színválasztója. A `const Item = ({ … }) => …` nyílfüggvényként írt komponens, a kapcsos zárójelben lévők pedig a szülőtől kapott [[propjai|props]].

:::check Ellenőrzés
A seed tábla három színes négyzetet és két jegyzetet mutat egy pontozott lapon. A „Jegyzet” egy új sárga jegyzetet tűz ki: írj bele. A „Szín” egy színmintát tűz ki: válassz másik színt. A „Kép feltöltése” a te képedet tűzi ki. A kereszt (amikor egy elem fölé viszed az egeret) töröl. Töltsd újra: minden megvan. A kezdő szint kész: commitold.
:::

:::mistake Gyakori hiba
Az eredeti fotó tárolása. Egy telefonos kép szövegként több megabájt, a `localStorage` pedig összesen kb. ötöt bír. Ezért zsugorítja előbb a `readPhoto`, és ezért nem ment az útmutató soha egy fájlt úgy, ahogy jött.
:::

## Közép szint {level=2}

### Húzás pointer eseményekkel

Ezúttal nincs könyvtár: a szabad húzás kevés kód **pointer eseményekkel**, amik az egérnél, az ujjnál és a tollnál ugyanúgy működnek. A recept három esemény az elemen:

- `onPointerDown`: jegyezd meg, hol volt a mutató és hol az elem, és kérd meg a böngészőt, hogy **fogja meg** (capture) a mutatót, így az elem akkor is kapja az eseményeket, ha a mutató elhagyja.
- `onPointerMove`: az új hely a régi hely plusz amennyit a mutató elmozdult.
- `onPointerUp`: engedd el, és mondd meg a táblának a végső helyet.

Figyeld az utolsót: **nem** szólunk a táblának minden mozdulatnál. Az új hely az elem saját `live` állapotában él húzás közben (másodpercenként néhány tucat frissítés különben a tábla minden képét újra és újra elmentené), a tábla pedig egyszer értesül, amikor elengeded. Írd át az `Item`-et:

```jsx file=src/components/Item.jsx
import { useRef, useState } from 'react'
import { BOARD_H, BOARD_W } from '../seed.js'

const MIN = 70
const clamp = (value, low, high) => Math.min(Math.max(value, low), high)

// Egy dolog a táblán. Húzás közben az új hely csak itt él (`live`); a tábla akkor értesül, amikor elengeded.
const Item = ({ item, onChange, onRemove }) => {
  const [live, setLive] = useState(null)
  const start = useRef(null)
  const now = live ?? item

  const down = (event) => {
    if (event.target.closest('[data-nodrag]')) return
    event.currentTarget.setPointerCapture(event.pointerId)
    start.current = { mode: event.target.dataset.handle ? 'resize' : 'move', px: event.clientX, py: event.clientY, ...item }
  }

  const move = (event) => {
    const s = start.current
    if (!s) return
    const dx = event.clientX - s.px
    const dy = event.clientY - s.py
    if (s.mode === 'move') {
      setLive({ ...item, x: clamp(s.x + dx, 0, BOARD_W - item.w), y: clamp(s.y + dy, 0, BOARD_H - item.h) })
    } else {
      setLive({ ...item, w: clamp(s.w + dx, MIN, BOARD_W - item.x), h: clamp(s.h + dy, MIN, BOARD_H - item.y) })
    }
  }

  const up = () => {
    if (live) onChange(item.id, { x: live.x, y: live.y, w: live.w, h: live.h })
    setLive(null)
    start.current = null
  }

  return (
    <div
      className={`mood__item mood__item--${item.type}${live ? ' is-moving' : ''}`}
      style={{ left: now.x, top: now.y, width: now.w, height: now.h, zIndex: item.z, background: item.type === 'color' ? item.color : undefined }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    >
      {item.type === 'image' && <img className="mood__img" src={item.src} alt="" />}
      {item.type === 'note' && <textarea data-nodrag className="mood__text" value={item.text} aria-label="Jegyzet szövege" placeholder="Új gondolat…" onChange={(event) => onChange(item.id, { text: event.target.value })} />}
      {item.type === 'color' && (
        <label data-nodrag className="mood__swatch">
          <input type="color" value={item.color} aria-label="Szín" onChange={(event) => onChange(item.id, { color: event.target.value })} />
          <span>{item.color}</span>
        </label>
      )}
      <button type="button" data-nodrag className="mood__remove" aria-label="Törlés" onClick={() => onRemove(item.id)}>
        ×
      </button>
      <span className="mood__grip" data-handle="resize" />
    </div>
  )
}

export default Item
```

A `return` a gyökér `div`-en kapja meg a változásokat: `onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}`, a hely az `item` helyett a `now`-ból (`left: now.x, top: now.y, width: now.w, height: now.h`), az `is-moving` osztály, amíg a `live` be van állítva, és egy kis sarokfogantyú az utolsó gyerekként: `<span className="mood__grip" data-handle="resize" />`. Jelöld `data-nodrag`-gal azokat a részeket, amelyek **nem** indíthatnak húzást: a szövegmezőt, a színcímkét és a törlés gombot. Ezek kattintásai és a gépelés ekkor a megszokott módon működnek (az `event.target.closest('[data-nodrag]')` a megkattintott elemet és a szüleit nézi).

A húzás és az átméretezés ugyanaz a kód: a start másolat megjegyzi a méretet és a helyet; a `move` az `x, y`-t vagy a `w, h`-t változtatja. A `clamp` a lapon tartja az elemet (a `MIN` pedig megakadályozza, hogy a semmivé zsugorodjon). A CSS-ben az elemeken `touch-action: none` van, így egy ujj húz a görgetés helyett.

### Előrehozás, kijelölés

Az elem, amihez hozzáérsz, kerüljön felülre. Ez csak a `z` mező: állítsd a legnagyobbnál eggyel nagyobbra. Egy elem kijelölése (a zöld keret) egyetlen id az állapotban:

```jsx file=src/App.jsx
import { useState } from 'react'

// …az App-ban:
const [selected, setSelected] = useState(null)
const front = (id) => setItems((items) => items.map((item) => (item.id === id && item.z < nextZ(items) - 1 ? { ...item, z: nextZ(items) } : item)))

// …a tábla div-jén, egy kattintás az üres lapra törli a kijelölést:
onPointerDown={(event) => event.target === event.currentTarget && setSelected(null)}

// …és az elemek:
<Item key={item.id} item={item} selected={item.id === selected} onChange={change} onFront={front} onSelect={setSelected} onRemove={remove} />
```

Az `Item`-ben vedd át a `selected`, `onFront`, `onSelect` propokat, hívd az `onFront(item.id)`-t és az `onSelect(item.id)`-t a `down` végén, és add az osztályhoz a `${selected ? ' is-selected' : ''}`-t. Az `item.z < nextZ(items) - 1` feltétel átugorja a már legfelül lévő elemet, így egy kattintás rá nem írja újra feleslegesen az adatot.

### Több tábla

Még két darab: egy váltó és egy új tábla. Az adat alakja az elejétől készen állt. Tartsd egyszerűnek a `src/components/Tabs.jsx`-et: egy gomb táblánként és egy kis űrlap:

```jsx file=src/components/Tabs.jsx
import { useState } from 'react'

const Tabs = ({ data, onSwitch, onAdd }) => {
  const [name, setName] = useState('')

  const submit = (event) => {
    event.preventDefault()
    if (!name.trim()) return
    onAdd(name.trim())
    setName('')
  }

  return (
    <nav className="mood__tabs" aria-label="Táblák">
      {Object.entries(data.boards).map(([id, board]) => (
        <button key={id} type="button" className={id === data.current ? 'mood__tab is-current' : 'mood__tab'} aria-pressed={id === data.current} onClick={() => onSwitch(id)}>
          {board.name}
        </button>
      ))}
      <form className="mood__form" onSubmit={submit}>
        <input className="mood__input" value={name} onChange={(event) => setName(event.target.value)} placeholder="Új tábla neve" aria-label="Új tábla neve" />
        <button type="submit" className="mood__button mood__button--ghost">
          Új tábla
        </button>
      </form>
    </nav>
  )
}

export default Tabs
```

```jsx file=src/App.jsx
const addBoard = (name) => {
  const id = `b${Date.now()}`
  setData({ current: id, boards: { ...data.boards, [id]: { name, items: [] } } })
  setSelected(null)
}

// …a fájl tetején: import Tabs from './components/Tabs.jsx'
// …a JSX-ben, a cím alatt:
<Tabs data={data} onSwitch={(id) => { setData({ ...data, current: id }); setSelected(null) }} onAdd={addBoard} />
```

:::check Ellenőrzés
Fogj meg egy jegyzetet bárhol (nem a szövegen), és húzd: követi a mutatót, és a lapon belül marad. Húzd a sötét sarkot: átméreteződik, egy minimumig. Kattints egy eltakart elemre: előre ugrik, zöld kerettel. A gépelés egy jegyzetben továbbra is működik. Adj hozzá egy „Trip” táblát: üres; válts vissza: az első tábla úgy van, ahogy hagytad. Töltsd újra: a helyek és a méretek mentve vannak. A közép szint kész: commitold.
:::

:::mistake Gyakori hiba
A `setPointerCapture` elfelejtése. Nélküle egy gyors húzás megelőzi az elemet, a mutató elhagyja, az elem nem kap több `pointermove`-ot, és elakad. És ne ments minden `pointermove`-nál: tartsd az élő helyet helyben, és egyszer véglegesítsd a `pointerup`-nál.
:::

## Haladó szint {level=3}

### Egy polc kész képekkel

Nem mindig van kéznél kép, ezért kínálj egy polcot. A valóságban itt egy képkereső API ülne (az Unsplash és a hozzá hasonlók): egy keresőmező, egy kérés, egy lista. Ezekhez kulcs és hálózat kell, így itt a **hamis szerver** játssza a szerepet, az `/api/memes`-szel mint „találatokkal”. A kód alakja ugyanaz, mint egy igazi API-nál. `src/components/Pictures.jsx`:

```jsx file=src/components/Pictures.jsx
import { useEffect, useState } from 'react'
import { fakeFetch } from '../fakeApi.js'

// Egy kis polc kész képekkel a hamis szerverről, a táblára tűzéshez.
const Pictures = ({ onPin }) => {
  const [state, setState] = useState({ status: 'loading', items: [] })

  useEffect(() => {
    let cancelled = false
    fakeFetch('/api/memes')
      .then((response) => response.json())
      .then((data) => !cancelled && setState({ status: 'ready', items: data.results }))
      .catch(() => !cancelled && setState({ status: 'error', items: [] }))
    return () => {
      cancelled = true
    }
  }, [])

  if (state.status === 'loading') return <p className="mood__meta">Képek töltése…</p>
  if (state.status === 'error') return <p className="mood__meta">A képek nem töltődtek be.</p>

  return (
    <ul className="mood__shelf" aria-label="Képek az „API-ból”">
      {state.items.map((picture) => (
        <li key={picture.id}>
          <button type="button" className="mood__pic" aria-label={`Kitűzés a táblára: ${picture.name}`} onClick={() => onPin(picture.url)}>
            <img src={picture.url} alt="" />
          </button>
        </li>
      ))}
    </ul>
  )
}

export default Pictures
```

Három állapot (töltés, kész, hiba), a `cancelled` őr egy túl későn érkező válasz ellen: az effekt a komponens megjelenése után fut, a takarítása pedig beállítja a `cancelled`-t, így a késő választ figyelmen kívül hagyjuk. Az `App`-ban importáld (`import Pictures from './components/Pictures.jsx'`), és mutasd a tábla alatt (a `mood__scroll` `div` után): `<Pictures onPin={(src) => pin({ type: 'image', src }, { w: 180, h: 180 })} />`.

### Paletta egy képből

Hogyan találod meg egy kép fő színeit? Zsugorítsd 40 x 40 pixelre (1600 pixel bőven elég), és **számolj**. Minden pontos színt megszámolva 1600 különböző „színt” kapnál (minden pixel kicsit más), ezért előbb sorold a színeket durva **vödrökbe**: tartsd meg a vörös, a zöld és a kék felső 3 bitjét, ami 8 x 8 x 8 vödörnyi hasonló színt ad. Aztán vedd a legtöbb pixeles vödröket, és átlagold a bennük lévő valódi színeket. `src/palette.js`:

```js file=src/palette.js
// Egy kép fő színei: zsugorítjuk, megszámoljuk, hány pixel esik az egyes durva színvödrökbe, és a leggyakoribbakat vesszük.
const hex = (n) => n.toString(16).padStart(2, '0')

export const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = reject
    image.src = src
  })

export const extractPalette = async (src, count = 5) => {
  const image = await loadImage(src)
  const canvas = document.createElement('canvas')
  canvas.width = 40
  canvas.height = 40
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(image, 0, 0, 40, 40)
  const { data } = ctx.getImageData(0, 0, 40, 40)

  const buckets = new Map()
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue // az átlátszó pixeleket átugorjuk
    // Minden színből csak a felső 3 bitet tartjuk meg: 8 x 8 x 8 vödör hasonló színekből.
    const key = ((data[i] >> 5) << 6) | ((data[i + 1] >> 5) << 3) | (data[i + 2] >> 5)
    const bucket = buckets.get(key) ?? { n: 0, r: 0, g: 0, b: 0 }
    bucket.n++
    bucket.r += data[i]
    bucket.g += data[i + 1]
    bucket.b += data[i + 2]
    buckets.set(key, bucket)
  }

  // Az egyes vödrök átlagszíne, a legnagyobb vödrökkel kezdve.
  return [...buckets.values()]
    .sort((a, b) => b.n - a.n)
    .slice(0, count)
    .map((b) => `#${hex(Math.round(b.r / b.n))}${hex(Math.round(b.g / b.n))}${hex(Math.round(b.b / b.n))}`)
}
```

A `>>` és `<<` jeles sor három kis számot (0-tól 7-ig) pakol egyetlen számba, a `Map` kulcsába: a `>> 5` eldobja az alsó 5 bitet (megtartja a felsőt 3), a `<< 6` és a `<< 3` a helyükre csúsztatja őket, a `|` összeragasztja. Nem kell megjegyezned a bitmutatványokat; az ötlet számít: **csoportosíts, számolj, átlagolj**. A `toString(16)` hexadecimálisan írja a számot, ahogy a CSS-színeket is.

A paletta-panel akkor futtatja a kiolvasást, amikor a kijelölt kép változik. `src/components/Palette.jsx`:

```jsx file=src/components/Palette.jsx
import { useEffect, useState } from 'react'
import { extractPalette } from '../palette.js'

const Palette = ({ src, onAdd }) => {
  const [colors, setColors] = useState([])

  useEffect(() => {
    if (!src) return
    let cancelled = false
    extractPalette(src).then((list) => !cancelled && setColors(list))
    return () => {
      cancelled = true
    }
  }, [src])

  return (
    <section className="mood__card">
      <h2 className="mood__heading">Színpaletta a kijelölt képből</h2>
      {!src ? (
        <p className="mood__meta">Kattints egy képre a táblán, hogy kiolvassam a színeit.</p>
      ) : (
        <ul className="mood__colors">
          {colors.map((color) => (
            <li key={color}>
              <button type="button" className="mood__chip" style={{ background: color }} aria-label={`Szín a táblára: ${color}`} onClick={() => onAdd(color)}>
                {color}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default Palette
```

Az `App`-ban a kiválasztott kép a kijelölésből származtatott: `const picked = board.items.find((item) => item.id === selected && item.type === 'image')`, a `<Palette src={picked?.src} onAdd={(color) => pin({ type: 'color', color }, { w: 110, h: 110 })} />` pedig a polc alá kerül (importáld: `import Palette from './components/Palette.jsx'`). Egy chipre kattintva az a szín új színmintaként kitűződik.

### A tábla mentése képként

Az export ugyanaz, mint a rajzolás: csinálj egy canvast a lap méretében, rajzold az elemeket **hátulról előre** (a `z` szerint rendezve), és alakítsd a canvast PNG-vé. A jegyzetek szövegét kézzel kell sorokra törni, mert a canvas nem tördel, a képeket pedig **az `object-fit: cover` szerint kell vágni**, hogy úgy nézzenek ki, mint a táblán. `src/exportBoard.js`:

```js file=src/exportBoard.js
import { loadImage } from './palette.js'
import { BOARD_H, BOARD_W } from './seed.js'

// Egy szöveget egy szélességbe férő sorokra vág.
const wrap = (ctx, text, width) => {
  const lines = []
  let line = ''
  for (const word of text.split(/\s+/)) {
    const test = line ? `${line} ${word}` : word
    if (line && ctx.measureText(test).width > width) {
      lines.push(line)
      line = word
    } else {
      line = test
    }
  }
  if (line) lines.push(line)
  return lines
}

// Az egész táblát egy canvasra rajzolja, hátulról előre, és PNG data URL-ként adja vissza.
export const exportBoard = async (items) => {
  const canvas = document.createElement('canvas')
  canvas.width = BOARD_W
  canvas.height = BOARD_H
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#faf6ee'
  ctx.fillRect(0, 0, BOARD_W, BOARD_H)

  for (const item of [...items].sort((a, b) => a.z - b.z)) {
    if (item.type === 'color') {
      ctx.fillStyle = item.color
      ctx.fillRect(item.x, item.y, item.w, item.h)
    } else if (item.type === 'note') {
      ctx.fillStyle = '#fff3a3'
      ctx.fillRect(item.x, item.y, item.w, item.h)
      ctx.fillStyle = '#1c2333'
      ctx.font = '16px system-ui, sans-serif'
      wrap(ctx, item.text, item.w - 20).forEach((line, i) => ctx.fillText(line, item.x + 10, item.y + 28 + i * 22, item.w - 20))
    } else {
      const image = await loadImage(item.src)
      // Mint az object-fit: cover: a kép közepét vágjuk ki, hogy nyújtás nélkül kitöltse a dobozt.
      const scale = Math.max(item.w / image.width, item.h / image.height)
      const sw = item.w / scale
      const sh = item.h / scale
      ctx.drawImage(image, (image.width - sw) / 2, (image.height - sh) / 2, sw, sh, item.x, item.y, item.w, item.h)
    }
  }
  return canvas.toDataURL('image/png')
}
```

A `[...items].sort(…)` egy **másolatot** rendez (egy sima `sort` a valódi listát rendezné át helyben). A `for … of` egy `await`-tel egyenként rajzolja az elemeket, mindegyik kép betöltését megvárva. Az `App` gombja csinál egy linket, a PNG-re irányítja, és rákattint:

```jsx file=src/App.jsx
import { exportBoard } from './exportBoard.js'

const download = async () => {
  const link = document.createElement('a')
  link.href = await exportBoard(board.items)
  link.download = `${board.name}.png`
  link.click()
}

// …a többi gomb mellett:
<button type="button" className="mood__button mood__button--ghost" onClick={download}>
  Mentés képként
</button>
```

:::check Ellenőrzés
A polc pár képet mutat; egy kattintás kitűz egyet. Kattints egy képre a táblán: öt szín jelenik meg alatta; kattints egy színre, és egy színminta kitűződik. A „Mentés képként” letölt egy PNG-t, ami úgy néz ki, mint a táblád, a jegyzetek és a képek a helyes sorrendben. A lecke kész: commitold.
:::

:::try Próbáld ki
Adj a jegyzeteknek színválasztást (négy pasztell gomb, ami egy `tint` mezőt állít), vagy egy visszavonást az utolsó mozgatáshoz (tartsd a régi helyet egy listában). Egy igazi képkereső (Unsplash) és egy link, amivel megoszthatod a táblát másokkal, fiókot, kulcsot és szervert kér, ezért itt kihagyjuk.
:::

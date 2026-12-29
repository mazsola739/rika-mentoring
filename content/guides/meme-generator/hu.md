# Mit építünk?

Egy mémkészítő: választasz egy képet (kész sablont vagy saját fotót), feliratokat írsz rá, állítod a betűtípust, a méretet és a színt, ide-oda húzod a feliratokat, emoji matricákat teszel rá, és az eredményt **képfájlként letöltöd**. Semmi nem
megy sehová: a képet a saját böngésződ rajzolja egy **canvasra**. Erről szól a lecke: rajzolás kóddal (egy kép, majd szöveg körvonallal), a kész rajz visszaalakítása fájllá, és a felhasználó saját gépéről választott fájl beolvasása.

A sablonok a kurzus kamu szerveréről jönnek (`/api/memes`), amitől úgy kérsz adatot, mint egy igazi szervertől. A bennük lévő képek kóddal vannak rajzolva, így nincs mit letölteni vagy licencelni.

:::levels
- Egy sablon választása, és felső meg alsó felirat ráírása, canvasra rajzolva. | kb. 2 óra
- Sablonok a kamu szerverről, saját feltöltött kép, betűtípus, méret és szín, és egy letöltés gomb. | kb. 2 óra
- Feliratok húzása, hozzáadása és törlése, emoji matricák, és a mentett mémek galériája (megosztással, ahol az eszköz tudja). | kb. 2,5 óra
:::

**Jó, ha előtte ismered** (ajánlott, de nem kötelező): állapot és props, `useEffect`, listák megjelenítése és adatbetöltés.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 25-meme-generator/start https://github.com/mazsola739/rika-mentoring.git meme-generator
cd meme-generator
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `meme-generator` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldal a "Meme Generator" címet mutatja. A `src/App.css` kész (osztályok: `meme`, `meme__canvas`, `meme__thumb`, …). A `src/templates.js` három kóddal rajzolt képet tartalmaz (`TEMPLATES`, mindegyik `{ id, name, url }`). A `fakeApi.js`,
`useFetch.js` és `useLocalStorage.js` fájlok a következő szintekhez kellenek.
:::

### Mi az a canvas?

A `<canvas>` egy üres téglalap, amire **kóddal rajzolsz**: képeket, vonalakat, szöveget, színeket. Nem elemekből áll, mint az oldal többi része: ami egyszer ki van rajzolva, az csak színes pixel, és a canvas nem jegyzi meg, hogy "itt egy
felirat van". Bármi módosításhoz **töröld, és rajzold újra az egészet**. A tollat a `canvas.getContext('2d')` adja, és minden rajzparancs (`drawImage`, `fillText`, …) ennek a tollnak a metódusa.

Ez jól illik a Reacthez: az *állapot* (kép, szövegek) az igazság, és egy [[useEffect]] újrarajzolja a canvast, ha valami változik. (Az állapot olyan adat, amire a komponens emlékszik, a `useState` hozza létre; az effekt, a `useEffect`, olyan kód, ami a komponens kirajzolása után fut, és újra, ha a felsorolt értékek változnak.)

### Egy fájl a rajzoláshoz

A rajzolás minden része egy sima fájlba kerül, távol a komponensektől. `src/drawMeme.js`:

```js file=src/drawMeme.js
// Csak rendszerbetűk: nincs betöltendő betűfájl.
export const FONTS = {
  impact: 'Impact, "Arial Black", sans-serif',
}

const WIDTH = 600

// Betölt egy képet; a ráírható <img>-mel teljesül, amint kész.
export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('The picture could not be loaded.'))
    image.src = src
  })
}

function setFont(ctx, layer, font) {
  ctx.font = `bold ${layer.size}px ${font}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
}

// Kirajzolja a képet, majd rá az összes szövegréteget. Az x és y a szélesség és magasság törtrésze (0-tól 1-ig).
export function drawMeme(canvas, image, layers, font) {
  const ratio = image.naturalWidth ? image.naturalHeight / image.naturalWidth : 1
  canvas.width = WIDTH
  canvas.height = Math.round(WIDTH * ratio)
  const ctx = canvas.getContext('2d')
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height)

  ctx.lineJoin = 'round'
  ctx.strokeStyle = '#000'
  for (const layer of layers) {
    setFont(ctx, layer, font)
    ctx.lineWidth = layer.size / 6
    const text = layer.text.toUpperCase()
    const x = layer.x * canvas.width
    const y = layer.y * canvas.height
    ctx.strokeText(text, x, y)
    ctx.fillStyle = layer.color
    ctx.fillText(text, x, y)
  }
}
```

Nézzük végig a részeit:

- Egy képet **be kell tölteni**, mielőtt rajzolhatod, ami egy pillanatig tart, ezért a `loadImage` egy ígéretet (promise) ad vissza, ami akkor teljesül, amikor a kép `onload` eseménye elsül.
- A `canvas.width` és `canvas.height` beállítása egyben **törli** a canvast, és pont ezt akarjuk minden újrarajzolás előtt. A magasság megtartja a kép arányait (`ratio`).
- A `drawImage` az egész canvasra rárajzolja a képet. Aztán minden szöveg*réteg* jön: előbb a `strokeText` (a fekete körvonal, ez van először), aztán a `fillText` (a színes betűk) fölötte. Ez a körvonal teszi olvashatóvá a mémet bármilyen
  háttéren.
- Egy réteg kis [[object]]: `{ text, x, y, size, color }`. A pozíció **törtszám** (a 0,5 a közepe), nem pixel, így bármekkora képen működik.
- A `textAlign = 'center'` és a `textBaseline = 'middle'` miatt az `x` és `y` a szöveg *közepe*.

### Egy sablon két felirattal

A `src/App.jsx` tartja az [[state]]-et: a választott képet, a betöltött képet és két szöveget. A canvast egy [[ref]] éri el. (A ref, a `useRef`-ből, egy doboz, ami az újrarajzolások között megőrzi az értékét; a React ebbe teszi a valódi elemet.) Két effekt van: az egyik betölti a képet, ha a választás változik, a másik rajzol.

```jsx file=src/App.jsx
import { useEffect, useRef, useState } from 'react'
import './App.css'
import { FONTS, drawMeme, loadImage } from './drawMeme.js'
import { TEMPLATES } from './templates.js'

function App() {
  const [picked, setPicked] = useState(TEMPLATES[0].url)
  const [image, setImage] = useState(null)
  const [top, setTop] = useState('When the code works')
  const [bottom, setBottom] = useState('and you do not know why')
  const canvasRef = useRef(null)

  // Betöltjük a képet, ha a választás változik.
  useEffect(() => {
    let ignore = false
    loadImage(picked).then((loaded) => {
      if (!ignore) setImage(loaded)
    })
    return () => {
      ignore = true
    }
  }, [picked])

  // Újrarajzolunk, ha a kép vagy valamelyik szöveg változik.
  useEffect(() => {
    if (!image) return
    const layers = [
      { id: 'top', text: top, x: 0.5, y: 0.1, size: 44, color: '#ffffff' },
      { id: 'bottom', text: bottom, x: 0.5, y: 0.9, size: 44, color: '#ffffff' },
    ]
    drawMeme(canvasRef.current, image, layers, FONTS.impact)
  }, [image, top, bottom])

  return (
    <main className="meme">
      <h1 className="meme__title">Meme Generator</h1>
      <div className="meme__templates">
        {TEMPLATES.map((template) => (
          <button
            key={template.id}
            type="button"
            className={template.url === picked ? 'meme__thumb is-active' : 'meme__thumb'}
            aria-label={template.name}
            aria-pressed={template.url === picked}
            onClick={() => setPicked(template.url)}
          >
            <img src={template.url} alt="" />
          </button>
        ))}
      </div>
      <canvas ref={canvasRef} className="meme__canvas" role="img" aria-label="Meme preview" />
      <label className="meme__field">
        Felső szöveg
        <input className="meme__input" value={top} onChange={(event) => setTop(event.target.value)} />
      </label>
      <label className="meme__field">
        Alsó szöveg
        <input className="meme__input" value={bottom} onChange={(event) => setBottom(event.target.value)} />
      </label>
    </main>
  )
}

export default App
```

Az első effekt `ignore` jelzője a későn érkező válaszok ellen véd: az effekt által visszaadott függvény (takarítás) állítja be, így ha a választás megváltozik, mielőtt az első kép betöltődött volna, a későn érkező válasz nem nyerhet.

:::check Ellenőrzés
Egy színes sablon két fehér, fekete körvonalú felirattal. Gépelj a mezőkbe: a feliratok gépelés közben változnak. Kattints egy másik bélyegképre: a kép cserélődik, a feliratok maradnak. Commitold a kezdő szintet.
:::

:::mistake Gyakori hiba
Semmi nem rajzolódik, és nincs hibaüzenet. A szokásos okok: a canvasra **a kép betöltése előtt** rajzolsz (egy még be nem töltött `<img>` rajzolása semmit nem fest, ezért vár a rajzolás az `image`-re), vagy a rajz lefut, de a canvasnak
**nincs mérete** (a `width` és `height` nélküli canvas 300 × 150; a `drawMeme` mindkettőt beállítja).
:::

## Középső szint {level=2}

### Sablonok a kamu szerverről

A `templates.js` három képe csak a kezdéshez kellett. Az igazi sablonok a `/api/memes`-ről jönnek, a feladatban már benne lévő `useFetch` hookkal: ez betölti a címet, és `data`, `loading`, `error` és `reload` értékeket ad. A válasz `{ results: [{ id, name, url, width, height }] }`. Töröld a
`src/templates.js` fájlt és az importját, a választót pedig tedd komponensbe, `src/components/TemplatePicker.jsx`:

```jsx file=src/components/TemplatePicker.jsx
function TemplatePicker({ templates, selected, onPick }) {
  return (
    <div className="meme__templates">
      {templates.map((template) => (
        <button
          key={template.id}
          type="button"
          className={template.url === selected ? 'meme__thumb is-active' : 'meme__thumb'}
          aria-label={template.name}
          aria-pressed={template.url === selected}
          onClick={() => onPick(template.url)}
        >
          <img src={template.url} alt="" />
        </button>
      ))}
    </div>
  )
}

export default TemplatePicker
```

Az `App`-ban a lista most később érkezik, ezért a *megjelenítendő kép* ez: "amit a felhasználó választott, vagy ha nincs, az első sablon, vagy ha még az sincs, semmi":

```jsx file=src/App.jsx
const { data, loading, error, reload } = useFetch('/api/memes')
const [picked, setPicked] = useState(null) // a választott sablon vagy a feltöltött kép címe

const templates = data?.results ?? []
const url = picked ?? templates[0]?.url ?? null
```

A betöltő effekt most a `picked` helyett az `url`-t használja, és semmit nem csinál, amíg az `null`:

```jsx file=src/App.jsx
useEffect(() => {
  if (!url) return
  let ignore = false
  loadImage(url)
    .then((loaded) => {
      if (ignore) return
      setImage(loaded)
      setProblem('')
    })
    .catch(() => {
      if (!ignore) setProblem('The picture could not be loaded.')
    })
  return () => {
    ignore = true
  }
}, [url])
```

A választó fölött mutasd a kérés betöltés és hiba állapotát (`{loading && …}`, a hibánál egy "Újra" gombbal, ami a `reload`-ot hívja). A `problem` egy új `useState('')`, ami egy megjelenítendő üzenetet tart egy
`<p className="meme__error">`-ban.

:::check Ellenőrzés
Egy pillanat után hat sablon (Surprised Cat, Thinking Robot, …) jelenik meg, és az első ki van rajzolva. Kattints egyre: kirajzolódik. Frissíts párszor: néha lassú a kamu szerver, és a "Loading templates…" látszik.
:::

### Saját kép

Egy fájlválasztó egy `File`-t ad; a rajzoláshoz egy címre van szükséged, amit a böngésző betölthet. A `FileReader.readAsDataURL` beolvassa a fájlt, és egy hosszú szöveget (*data URL*) ad, ami képcímként működik, pont mint a sablonoké:

```jsx file=src/App.jsx
const onFile = (event) => {
  const file = event.target.files[0]
  event.target.value = '' // hogy ugyanaz a fájl újra választható legyen
  if (!file) return
  if (!file.type.startsWith('image/')) return setProblem('That is not an image file.')
  const reader = new FileReader()
  reader.onload = () => setPicked(reader.result)
  reader.readAsDataURL(file)
}

// …a JSX-ben, a választó alatt:
<label className="meme__upload">
  Saját kép feltöltése
  <input type="file" accept="image/*" onChange={onFile} />
</label>
```

Az `accept="image/*"` csak *javasol* képeket a fájlablakban; a `file.type` ellenőrzés az igazi, mert a felhasználó bármit kiválaszthat. A feltöltött kép a `picked`-be kerül, így minden utána következő (betöltés, rajzolás) változtatás nélkül működik.

### Betűtípus, méret és szín

Vedd fel a másik három betűtípust a `drawMeme.js` `FONTS`-ába:

```js file=src/drawMeme.js
// Csak rendszerbetűk: nincs betöltendő betűfájl.
export const FONTS = {
  impact: 'Impact, "Arial Black", sans-serif',
  sans: 'system-ui, sans-serif',
  serif: 'Georgia, serif',
  mono: 'ui-monospace, Consolas, monospace',
}
```

Az `App`-ba pedig három állapotot: `font` (`'impact'`), `size` (44) és `color` (`'#ffffff'`). A rajzoló effekt `layers`-e ezeket használja, és a függőségi lista megnő:

```jsx file=src/App.jsx
useEffect(() => {
  if (!image) return
  const layers = [
    { id: 'top', text: top, x: 0.5, y: 0.1, size, color },
    { id: 'bottom', text: bottom, x: 0.5, y: 0.9, size, color },
  ]
  drawMeme(canvasRef.current, image, layers, FONTS[font])
}, [image, top, bottom, size, color, font])

// …a vezérlők:
<select className="meme__input" value={font} onChange={(event) => setFont(event.target.value)}>
  {Object.keys(FONTS).map((key) => (
    <option key={key} value={key}>{key}</option>
  ))}
</select>
<input type="range" min="16" max="140" value={size} onChange={(event) => setSize(Number(event.target.value))} />
<input type="color" value={color} onChange={(event) => setColor(event.target.value)} />
```

### Letöltés

A canvas képfájllá tudja alakítani magát: a `canvas.toDataURL('image/png')` egy data URL-t ad, a `download` attribútumú `<a>` link pedig rávesz a böngészőt a mentésre. A trükk az, hogy a linket kódból hozod létre, és rákattintasz:

```jsx file=src/App.jsx
const download = () => {
  const link = document.createElement('a')
  link.href = canvasRef.current.toDataURL('image/png')
  link.download = 'meme.png'
  link.click()
}

// …a JSX-ben:
<button type="button" className="meme__button" onClick={download}>Letöltés</button>
```

### Az App.jsx egyben

Így néz ki a `src/App.jsx` a szint végén, a fenti részekkel a helyükön. Ha valahol elakadtál, cseréld le erre az egész fájlt. A `src/templates.js` fájlt ekkor már törölheted.

```jsx file=src/App.jsx
import { useEffect, useRef, useState } from 'react'
import './App.css'
import TemplatePicker from './components/TemplatePicker.jsx'
import { FONTS, drawMeme, loadImage } from './drawMeme.js'
import { useFetch } from './useFetch.js'

function App() {
  const { data, loading, error, reload } = useFetch('/api/memes')
  const [picked, setPicked] = useState(null) // a választott sablon vagy a feltöltött kép címe
  const [image, setImage] = useState(null)
  const [top, setTop] = useState('When the code works')
  const [bottom, setBottom] = useState('and you do not know why')
  const [font, setFont] = useState('impact')
  const [size, setSize] = useState(44)
  const [color, setColor] = useState('#ffffff')
  const [problem, setProblem] = useState('')
  const canvasRef = useRef(null)

  const templates = data?.results ?? []
  const url = picked ?? templates[0]?.url ?? null

  // Betöltjük a képet, ha a címe változik.
  useEffect(() => {
    if (!url) return
    let ignore = false
    loadImage(url)
      .then((loaded) => {
        if (ignore) return
        setImage(loaded)
        setProblem('')
      })
      .catch(() => {
        if (!ignore) setProblem('The picture could not be loaded.')
      })
    return () => {
      ignore = true
    }
  }, [url])

  // Újrarajzolunk, ha valami változik.
  useEffect(() => {
    if (!image) return
    const layers = [
      { id: 'top', text: top, x: 0.5, y: 0.1, size, color },
      { id: 'bottom', text: bottom, x: 0.5, y: 0.9, size, color },
    ]
    drawMeme(canvasRef.current, image, layers, FONTS[font])
  }, [image, top, bottom, size, color, font])

  const onFile = (event) => {
    const file = event.target.files[0]
    event.target.value = '' // hogy ugyanaz a fájl újra választható legyen
    if (!file) return
    if (!file.type.startsWith('image/')) return setProblem('That is not an image file.')
    const reader = new FileReader()
    reader.onload = () => setPicked(reader.result)
    reader.readAsDataURL(file)
  }

  const download = () => {
    const link = document.createElement('a')
    link.href = canvasRef.current.toDataURL('image/png')
    link.download = 'meme.png'
    link.click()
  }

  return (
    <main className="meme">
      <h1 className="meme__title">Meme Generator</h1>
      {loading && <p className="meme__status">Sablonok betöltése…</p>}
      {error && (
        <p className="meme__error">
          {error}{' '}
          <button type="button" className="meme__button meme__button--ghost" onClick={reload}>
            Újra
          </button>
        </p>
      )}
      <TemplatePicker templates={templates} selected={url} onPick={setPicked} />
      <label className="meme__upload">
        Saját kép feltöltése
        <input type="file" accept="image/*" onChange={onFile} />
      </label>
      {problem && <p className="meme__error">{problem}</p>}
      <canvas ref={canvasRef} className="meme__canvas" role="img" aria-label="Meme preview" />
      <label className="meme__field">
        Felső szöveg
        <input className="meme__input" value={top} onChange={(event) => setTop(event.target.value)} />
      </label>
      <label className="meme__field">
        Alsó szöveg
        <input className="meme__input" value={bottom} onChange={(event) => setBottom(event.target.value)} />
      </label>
      <select className="meme__input" value={font} onChange={(event) => setFont(event.target.value)}>
        {Object.keys(FONTS).map((key) => (
          <option key={key} value={key}>{key}</option>
        ))}
      </select>
      <input type="range" min="16" max="140" value={size} onChange={(event) => setSize(Number(event.target.value))} />
      <input type="color" value={color} onChange={(event) => setColor(event.target.value)} />
      <button type="button" className="meme__button" onClick={download}>Letöltés</button>
    </main>
  )
}

export default App
```

:::check Ellenőrzés
Válassz egy sablont, változtasd a feliratokat, a betűtípust, a méretet és a színt: a kép minden változást követ. Tölts fel egy fotót a gépedről: kirajzolódik, a feliratokkal rajta (a canvas a fotó arányait veszi fel). Nyomd meg a Letöltést: egy
`meme.png` érkezik a letöltéseidbe, és pontosan azt mutatja, ami a képernyőn van. Tölts fel egy szövegfájlt: "That is not an image file." Commitold a középső szintet.
:::

:::mistake Gyakori hiba
"Tainted canvas" hiba letöltéskor (`SecurityError`). Az a canvas, amire **másik weboldalról** származó képet rajzoltál, nem hajlandó exportálni, hogy az oldalak ne lophassák el a pixeleket, amiket nem láthatnának. A saját oldaladról való képek, a data URL-ek és a felhasználó választotta fájlok
biztonságosak, ez is egy ok, amiért a sablonok itt kóddal vannak rajzolva. Más szerverekről jövő igazi fotókhoz a szervernek engednie kell (`crossOrigin`).
:::

## Haladó szint {level=3}

### Több felirat, amit húzhatsz

Két rögzített felirat korlátoz. Legyenek maguk a rétegek az állapot: egy [[array]] `{ id, text, x, y, size, color }` elemekből, a két felirattal indulva. A különálló `top`, `bottom`, `size` és `color` állapotokat ez váltja le. Az `id` az, amivel megtalálunk egy réteget, amikor
módosítjuk:

```jsx file=src/App.jsx
const [layers, setLayers] = useState([
  { id: 'top', text: 'When the code works', x: 0.5, y: 0.1, size: 44, color: '#ffffff' },
  { id: 'bottom', text: 'and you do not know why', x: 0.5, y: 0.9, size: 44, color: '#ffffff' },
])

const updateLayer = (id, changes) => setLayers(layers.map((layer) => (layer.id === id ? { ...layer, ...changes } : layer)))
const removeLayer = (id) => setLayers(layers.filter((layer) => layer.id !== id))
const addLayer = (text, size) => setLayers([...layers, { id: crypto.randomUUID(), text, x: 0.5, y: 0.5, size, color: '#ffffff' }])
```

Az `updateLayer` a szokásos "módosíts egy elemet a listában" lépés: `map`-pel végigmész a listán, és a megfelelő azonosítójúnál a **másolatot** adod vissza a változások [[spread]]-jével. A rajzoló effekt most csak a `layers`-t adja tovább, a
függőségei `[image, layers, font]`.

A szerkesztő rétegenként egy sor: szöveg, méret, szín és egy törlés gomb. `src/components/LayerEditor.jsx`:

```jsx file=src/components/LayerEditor.jsx
function LayerEditor({ layers, onChange, onRemove }) {
  return (
    <ul className="meme__layers">
      {layers.map((layer) => (
        <li key={layer.id} className="meme__layer">
          <input
            className="meme__input"
            value={layer.text}
            aria-label="Szöveg"
            onChange={(event) => onChange(layer.id, { text: event.target.value })}
          />
          <input
            type="range"
            min="16"
            max="140"
            value={layer.size}
            aria-label="Méret"
            onChange={(event) => onChange(layer.id, { size: Number(event.target.value) })}
          />
          <input
            type="color"
            value={layer.color}
            aria-label="Szín"
            onChange={(event) => onChange(layer.id, { color: event.target.value })}
          />
          <button type="button" className="meme__button meme__button--ghost" aria-label="Törlés" onClick={() => onRemove(layer.id)}>
            ×
          </button>
        </li>
      ))}
    </ul>
  )
}

export default LayerEditor
```

Jelenítsd meg a `<LayerEditor layers={layers} onChange={updateLayer} onRemove={removeLayer} />`-t a canvas alatt, plusz egy "Új felirat" gombot: `onClick={() => addLayer('New text', 44)}`. És egy sor matricát: az emoji is csak szöveg, így egy matrica egy olyan réteg,
aminek az emoji a szövege, és nagy a mérete:

```jsx file=src/App.jsx
const STICKERS = ['😀', '🔥', '💯', '🚀', '👍', '🎉']

// …a JSX-ben:
<div className="meme__row">
  {STICKERS.map((sticker) => (
    <button key={sticker} type="button" className="meme__sticker" onClick={() => addLayer(sticker, 90)}>
      {sticker}
    </button>
  ))}
</div>
```

Egy új réteg a kép közepén jelenik meg, legfelül. Most jön a mozgatása.

### Húzás

A húzáshoz két dolog kell: megtalálni, **melyik réteg** van a mutató alatt, és mozgatni, ahogy a mutató mozog. Az első egy függvény a `drawMeme.js`-be, mert ugyanazt a mérést használja, mint a rajzolás. A `measureText` megmondja, milyen széles egy szöveg az aktuális betűtípussal:

```js file=src/drawMeme.js
// Melyik réteg van az (fx, fy) pont alatt, ami a canvas törtrészeiként van megadva? A legfelső, vagy null.
export function hitLayer(canvas, layers, font, fx, fy) {
  const ctx = canvas.getContext('2d')
  for (let i = layers.length - 1; i >= 0; i--) {
    const layer = layers[i]
    setFont(ctx, layer, font)
    const halfWidth = ctx.measureText(layer.text.toUpperCase()).width / 2
    const halfHeight = layer.size / 2
    const dx = Math.abs(fx - layer.x) * canvas.width
    const dy = Math.abs(fy - layer.y) * canvas.height
    if (dx <= halfWidth && dy <= halfHeight) return layer.id
  }
  return null
}
```

A rétegeket az **utolsótól** (legfelül van kirajzolva) az elsőig nézi, így az, amit látsz, az, amit megfogsz. Aztán jön a három pointer esemény a canvason. A *pointer* események az egeret, az ujjat és a tollat ugyanazzal a kóddal kezelik. A `setPointerCapture` akkor is a canvasnak küldi az
eseményeket, ha húzás közben a mutató elhagyja. Hogy melyik réteget húzzuk, azt nem kell kirajzolni a képernyőre, ezért [[ref]]-ben él, nem állapotban:

```jsx file=src/App.jsx
const dragging = useRef(null) // a húzott réteg azonosítója

// Hol van a mutató a canvason, a szélesség és magasság törtrészeiként (0-tól 1-ig)?
const fractions = (event) => {
  const box = canvasRef.current.getBoundingClientRect()
  return [(event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height]
}
const onPointerDown = (event) => {
  const [fx, fy] = fractions(event)
  const id = hitLayer(canvasRef.current, layers, FONTS[font], fx, fy)
  if (!id) return
  dragging.current = id
  event.currentTarget.setPointerCapture(event.pointerId)
}
const onPointerMove = (event) => {
  if (!dragging.current) return
  const [fx, fy] = fractions(event)
  updateLayer(dragging.current, { x: Math.min(1, Math.max(0, fx)), y: Math.min(1, Math.max(0, fy)) })
}
const onPointerUp = () => {
  dragging.current = null
}

// …a canvason:
<canvas ref={canvasRef} className="meme__canvas" onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} />
```

A canvas az oldal szélességében látszik, de 600 pixelen van rajzolva, ezért a mutató helyét a canvas *megjelenített* méretével osztjuk (`getBoundingClientRect`): az eredmény egy törtszám, pont olyan, mint az `x` és az `y`. A `Math.min`/`Math.max`
megakadályozza, hogy a szöveget kihúzd a képből. A CSS `touch-action: none`-t ad a canvasnak, különben az ujjal húzás az oldalt görgetné.

:::check Ellenőrzés
Húzd a felső feliratot a kép közepére, az alsót a tetejére: követik a mutatót (és egy ujjat a telefonon). Kattints az "Új felirat"-ra, majd a 🔥-re: mindkettő középen jelenik meg; húzd őket, ahová akarod, és az emojit a csúszkával tedd nagyobbá.
A × töröl egy réteget. A kép üres részére nyomni nem csinál semmit.
:::

### Mentett mémek galériája

A "Mentés a galériába" egy kis másolatot tart a böngészőben. A `toDataURL('image/jpeg', 0.8)` kisebb fájlt ad, mint a PNG (a 0,8 a minőség), és ez számít, mert a `localStorage` csak néhány megabájtot tárol. A listát az
`useLocalStorage` hook tartja, amit a feladat már tartalmaz (olyan, mint a `useState`, de az érték megmarad a böngészőben), a legújabb elöl és **tizenkettőre korlátozva**:

```jsx file=src/App.jsx
const [gallery, setGallery] = useLocalStorage('meme-gallery', [])

const save = () => {
  const saved = { id: crypto.randomUUID(), url: canvasRef.current.toDataURL('image/jpeg', 0.8) }
  setGallery([saved, ...gallery].slice(0, 12))
}
```

A galéria egy kis komponens, `src/components/Gallery.jsx`, mindegyikhez egy letöltő linkkel (a data URL működik az `href`-ben a `download` attribútummal) és egy törlés gombbal:

```jsx file=src/components/Gallery.jsx
function Gallery({ items, onRemove }) {
  if (items.length === 0) return <p className="meme__status">Még nincs mentett mémed.</p>
  return (
    <ul className="meme__gallery">
      {items.map((item) => (
        <li key={item.id}>
          <img src={item.url} alt="Mentett mém" />
          <div className="meme__row">
            <a className="meme__button meme__button--ghost" href={item.url} download="meme.jpg">
              Letöltés
            </a>
            <button type="button" className="meme__button meme__button--ghost" aria-label="Törlés" onClick={() => onRemove(item.id)}>
              ×
            </button>
          </div>
        </li>
      ))}
    </ul>
  )
}

export default Gallery
```

A gombok alatt: `<Gallery items={gallery} onRemove={(id) => setGallery(gallery.filter((item) => item.id !== id))} />`.

### Megosztás

A telefonok (és néhány számítógép) a **Web Share API**-val át tudnak adni egy fájlt más appoknak. Nem érhető el mindenhol, ezért a gomb csak akkor látszik, ha a böngésző tudja, és a megosztás fájlt kér ugyanúgy, ahogy a letöltés:

```jsx file=src/App.jsx
const share = async () => {
  const blob = await new Promise((resolve) => canvasRef.current.toBlob(resolve, 'image/png'))
  const file = new File([blob], 'meme.png', { type: 'image/png' })
  if (!navigator.canShare({ files: [file] })) return setProblem('Sharing is not available on this device.')
  navigator.share({ files: [file] }).catch(() => {}) // a megosztó ablak bezárása hibának számít: figyelmen kívül hagyjuk
}

// …a JSX-ben:
{typeof navigator.canShare === 'function' && (
  <button type="button" className="meme__button meme__button--ghost" onClick={share}>Megosztás</button>
)}
```

### Az App.jsx egyben

A `src/App.jsx` a lecke végén, minden résszel a helyén. A `top`, `bottom`, `size` és `color` állapot és a két régi felirat-mező eltűnt: a helyükre a `LayerEditor` került.

```jsx file=src/App.jsx
import { useEffect, useRef, useState } from 'react'
import './App.css'
import Gallery from './components/Gallery.jsx'
import LayerEditor from './components/LayerEditor.jsx'
import TemplatePicker from './components/TemplatePicker.jsx'
import { FONTS, drawMeme, hitLayer, loadImage } from './drawMeme.js'
import { useFetch } from './useFetch.js'
import { useLocalStorage } from './useLocalStorage.js'

const STICKERS = ['😀', '🔥', '💯', '🚀', '👍', '🎉']

function App() {
  const { data, loading, error, reload } = useFetch('/api/memes')
  const [picked, setPicked] = useState(null) // a választott sablon vagy a feltöltött kép címe
  const [image, setImage] = useState(null)
  const [layers, setLayers] = useState([
    { id: 'top', text: 'When the code works', x: 0.5, y: 0.1, size: 44, color: '#ffffff' },
    { id: 'bottom', text: 'and you do not know why', x: 0.5, y: 0.9, size: 44, color: '#ffffff' },
  ])
  const [font, setFont] = useState('impact')
  const [problem, setProblem] = useState('')
  const [gallery, setGallery] = useLocalStorage('meme-gallery', [])
  const canvasRef = useRef(null)
  const dragging = useRef(null) // a húzott réteg azonosítója

  const templates = data?.results ?? []
  const url = picked ?? templates[0]?.url ?? null

  // Betöltjük a képet, ha a címe változik.
  useEffect(() => {
    if (!url) return
    let ignore = false
    loadImage(url)
      .then((loaded) => {
        if (ignore) return
        setImage(loaded)
        setProblem('')
      })
      .catch(() => {
        if (!ignore) setProblem('The picture could not be loaded.')
      })
    return () => {
      ignore = true
    }
  }, [url])

  // Újrarajzolunk, ha valami változik.
  useEffect(() => {
    if (image) drawMeme(canvasRef.current, image, layers, FONTS[font])
  }, [image, layers, font])

  const updateLayer = (id, changes) => setLayers(layers.map((layer) => (layer.id === id ? { ...layer, ...changes } : layer)))
  const removeLayer = (id) => setLayers(layers.filter((layer) => layer.id !== id))
  const addLayer = (text, size) => setLayers([...layers, { id: crypto.randomUUID(), text, x: 0.5, y: 0.5, size, color: '#ffffff' }])

  const onFile = (event) => {
    const file = event.target.files[0]
    event.target.value = '' // hogy ugyanaz a fájl újra választható legyen
    if (!file) return
    if (!file.type.startsWith('image/')) return setProblem('That is not an image file.')
    const reader = new FileReader()
    reader.onload = () => setPicked(reader.result)
    reader.readAsDataURL(file)
  }

  // Hol van a mutató a canvason, törtrészben (0-tól 1-ig)?
  const fractions = (event) => {
    const box = canvasRef.current.getBoundingClientRect()
    return [(event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height]
  }
  const onPointerDown = (event) => {
    const [fx, fy] = fractions(event)
    const id = hitLayer(canvasRef.current, layers, FONTS[font], fx, fy)
    if (!id) return
    dragging.current = id
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  const onPointerMove = (event) => {
    if (!dragging.current) return
    const [fx, fy] = fractions(event)
    updateLayer(dragging.current, { x: Math.min(1, Math.max(0, fx)), y: Math.min(1, Math.max(0, fy)) })
  }
  const onPointerUp = () => {
    dragging.current = null
  }

  const download = () => {
    const link = document.createElement('a')
    link.href = canvasRef.current.toDataURL('image/png')
    link.download = 'meme.png'
    link.click()
  }
  const save = () => {
    const saved = { id: crypto.randomUUID(), url: canvasRef.current.toDataURL('image/jpeg', 0.8) }
    setGallery([saved, ...gallery].slice(0, 12))
  }
  const share = async () => {
    const blob = await new Promise((resolve) => canvasRef.current.toBlob(resolve, 'image/png'))
    const file = new File([blob], 'meme.png', { type: 'image/png' })
    if (!navigator.canShare({ files: [file] })) return setProblem('Sharing is not available on this device.')
    navigator.share({ files: [file] }).catch(() => {}) // a megosztó ablak bezárása hibának számít: figyelmen kívül hagyjuk
  }

  return (
    <main className="meme">
      <h1 className="meme__title">Meme Generator</h1>
      {loading && <p className="meme__status">Sablonok betöltése…</p>}
      {error && (
        <p className="meme__error">
          {error}{' '}
          <button type="button" className="meme__button meme__button--ghost" onClick={reload}>
            Újra
          </button>
        </p>
      )}
      <TemplatePicker templates={templates} selected={url} onPick={setPicked} />
      <label className="meme__upload">
        Saját kép feltöltése
        <input type="file" accept="image/*" onChange={onFile} />
      </label>
      {problem && <p className="meme__error">{problem}</p>}
      <canvas
        ref={canvasRef}
        className="meme__canvas"
        role="img"
        aria-label="Meme preview"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
      />
      <LayerEditor layers={layers} onChange={updateLayer} onRemove={removeLayer} />
      <select className="meme__input" value={font} onChange={(event) => setFont(event.target.value)}>
        {Object.keys(FONTS).map((key) => (
          <option key={key} value={key}>{key}</option>
        ))}
      </select>
      <div className="meme__row">
        <button type="button" className="meme__button meme__button--ghost" onClick={() => addLayer('Új felirat', 44)}>
          Új felirat
        </button>
        {STICKERS.map((sticker) => (
          <button key={sticker} type="button" className="meme__sticker" onClick={() => addLayer(sticker, 90)}>
            {sticker}
          </button>
        ))}
      </div>
      <div className="meme__row">
        <button type="button" className="meme__button" onClick={download}>Letöltés</button>
        <button type="button" className="meme__button meme__button--ghost" onClick={save}>Mentés a galériába</button>
        {typeof navigator.canShare === 'function' && (
          <button type="button" className="meme__button meme__button--ghost" onClick={share}>Megosztás</button>
        )}
      </div>
      <Gallery items={gallery} onRemove={(id) => setGallery(gallery.filter((item) => item.id !== id))} />
    </main>
  )
}

export default App
```

:::check Ellenőrzés
A "Mentés a galériába" egy kis másolatot tesz a galériába, a legújabb elöl. Frissíts: a galéria megvan. A galéria Letöltése egy `.jpg`-t ment; a × töröl. Tizenkét mentés után a legrégebbi kiesik. A Megosztás gomb csak ott látszik, ahol a böngésző támogatja.
:::

:::mistake Gyakori hiba
A feliratok ugrálnak, vagy a húzás az első mozdulat után "megakad". Általában az `updateLayer` rossz azonosítót kap, vagy a húzás állapotát `useState`-ben tartottad (minden mozdulat újrarenderel, és egy régi értéket olvasol). Az azonosítót ref-ben tartsd, a pozíciókat pedig mindig a
canvas *megjelenített* dobozából számold, sosem a 600 pixeles rajzméretből.
:::

:::try Próbáld ki
**Forgatás, és egy igazi back end.** Egy rétegnek lehetne `angle` szöge: a `drawMeme`-ben `ctx.save()` után `ctx.translate(x, y)`, `ctx.rotate(angle)`, rajzolás a `0, 0` pontra, majd `ctx.restore()`; a szerkesztőben egy csúszka állítja. Egy olyan galériához, amit mások is látnak, a
mentett képeket egy szerverre **töltenéd fel** (egy `POST` a fájllal) a `localStorage` helyett, a galéria pedig egy `GET`-ből jönne, ahogy a bejegyzéseket kezelő appok csinálják.
:::

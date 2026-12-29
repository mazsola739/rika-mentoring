# Mit építünk?

Egy rajzolóprogram: egy fehér lap, amire egérrel, ujjal vagy tollal rajzolsz, színekkel, ecsetmérettel, radírral, **visszavonással**, alakzatokkal és egy gombbal, ami képként elmenti a rajzod. Ebben a leckében találkozik a **Canvas API** és a **pointer események**: az
egér, az érintőképernyő és a toll ugyanazokon az eseményeken át jelent, így egy kód mindháromnak megfelel. A visszavonás a kép **pillanatfelvételeinek** egy veremben tartásával működik.

:::levels
- Rajzolás a mutatóval és színválasztás. | kb. 1,5 óra
- Ecsetméret, radír, visszavonás és a rajz mentése PNG-fájlként. | kb. 2 óra
- Újra, vonalak, téglalapok és ellipszisek élő előnézettel, és tollnyomás. | kb. 1,5 óra
:::

**Jó, ha ismered (ajánlott, de nem kötelező):** komponensek, állapot, `useRef`, `useEffect`, a canvas. Mindegyiket röviden elmagyarázzuk, ahol előkerül.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 35-drawing/start https://github.com/mazsola739/rika-mentoring.git drawing
cd drawing
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `drawing` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldal a „Drawing App” címet mutatja. A `src/App.css` kész (osztályok: `paint`, `paint__canvas`, `paint__swatch`, `paint__tool`, …). Más nem kell: se képek, se könyvtárak.
:::

### Egy canvas, amire rajzolunk

A `<canvas>` egy üres téglalap, amire a 2D **környezetén** át parancsokkal festünk, az elemet pedig egy [[ref]]-fel érjük el (`useRef`: egy doboz, aminek a `.current`-je a rajzolások között ugyanaz marad). A canvasnak van felbontása (`width` és `height` a saját pixeleiben) és mérete az oldalon (a CSS kitölti vele a szélességet): ha a kettő eltér, a
pozíciókat át kell váltani, amit mindjárt megteszünk. Egy új canvas **átlátszó**, ezért először fehérre festjük, ami a mentett képet is fehérré teszi áttetsző helyett:

```jsx file=src/App.jsx
import { useEffect, useRef } from 'react'
import './App.css'

const WIDTH = 600
const HEIGHT = 400

const App = () => {
  const canvasRef = useRef(null)

  useEffect(() => {
    const ctx = canvasRef.current.getContext('2d')
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, WIDTH, HEIGHT)
  }, [])

  return (
    <main className="paint">
      <h1 className="paint__title">Rajzolóprogram</h1>
      <canvas ref={canvasRef} className="paint__canvas" width={WIDTH} height={HEIGHT} />
    </main>
  )
}

export default App
```

A `const App = () => { … }` nyílfüggvényként írt komponens (ugyanaz, mint a `function App() { … }`), a `useEffect(…, [])` pedig egyszer fut le, miután a canvas az oldalra került.

### Pointer események

A **pointer események** (`onPointerDown`, `onPointerMove`, `onPointerUp`) az egér, az érintés és a toll egy közös eseménycsaládja. Egy vonás: lenyomás, mozgatás lenyomva, felemelés. Amíg egy vonás tart, megjegyezzük, hol volt az utolsó pont, egy refben (az oldalnak nem kell
emiatt újrarajzolódnia). Minden kis mozdulat egy rövid vonalat húz az utolsó ponttól az újig, a sok rövid vonal pedig görbének látszik:

```jsx file=src/App.jsx
const stroke = useRef(null) // a most húzott vonás: az utolsó pontja, vagy null, ha nincs lenyomott mutató

// A mutató oldalbeli helyéből a canvasbeli hely (a canvast a CSS átméretezi).
const point = (event) => {
  const rect = canvasRef.current.getBoundingClientRect()
  return { x: ((event.clientX - rect.left) * WIDTH) / rect.width, y: ((event.clientY - rect.top) * HEIGHT) / rect.height }
}

const onPointerDown = (event) => {
  event.currentTarget.setPointerCapture(event.pointerId)
  const here = point(event)
  stroke.current = { last: here }
  const ctx = canvasRef.current.getContext('2d')
  ctx.lineCap = 'round'
  ctx.strokeStyle = '#1c2333'
  ctx.lineWidth = 6
  ctx.beginPath()
  ctx.moveTo(here.x, here.y)
  ctx.lineTo(here.x + 0.01, here.y) // egy mozgás nélküli kattintás pontot hagy
  ctx.stroke()
}

const onPointerMove = (event) => {
  if (!stroke.current) return
  const here = point(event)
  const ctx = canvasRef.current.getContext('2d')
  ctx.beginPath()
  ctx.moveTo(stroke.current.last.x, stroke.current.last.y)
  ctx.lineTo(here.x, here.y)
  ctx.stroke()
  stroke.current.last = here
}

const onPointerUp = () => {
  stroke.current = null
}

// …a canvas elemen:
// onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}
```

A `getBoundingClientRect()` megmondja, hol van a canvas az oldalon, és mekkora *a képernyőn*; a `WIDTH / rect.width` arány a képernyőbeli helyet a canvas saját pixeleire váltja. A `setPointerCapture` miatt a canvas akkor is kapja a mozgásokat, amikor az ujj elhagyja, így egy
vonás nem szakad meg a szélén. Az `onPointerCancel` véget vet a vonásnak, ha a böngésző elveszi az érintést (például görgetéshez). A CSS (`touch-action: none`) már megmondja a böngészőnek, hogy ne görgessen, amikor egy ujj mozog a canvason. Egy vonalat a `beginPath`, `moveTo`, `lineTo` és `stroke` rajzol:
előbb leírjuk az útvonalat, aztán kifestjük.

:::check Ellenőrzés
Rajzolj a fehér lapon egérrel: egy sima vonal követ. Kattints egyet mozgás nélkül: egy pont. Egy érintőképernyőn (vagy a böngésző eszközmódjában, ++F12++) az ujj is rajzol, és az oldal nem görget.
:::

### Szín választása

A szín [[állapot|state]] (`useState`: egy érték, amit a React megjegyez; ha beállítod, újrarajzol), egy sor kerek gomb választja, a rajzolás pedig olvassa. Add hozzá a színek listáját és a mintákat:

```jsx file=src/App.jsx
import { useState } from 'react'

const COLORS = ['#1c2333', '#f70677', '#fd7701', '#feb800', '#017b6b', '#0197d8', '#9a03b7']

// …az App-ban:
const [color, setColor] = useState(COLORS[0])

// …az onPointerDown-ban: ctx.strokeStyle = color

// …a JSX-ben, a canvas fölött:
<div className="paint__swatches" role="group" aria-label="Szín">
  {COLORS.map((value) => (
    <button
      key={value}
      type="button"
      className={color === value ? 'paint__swatch is-active' : 'paint__swatch'}
      style={{ background: value }}
      aria-label={value}
      aria-pressed={color === value}
      onClick={() => setColor(value)}
    />
  ))}
</div>
```

Állítsd be a színt az `onPointerMove`-ban is (`ctx.strokeStyle = color`): a környezet magától nem felejt, de egy rajzoló függvény mondja meg, mivel rajzol. A kezdő szint kész: commitold.

:::mistake Gyakori hiba
Az `event.offsetX` használata a pozícióhoz, és más méretben rajzolás, mint amekkorának a canvas látszik. A vonal ilyenkor a mutatótól távol jelenik meg. Mindig váltsd át a képernyőbeli helyet canvas pixelekre, ahogy a `point` teszi.
:::

## Közép szint {level=2}

### Egy hely a tollnak

Az ecset, a radír és (később) az alakzatok mind ugyanazokat állítják a környezeten. Csinálj rá egy függvényt, és használd mindkét kezelőben a mostani sorok helyett. A radír egyszerűen egy ecset, ami **fehérrel** fest, kétszer vastagabban:

```jsx file=src/App.jsx
const [size, setSize] = useState(6)
const [tool, setTool] = useState('brush')

const context = () => canvasRef.current.getContext('2d', { willReadFrequently: true })

// A környezet, az aktuális eszközhöz beállítva.
const pen = () => {
  const ctx = context()
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.strokeStyle = tool === 'eraser' ? '#fff' : color
  ctx.lineWidth = tool === 'eraser' ? size * 2 : size
  return ctx
}
```

A `willReadFrequently: true` egy tipp a következő visszavonáshoz, ami gyakran olvas pixeleket. A kezelőkben írd a `const ctx = pen()` sort a `lineCap`, `strokeStyle` és `lineWidth` beállító sorok helyett. A vezérlők, egy csúszka és két eszközgomb:

```jsx file=src/App.jsx
<div className="paint__toolbar">
  <label className="paint__size">
    Méret
    <input type="range" min="1" max="40" value={size} onChange={(event) => setSize(Number(event.target.value))} />
  </label>
  {['brush', 'eraser'].map((name) => (
    <button key={name} type="button" className={tool === name ? 'paint__tool is-active' : 'paint__tool'} aria-pressed={tool === name} onClick={() => setTool(name)}>
      {name === 'brush' ? 'Ecset' : 'Radír'}
    </button>
  ))}
</div>
```

### Visszavonás: pillanatfelvételek verme

A legegyszerűbb őszinte visszavonás: minden vonás **előtt** másolatot készítünk az összes pixelről (`getImageData`), és egy **verembe** tesszük. A visszavonás leveszi a legújabb másolatot a veremről, és visszafesti (`putImageData`). A verem egy tömb, amihez csak a végén
adsz és veszel el: `push` és `pop`. A verem egy ref, mert a képek nem olyasmi, amit az oldalon rajzolni kell; egy kis állapot csak azt mondja meg a Visszavonás gombnak, hogy engedélyezett legyen-e:

```jsx file=src/App.jsx
const undoStack = useRef([]) // a korábbi képek (ImageData), a legújabb a végén
const [undoCount, setUndoCount] = useState(0) // csak hogy a gomb tudja, mikor legyen letiltva

// …az onPointerDown elején:
const snapshot = context().getImageData(0, 0, WIDTH, HEIGHT)
undoStack.current = [...undoStack.current.slice(-29), snapshot] // az utolsó 30 képet tartjuk meg
setUndoCount(undoStack.current.length)

const undo = () => {
  const previous = undoStack.current.pop()
  if (!previous) return
  context().putImageData(previous, 0, 0)
  setUndoCount(undoStack.current.length)
}

// …a JSX-ben:
<button type="button" className="paint__tool" disabled={undoCount === 0} onClick={undo}>
  Visszavonás
</button>
```

A `slice(-29)` legfeljebb 29 régi képet tart meg, az újjal együtt 30: egy kép 600 × 400 × 4 bájt (kb. 1 MB), ezért a verem nem nőhet vég nélkül. A „törlés” gomb is visszavonható művelet: pillanatfelvételt tesz a verembe, aztán újra fehérre festi a hátteret:

```jsx file=src/App.jsx
const clear = () => {
  undoStack.current.push(context().getImageData(0, 0, WIDTH, HEIGHT))
  setUndoCount(undoStack.current.length)
  const ctx = context()
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, WIDTH, HEIGHT)
}
// …a JSX-ben, a Visszavonás mellett:
<button type="button" className="paint__tool" onClick={clear}>
  Törlés
</button>
```

### A rajz mentése

A `toDataURL('image/png')` a canvasból egy hosszú szöveget csinál, ami a PNG-fájl. Egy `download` névvel ellátott hivatkozás, kódból megkattintva, elmenteti a böngészővel:

```jsx file=src/App.jsx
const save = () => {
  const link = document.createElement('a')
  link.href = canvasRef.current.toDataURL('image/png')
  link.download = 'drawing.png'
  link.click()
}

// …a JSX-ben:
<button type="button" className="paint__button" onClick={save}>
  Mentés képként
</button>
```

:::check Ellenőrzés
Rajzolj valamit, válts színt és méretet, radírozz egy kicsit. A Visszavonás egyenként lép vissza a vonásokon, és letiltódik, ha nincs mit. A „Törlés” kiüríti a lapot, a Visszavonás pedig visszahozza. A „Mentés képként” letölti a `drawing.png`-t
fehér háttérrel. A középső szint kész: commitold.
:::

## Haladó szint {level=3}

### Újra

Amikor visszavonsz, az elhagyott kép nem veszhet el: egy második verembe kerül, az **újra** verembe. Az újra a visszavonás tükörképe. Minden új vonás kiüríti az újra vermet (a visszavont jövő eltűnik, ha mást rajzolsz), és minden művelet mindkét számot frissíti a gomboknak:

```jsx file=src/App.jsx
const redoStack = useRef([])
const [steps, setSteps] = useState({ undo: 0, redo: 0 })
const countSteps = () => setSteps({ undo: undoStack.current.length, redo: redoStack.current.length })

const undo = () => {
  const previous = undoStack.current.pop()
  if (!previous) return
  redoStack.current.push(context().getImageData(0, 0, WIDTH, HEIGHT)) // az aktuális kép az újra verembe megy
  context().putImageData(previous, 0, 0)
  countSteps()
}

const redo = () => {
  const next = redoStack.current.pop()
  if (!next) return
  undoStack.current.push(context().getImageData(0, 0, WIDTH, HEIGHT))
  context().putImageData(next, 0, 0)
  countSteps()
}

// …az onPointerDown-ban, ahol a pillanatfelvételt tesszük, és a clear-ben is: redoStack.current = []
```

Cseréld az `undoCount`-ot a `steps`-re (`disabled={steps.undo === 0}`, és egy második gomb az újrához `steps.redo === 0`-val), és hívd a `countSteps()`-et ott, ahol a `setUndoCount` volt.

### Vonalak, téglalapok és ellipszisek

Egy alakzatot **húzás közben** rajzolunk, így látod növekedni, és a végleges marad. A trükk: lenyomáskor megtartjuk a pillanatfelvételt (`stroke.current = { start, last, snapshot }`); minden mozgásnál **előbb visszafestjük a pillanatfelvételt**, aztán rajzoljuk az alakzatot a
kezdőponttól az aktuálisig. Az előző alakzat eltűnik, mert a kép visszaállt. Bővítsd a kezelőket:

```jsx file=src/App.jsx
// …az onPointerDown-ban, a stroke.current = { last: here } helyett:
const start = point(event)
stroke.current = { start, last: start, snapshot }
// és az első pontot csak akkor rajzold, ha az eszköz 'brush' vagy 'eraser'

const onPointerMove = (event) => {
  if (!stroke.current) return
  const { start, last, snapshot } = stroke.current
  const here = point(event)
  const ctx = pen()
  if (tool === 'brush' || tool === 'eraser') {
    ctx.beginPath()
    ctx.moveTo(last.x, last.y)
    ctx.lineTo(here.x, here.y)
    ctx.stroke()
    stroke.current.last = here
    return
  }
  ctx.putImageData(snapshot, 0, 0)
  ctx.beginPath()
  if (tool === 'line') {
    ctx.moveTo(start.x, start.y)
    ctx.lineTo(here.x, here.y)
  } else if (tool === 'rect') {
    ctx.rect(start.x, start.y, here.x - start.x, here.y - start.y)
  } else {
    ctx.ellipse((start.x + here.x) / 2, (start.y + here.y) / 2, Math.abs(here.x - start.x) / 2, Math.abs(here.y - start.y) / 2, 0, 0, Math.PI * 2)
  }
  ctx.stroke()
}
```

Az eszközgombok most öt eszközt kapnak, mindegyiket a saját feliratával:

```jsx file=src/App.jsx
// …az App fölött:
const TOOLS = { brush: 'Ecset', eraser: 'Radír', line: 'Vonal', rect: 'Téglalap', ellipse: 'Ellipszis' }

// …a JSX-ben, a két eszközgombot készítő ciklus helyett:
{Object.entries(TOOLS).map(([name, label]) => (
  <button key={name} type="button" className={tool === name ? 'paint__tool is-active' : 'paint__tool'} aria-pressed={tool === name} onClick={() => setTool(name)}>
    {label}
  </button>
))}
```

Az ellipszist a középpontjából (a két pont közepe) és két sugarából rajzoljuk (a szélesség és a magasság fele, sosem negatív: `Math.abs`). A `rect` egy sarkot és egy méretet kap,
ami lehet negatív, ha fel és balra húzol, és ez is működik.

### Tollnyomás

Egy toll, és néhány érintőképernyő jelzi, mennyire nyomod: `event.pressure`, 0-tól 1-ig. Egy egér 0,5-öt jelent, amíg egy gomb le van nyomva. Egy sor a `pen`-ben vonalvastagsággá alakítja, nagyobb nyomásnál vastagabbra, az egér pedig pontosan a választott méretet kapja:

```jsx file=src/App.jsx
const pen = (event) => {
  const ctx = context()
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.strokeStyle = tool === 'eraser' ? '#fff' : color
  ctx.lineWidth = tool === 'eraser' ? size * 2 : size * (0.4 + event.pressure * 1.2) // 0,5 → pontosan `size`
  return ctx
}

// …és hívd az eseménnyel: const ctx = pen(event)
```

:::check Ellenőrzés
Húzz három vonást, aztán Visszavonás kétszer és Újra egyszer: a kép előre-hátra mozog a munkádban, az Újra pedig letiltódik egy új vonás után. Válaszd a „Téglalap”-ot és húzz: nő a mutatóval, és marad, ha elengeded;
ugyanígy a vonal és az ellipszis, a Visszavonás pedig egyszerre egy egész alakzatot töröl. Egy tableten tollal (ha van) a vonal ott vastagabb, ahol erősebben nyomod. A lecke kész: commitold.
:::

:::try Próbáld ki
Adj hozzá egy „Háttér kitöltése” színválasztót (az egész lapot befesti; legyen visszavonható). Vagy adj hozzá rétegeket: egy második canvas CSS-sel egymásra rakva (`position: absolute`), mindegyik saját visszavonási veremmel, és egy kapcsoló, melyikre rajzolsz.
:::

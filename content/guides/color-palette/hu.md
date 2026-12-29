# Mit építünk?

Egy színpaletta-generátor: egy kattintás, és öt véletlen szín jelenik meg egymás mellett, mindegyik a hex kódjával. A kódra
kattintva kimásolhatod, zárolhatod a tetsző színeket és a többit újradobhatod, ++Szóköz++ lenyomására új paletta készül, a teljes
palettát pedig CSS-ként is kimásolhatod. Megtanulod, hogyan írjuk számokkal a színeket, hogyan tartsunk egy listát az állapotban és
módosítsuk anélkül, hogy megszegnénk a React szabályait, és hogyan figyeljük a billentyűzetet.

:::levels
- Öt véletlen szín hex kóddal, gomb az újakhoz, és kattintásra másolható kód. | kb. 1,5 óra
- Színek zárolása, és új paletta a Szóköz billentyűre. | kb. 1,5 óra
- Mindig olvasható szöveg a színén, és a paletta CSS-ként másolva. | kb. 1 óra
:::

**Mielőtt nekikezdesz, kell:** az Alapok. Jól jön, de nem feltétel, ha ismered a komponenseket, az állapotot és a
`useEffect`-et.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 07-color-palette/start https://github.com/mazsola739/rika-mentoring.git color-palette
cd color-palette
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `color-palette` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldalon a „Color Palette Generator” cím látszik. Az `src/App.css` kész, és a lent használt osztályneveket stílusozza (`cp`,
`cp__swatches`, `cp__swatch`, …).
:::

### Egy véletlen szín

Egy weboldalon a színt gyakran hex kóddal írjuk: `#a3f0c2`. A `#` után három számpár jön a vörös, a zöld és a kék mennyiségére,
mindegyik `00` (semmi) és `ff` (teljes) között. A „hex” tizenhatos számrendszert jelent: 0-tól 9-ig, majd `a`-tól `f`-ig számol, így két
számjegy 256 különböző értéket tartalmaz. Hat számjegy 16 777 216 színt ad, és ez ebben a jelölésben `0x1000000` (a `0x` azt
mondja a JavaScriptnek, hogy a szám hexadecimális). Egy véletlen szín tehát egy ennél kisebb véletlen egész szám, tizenhatos
számrendszerben leírva. Hozd létre a `src/colors.js` fájlt:

```js file=src/colors.js mark=2-5
// Egy véletlen szín, például '#a3f0c2': egy # és hat hex számjegy (0-9, a-f), kettő a vörösre, zöldre és kékre.
export function randomColor() {
  const number = Math.floor(Math.random() * 0x1000000)
  return `#${number.toString(16).padStart(6, '0')}`
}
```

A `number.toString(16)` tizenhatos számrendszerben írja le a számot. Egy kis számnak hatnál kevesebb számjegye lenne (`ff` a
`0000ff` helyett), ezért a `padStart(6, '0')` nullákat tesz az elejére, amíg hat nem lesz.

:::try Próbáld ki
Írj be egy `console.log(randomColor())` sort az `App.jsx`-be (az `import`tal együtt), és nézd a konzolt (++F12++ → **Console**).
Frissíts párszor. Illessz be egy eredményt bármelyik képszerkesztő színmezőjébe, hogy lásd. Utána told ki a sort.
:::

### Egy paletta az állapotban

A paletta öt színből álló lista, vagyis egy tömb az állapotban. Az `Array.from({ length: 5 }, randomColor)` öt helyű tömböt épít,
és mindegyiket a `randomColor` eredményével tölti ki. Az [[állapot|state]] egy érték, amelyet a React megjegyez a
komponensnek: a `useState(makePalette)` a kezdőértékért egyszer meghívja a `makePalette`-et, és visszaadja az értéket
(`colors`) és a függvényt, amely megváltoztatja (`setColors`), mire a React újrarajzol. A JSX-ben a `map` színenként egy
elemet csinál, és mindegyiknek kell egy `key`, hogy a React megkülönböztesse őket. A gomb az egész tömböt lecseréli:

```jsx file=src/App.jsx mark=1,3,5,8,13-24
import { useState } from 'react'
import './App.css'
import { randomColor } from './colors.js'

const makePalette = () => Array.from({ length: 5 }, randomColor)

function App() {
  const [colors, setColors] = useState(makePalette)

  return (
    <main className="cp">
      <h1 className="cp__title">Color Palette Generator</h1>
      <div className="cp__swatches">
        {colors.map((hex, index) => (
          <div key={index} className="cp__swatch" style={{ background: hex }}>
            {hex}
          </div>
        ))}
      </div>
      <div className="cp__actions">
        <button type="button" className="cp__button" onClick={() => setColors(makePalette())}>
          Új paletta
        </button>
      </div>
    </main>
  )
}

export default App
```

A `style` objektumot vár, nem szöveget, ezért két pár kapcsos zárójel van: az egyik a „JavaScript jön”, a másik az objektum. A
`background` ugyanaz, mint a CSS-tulajdonság. A `key` itt a sorszám, ami rendben van, mert az öt hely sosem mozog és nem nő: ezek
rekeszek, és egy rekeszt a helye azonosít.

:::check Ellenőrzés
Öt színes csík, mindegyiken a hex kódja. Az „Új paletta” mindet megváltoztatja.
:::

### Egy másolható színcsík

Minden csík komponens lesz saját kis állapottal: hogy a kódját most másolták-e. A `hex`-et [[propként|props]] kapja, a
címkéjére írt értékként. A kód egy gomb, a kattintás pedig a `navigator.clipboard.writeText`-tel másolja. Ez egy
pillanatig tart, ezért egy `async` függvényben `await`tel megvárjuk, a `setTimeout` pedig néhány ezredmásodperc múlva
visszaállítja a „Kimásolva!” feliratot. Hozd létre a `src/components/Swatch.jsx` fájlt:

```jsx file=src/components/Swatch.jsx mark=1,3-4,6-10,12-19,21
import { useState } from 'react'

function Swatch({ hex }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    await navigator.clipboard.writeText(hex)
    setCopied(true)
    setTimeout(() => setCopied(false), 1200)
  }

  return (
    <div className="cp__swatch" style={{ background: hex }}>
      <button type="button" className="cp__hex" onClick={copy}>
        {copied ? 'Kimásolva!' : hex}
      </button>
    </div>
  )
}

export default Swatch
```

Használd az `App`-ban, a sima `div` helyett:

```jsx file=src/App.jsx mark=1,4-6
import Swatch from './components/Swatch.jsx'

// …a „cp__swatches” divben:
{colors.map((hex, index) => (
  <Swatch key={index} hex={hex} />
))}
```

:::check Ellenőrzés
Kattints egy hex kódra: egy pillanatra „Kimásolva!” látszik, és a kód a vágólapon van: illeszd be valahová. A kezdő szint kész:
commitold (`git add .`, `git commit -m "Beginner level done"`).
:::

:::mistake Gyakori hiba
A színek változnak, de az oldal nem: a színt egy sima változóban vagy a tömbön belül változtattad meg, a `colors[0] = '#fff'`
módon. A React csak akkor rajzol újra, ha a `setColors`-nak **új** tömböt adsz.
:::

## Közép szint {level=2}

### Színek zárolása

A tervező talál egy színt, amelyet imád, és meg akarja tartani, miközben a többi változik. Minden színhez most két adat kell: a hex
kódja és hogy zárolt-e. Az elemek tehát szövegekből kis objektumokká változnak: `{ hex: '#a3f0c2', locked: false }`. A React
szabálya, hogy az állapotot sosem módosítjuk helyben. Egy elem módosításához a `map` **új tömböt** épít, amelyben minden elem a
régi, kivéve azt az egyet, amelyet egy **másolat** vált le egy megváltoztatott értékkel (`{ ...color, locked: … }`):

```jsx file=src/App.jsx mark=1,7-9,11-13
const makePalette = () => Array.from({ length: 5 }, () => ({ hex: randomColor(), locked: false }))

function App() {
  const [colors, setColors] = useState(makePalette)

  // Új színek minden rekeszbe, amely nincs zárolva.
  const generate = () => {
    setColors(colors.map((color) => (color.locked ? color : { ...color, hex: randomColor() })))
  }

  const toggleLock = (index) => {
    setColors(colors.map((color, i) => (i === index ? { ...color, locked: !color.locked } : color)))
  }

  // …a return marad, ahogy volt, két változtatással (lent)
}
```

A JSX-ben a `Swatch` az egész színt és a zároló függvényt kapja, a gomb pedig a `generate`-et hívja:

```jsx file=src/App.jsx mark=1-2,5
{colors.map((color, index) => (
  <Swatch key={index} color={color} onToggleLock={() => toggleLock(index)} />
))}
// …
<button type="button" className="cp__button" onClick={generate}>
```

Az `Array.from({ length: 5 }, () => ({ … }))` kapcsos zárójele köré kerek zárójel kell: nélküle a JavaScript a `{`-t egy függvénytörzs
kezdetének olvasná, nem objektumnak. A `Swatch` az egész `color`-t kapja, és még egy propot: a függvényt, amelyet a zároló gomb
kattintásakor meghív:

```jsx file=src/components/Swatch.jsx mark=1,5,7,9-11
function Swatch({ color, onToggleLock }) {
  // …ugyanaz az állapot és másoló függvény, de hex helyett color.hex-szel

  return (
    <div className="cp__swatch" style={{ background: color.hex }}>
      <button type="button" className="cp__hex" onClick={copy}>
        {copied ? 'Kimásolva!' : color.hex}
      </button>
      <button type="button" className="cp__lock" aria-pressed={color.locked} onClick={onToggleLock}>
        {color.locked ? 'Zárolva' : 'Zárolás'}
      </button>
    </div>
  )
}
```

:::check Ellenőrzés
Zárolj két színt, és kattints az „Új paletta” gombra: csak a másik három változik. Oldj fel egyet: újra beszáll.
:::

### Szóköz az új palettához

A tervezők megnyomnak egy billentyűt, és néznek. Egy billentyű lenyomása az oldalon bárhol a `window` eseménye, a Reacten kívül, ezért
az [[useEffect]] (az oldal kirajzolása után futtat egy függvényt) állítja fel a figyelőt, és az általa visszaadott
függvény veszi le. Csak akkor reagálunk, ha semmi más
nincs fókuszban (`event.target === document.body`): a fókuszban lévő gombon a ++Szóköz++ különben azt a gombot is megnyomná. Az
`event.preventDefault()` megakadályozza, hogy az oldal legörögjön, amit a böngésző Szóközre alapból tenne.

```jsx file=src/App.jsx mark=1,5-14
import { useEffect, useState } from 'react'

// …az App-ban, a toggleLock után:
// A Szóköz új palettát készít, de csak ha semmi más (gomb, mező) nincs fókuszban.
useEffect(() => {
  const onKey = (event) => {
    if (event.code === 'Space' && event.target === document.body) {
      event.preventDefault()
      generate()
    }
  }
  window.addEventListener('keydown', onKey)
  return () => window.removeEventListener('keydown', onKey)
})
```

Nincs függőségi lista, így a figyelő minden rajzolás után megújul. Így a `generate` mindig a jelenlegi színeket látja.

:::check Ellenőrzés
Kattints az oldal egy üres részére, és nyomj ++Szóközt++: új paletta jön, a zárolt színek maradnak. Az oldal nem görög.
:::

:::try Próbáld ki
Nyomj Szóközt, amikor az „Új paletta” gomb a fókuszban van (rögtön a kattintás után): így is működik, mert maga a gomb végzi el a
munkát. Most kattints egy hex kódra, és nyomj Szóközt: újra másol. Miért? (A fókusz a másoló gombon van.)
:::

## Haladó szint {level=3}

### Olvasható szöveg

Egy nagyon világos színen a fehér kód alig látszik. A szöveg színét a háttérből választjuk: a szem a zöldet látja a
legvilágosabbnak, a kéket a legsötétebbnek, így a fényesség a három csatorna súlyozott összege. Világos háttérre sötét, sötétre fehér
szöveg kerül. Add hozzá a `src/colors.js` fájlhoz:

```js file=src/colors.js mark=2-6
// Fehér vagy sötét szöveg, amelyik jobban olvasható ezen a háttéren.
export function readableOn(hex) {
  const [r, g, b] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16))
  const brightness = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return brightness > 0.6 ? '#0b1220' : '#ffffff'
}
```

A `hex.slice(1, 3)` a vörös két karakterét veszi, a `parseInt(…, 16)` pedig tizenhatos számrendszerű számként (0–255) olvassa. Használd a
`Swatch`-ban, hogy az egész csík, a gombokkal együtt, olvasható színt kapjon:

```jsx file=src/components/Swatch.jsx mark=1,4
import { readableOn } from '../colors.js'

// …a return-ben:
<div className="cp__swatch" style={{ background: color.hex, color: readableOn(color.hex) }}>
```

:::check Ellenőrzés
Dobj párszor új palettát: a halvány színeken sötét szöveg van, a mélyeken fehér. A zároló gomb követi, mert a CSS-ben
`currentColor`-t használ.
:::

### A paletta másolása CSS-ként

A tervezők a végeredményt egy stíluslapba illesztik. A szöveget az állapotból építjük: színenként egy sor, sortöréssel (`\n`)
összefűzve. A második „Kimásolva” üzenet az `App`-ban él:

```jsx file=src/App.jsx mark=2,4-13,16-18
// …az App-ban:
const [copiedCss, setCopiedCss] = useState(false)

const copyCss = async () => {
  const css = `:root {\n${colors.map((color, i) => `  --color-${i + 1}: ${color.hex};`).join('\n')}\n}`
  try {
    await navigator.clipboard.writeText(css)
    setCopiedCss(true)
    setTimeout(() => setCopiedCss(false), 1500)
  } catch {
    setCopiedCss(false)
  }
}

// …a „cp__actions” divben, az első gomb után:
<button type="button" className="cp__button cp__button--ghost" onClick={copyCss}>
  {copiedCss ? 'CSS kimásolva!' : 'CSS másolása'}
</button>
```

Valami ilyesmit kapsz: `:root { --color-1: #a3f0c2; … }`, amelyet közvetlenül egy CSS-fájlba illeszthetsz. A `--` kezdetű
név egyedi tulajdonság (CSS-változó): az értékét más szabályok a `var(--color-1)` alakkal használják.

:::check Ellenőrzés
Kattints a „CSS másolása” gombra, és illeszd be egy szövegszerkesztőbe: öt `--color-N` sor egy `:root` szabályban, a képernyőn látható
hex kódokkal.
:::

:::try Próbáld ki
Adj egy hatodik gombot, amely egy listába menti a palettát az oldalon (egy tömb az állapotban), hogy egy jót később visszahozhass.
Vagy legyen a színek száma beállítás 3 és 8 között: a `makePalette` a méretet paraméterként veszi át.
:::

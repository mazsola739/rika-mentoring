# Mit építünk?

Egy QR-kód generátor: beírsz egy szöveget vagy webcímet, és mellette megjelenik a kód. Választhatsz méretet, színeket és
hibajavítást, átkapcsolhatsz Wi-Fi-kódra, és az eredményt SVG- vagy PNG-képként le is töltheted. Itt nem
mindent magunk írunk: kész könyvtárat használunk az npm csomagtárából, és megtanuljuk, hogyan töltsünk le fájlt a böngészőből.

:::levels
- Beírsz egy szöveget vagy linket, látod a QR-kódot, és letöltöd SVG-ként. | kb. 1,5 óra
- Méret, színek, hibajavítás és PNG-letöltés. | kb. 1,5 óra
- Háromféle tartalom: link (automatikusan kiegészítve), szöveg és Wi-Fi. | kb. 1 óra
:::

**Mielőtt nekikezdesz, kell:** az Alapok. Jól jön, de nem feltétel, ha ismered a komponenseket, az állapotot és a
vezérelt mezőket.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 05-qr-code/start https://github.com/mazsola739/rika-mentoring.git qr-code
cd qr-code
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `qr-code` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldalon a „QR Code Generator” cím látszik. Az `src/App.css` kész, és a lent használt osztályneveket stílusozza (`qr`,
`qr__field`, `qr__frame`, …).
:::

### Egy kész csomag

Egy QR-kód kirajzolása sok gondos matematikát igényel, és valaki már jól megcsinálta. Az [[npm]] az ilyen kész kódok boltja:
egy darabja egy [[csomag|package]], és ennek a leckének a feladata egyet már felsorol a `package.json`-ban: a `qrcode.react`-et,
amelyet az `npm install` a Reacttel együtt letöltött. (Saját csomag hozzáadása: `npm install név`.) Az `import` ugyanúgy tölti
be, mint a saját fájljaidat, csak `./` nélkül, mert nem a te mappádban van:

```jsx file=src/App.jsx mark=1,8
import { QRCodeSVG } from 'qrcode.react'
import './App.css'

function App() {
  return (
    <main className="qr">
      <h1 className="qr__title">QR Code Generator</h1>
      <QRCodeSVG value="https://example.com" size={220} />
    </main>
  )
}

export default App
```

A `QRCodeSVG` a csomag egy komponense, és amit a címkéjére írunk, azok a [[propjai|props]], a kapott értékek. A `value` az, amit a kódnak tartalmaznia kell, a `size` pedig a szélessége képpontban. A
`{220}` kapcsos zárójele számmá teszi, nem szöveggé. Hogyan kell használni egy csomagot, azt a dokumentációja mondja meg: nem kell
tudnod, hogyan működik belül, csak azt, hogy mit vesz át és mit ad.

:::check Ellenőrzés
Megjelenik egy QR-kód. Olvasd be a telefonoddal: megnyitja az example.com-ot.
:::

### A saját szöveged

Most a kódnak abból kell jönnie, amit beírsz. A mező [[vezérelt|controlled]]: a szöveg az [[állapot|state]]ban él, egy
értékben, amelyet a React megjegyez a komponensnek. A `useState` visszaadja az értéket (`text`) és a függvényt, amely
megváltoztatja (`setText`); a mező az értéket mutatja, az `onChange` pedig (a React minden változásnál meghívja) eltárolja,
amit beírtál. Üres szövegből nem értelmes QR-kódot csinálni (a csomag panaszkodna), ezért üres mezőnél inkább egy tanácsot
mutatunk: [[feltételes megjelenítés|conditional rendering]], `value ? … : …` alakban.

```jsx file=src/App.jsx mark=1,6-7,12-28
import { useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import './App.css'

function App() {
  const [text, setText] = useState('https://example.com')
  const value = text.trim()

  return (
    <main className="qr">
      <h1 className="qr__title">QR Code Generator</h1>
      <div className="qr__layout">
        <div className="qr__controls">
          <label className="qr__field">
            Szöveg vagy link
            <input type="text" maxLength={500} value={text} onChange={(event) => setText(event.target.value)} />
          </label>
        </div>
        <div className="qr__preview">
          <div className="qr__frame">
            {value ? (
              <QRCodeSVG value={value} size={220} />
            ) : (
              <p className="qr__empty">Írj be valamit, és megjelenik a QR-kód.</p>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}

export default App
```

A `maxLength={500}` megállítja a beírást 500 karakternél: egy QR-kód csak pár ezer karaktert bír, és túl sok szövegnél a csomag
hibát dob. A `trim()` levágja a szóközöket a végekről. A kód minden betűvel frissül, mert minden betű változtat az állapoton, és az
oldal újrarajzolódik.

:::check Ellenőrzés
Változtasd a szöveget: a kód rögtön változik. Ürítsd ki a mezőt: a kód helyét átveszi a tanács.
:::

:::mistake Gyakori hiba
Elfelejteni, hogy a csomag csak rajzol: ha semmit sem mutat, a hiba szinte mindig a `value`-ban van, például üres szöveg vagy nem
szöveg típusú érték. Írasd ki a `console.log(value)`-val, hogy lásd, mit kapott valójában a csomag.
:::

### Letöltés SVG-ként

Az [[SVG]] alakzatokból álló kép képpontok helyett, ezért bármilyen méretben éles, és a `QRCodeSVG` pontosan ilyet rajzol: egy
`<svg>` elemet az oldalban. A mentéséhez magára az elemre van szükségünk. A React egy [[ref]]en át adja át az oldal egy valódi
elemét: a `useRef()` egy dobozt ad, az elemen a `ref={doboz}` pedig a kirajzolás után az elemet a `doboz.current`-be teszi.

Ezután az elemet szöveggé alakítjuk (`XMLSerializer`), a szöveget egy `Blob`ba csomagoljuk (egy fájlszerű adatdarab a memóriában),
és letöltésként felajánljuk. Az utolsó rész minden fájlnál ugyanaz, ezért külön függvénybe kerül. Hozd létre a `src/download.js`
fájlt:

```js file=src/download.js mark=2-9
// Fájl felajánlása a felhasználónak: ideiglenes link az adatra, amelyre a program kattint.
export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
```

A `createObjectURL` ideiglenes címet ad az adatnak, egy `<a download>` link mutat rá, amelyre a kód kattint, és a böngésző
elmenti a fájlt. A `revokeObjectURL` visszaadja a címet. Használd az `App`-ban:

```jsx file=src/App.jsx mark=1,4,8,11-15
import { useRef, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import './App.css'
import { downloadBlob } from './download.js'

function App() {
  const [text, setText] = useState('https://example.com')
  const frameRef = useRef(null)
  const value = text.trim()

  const downloadSvg = () => {
    const svg = frameRef.current.querySelector('svg')
    const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' })
    downloadBlob(blob, 'qr-code.svg')
  }

  // …a return marad, ahogy volt, a lenti két változtatástól eltekintve
}

export default App
```

A JSX-ben a keret megkapja a refet, a gomb pedig utána jön, a `qr__preview` divben:

```jsx file=src/App.jsx mark=1,4-6
<div className="qr__frame" ref={frameRef}>
  …
</div>
<button type="button" className="qr__button" disabled={!value} onClick={downloadSvg}>
  Letöltés SVG-ként
</button>
```

A `disabled={!value}` kikapcsolja a gombot, amíg nincs mit letölteni.

:::check Ellenőrzés
Kattints a „Letöltés SVG-ként” gombra: egy `qr-code.svg` fájl érkezik. Nyisd meg a böngészőben: ugyanaz a kód, bármilyen
nagyításban éles. A kezdő szint kész: commitold (`git add .`, `git commit -m "Beginner level done"`).
:::

:::mistake Gyakori hiba
A `frameRef.current` olvasása, amíg az oldal rajzolódik: ekkor még `null`. A ref a rajzolás után töltődik fel, ezért eseménykezelőben
(mint a `downloadSvg`) vagy effektben használd, soha nem közvetlenül a komponens törzsében.
:::

## Közép szint {level=2}

### Méret, színek és hibajavítás

A QR-kód másképp is kinézhet: a mérete, a két színe és a hibajavítása (`L`, `M`, `Q`, `H`: mennyire sérülhet a kód, hogy még
beolvasható maradjon; a magasabb szint sűrűbb mintát ad). Mindegyik egy állapot és egy mező, a csomag pedig propként veszi át
őket: `fgColor`, `bgColor` és `level`.

```jsx file=src/App.jsx mark=2-5,8-31,34
// …az App-ban, a többi állapot mellett:
const [size, setSize] = useState(220)
const [fg, setFg] = useState('#0b1220')
const [bg, setBg] = useState('#ffffff')
const [level, setLevel] = useState('M')

// …a „qr__controls”-ban, a szövegmező alatt:
<label className="qr__field">
  Méret: {size}px
  <input type="range" min="120" max="320" value={size} onChange={(e) => setSize(Number(e.target.value))} />
</label>
<div className="qr__colors">
  <label className="qr__field">
    Előtér
    <input type="color" value={fg} onChange={(e) => setFg(e.target.value)} />
  </label>
  <label className="qr__field">
    Háttér
    <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} />
  </label>
</div>
<label className="qr__field">
  Hibajavítás
  <select value={level} onChange={(e) => setLevel(e.target.value)}>
    {['L', 'M', 'Q', 'H'].map((key) => (
      <option key={key} value={key}>
        {key}
      </option>
    ))}
  </select>
</label>

// …és maga a kód:
<QRCodeSVG value={value} size={size} fgColor={fg} bgColor={bg} level={level} />
```

Az `e` az esemény szokásos rövid neve. Az `<input type="color">` színválasztót ad, az értéke pedig egy szöveg, például
`#0b1220`.

:::check Ellenőrzés
Mozgasd a csúszkát, válassz színeket, váltsd a szintet: a kód követi. Az előtér legyen sokkal sötétebb a háttérnél, mert egy
gyenge kontrasztú kódot nem lehet beolvasni.
:::

### Letöltés PNG-ként

A PNG képpontokból álló kép, amelyet minden program ért. A csomag rajzolni tud egy `<canvas>`-ba is, a böngésző képpontos
vászonába, a vászon pedig fájlként is odaadja a képét. A látható kód mellett egy láthatatlan vásznat tartunk, kétszer akkora
méretben, hogy a PNG éles legyen, és egy másik refen át olvassuk:

```jsx file=src/App.jsx mark=1,4,6-8,11-21,24-26
import { QRCodeCanvas, QRCodeSVG } from 'qrcode.react'

// …az App-ban:
const canvasRef = useRef(null)

const downloadPng = () => {
  canvasRef.current.toBlob((blob) => downloadBlob(blob, 'qr-code.png'))
}

// …a JSX-ben, a keret div után:
{value && (
  <QRCodeCanvas
    ref={canvasRef}
    value={value}
    size={size * 2}
    fgColor={fg}
    bgColor={bg}
    level={level}
    style={{ display: 'none' }}
  />
)}

// …és az SVG-gomb mellett:
<button type="button" className="qr__button" disabled={!value} onClick={downloadPng}>
  Letöltés PNG-ként
</button>
```

A `toBlob` átadja a képet a neki adott függvénynek, a `downloadBlob` pedig ugyanaz a segédfüggvény, mint korábban. A `value && (…)`
rövid feltétel: ha a `value` üres, semmi sem rajzolódik.

:::check Ellenőrzés
Töltsd le a PNG-t, és nyisd meg: ugyanaz a kód, a választott színekkel, kétszeres méretben.
:::

## Haladó szint {level=3}

### Link, szöveg és Wi-Fi

A QR-kód többet is hordozhat egy szövegnél. A telefonok különleges formátumokat értenek: a `https://`-sel kezdődő szöveget
linkként nyitják meg, a `WIFI:T:WPA;S:név;P:jelszó;;` pedig Wi-Fi hálózathoz csatlakozást ajánl fel. A három fajta tehát csak abban
különbözik, hogyan épül fel a végső szöveg. Hozd létre a `src/payload.js` fájlt (a „payload” az, ami a kódba kerül):

```js file=src/payload.js mark=2,5-13
// A Wi-Fi-kódok a ; , : \ és " jeleket elválasztóként használják, ezért az értékekben védeni kell őket.
const escapeWifi = (text) => text.replace(/([\\;,:"])/g, '\\$1')

// A QR-kódba kerülő szöveg a választott fajtához.
export function buildPayload(kind, fields) {
  if (kind === 'wifi') {
    const ssid = fields.ssid.trim()
    return ssid ? `WIFI:T:WPA;S:${escapeWifi(ssid)};P:${escapeWifi(fields.password)};;` : ''
  }
  const text = fields.text.trim()
  if (kind === 'link' && text && !/^https?:\/\//i.test(text)) return `https://${text}`
  return text
}
```

Az `example.com`-ként beírt link elé `https://` kerül, különben a telefon sima szövegnek venné. A Wi-Fi neve és jelszava
tartalmazhat elválasztójeleket, ezért mindegyiket előbb visszaperjellel védjük. Az állapot egy szövegből egy `fields` objektummá és
egy `kind`-dá változik; három gomb választja a fajtát. A `setField` lemásolja az objektumot (`...fields`), és a `name`
nevű tulajdonságot cseréli le; a `map` fajtánként egy gombot csinál, mindegyiket egyedi `key`-jel, hogy a React
megkülönböztesse őket:

```jsx file=src/App.jsx mark=1,4-5,7-8,11-23,26-42
import { buildPayload } from './payload.js'

// …az App-ban, a „text” állapot és a régi `value` sor helyett:
const [kind, setKind] = useState('link')
const [fields, setFields] = useState({ text: 'example.com', ssid: '', password: '' })

const value = buildPayload(kind, fields)
const setField = (name, text) => setFields({ ...fields, [name]: text })

// …a JSX-ben, a cím alatt:
<div className="qr__tabs" role="group" aria-label="A kód fajtája">
  {['link', 'text', 'wifi'].map((key) => (
    <button
      key={key}
      type="button"
      className={kind === key ? 'qr__tab is-active' : 'qr__tab'}
      aria-pressed={kind === key}
      onClick={() => setKind(key)}
    >
      {key}
    </button>
  ))}
</div>

// …és a „qr__controls” tetején, a szövegmező helyett:
{kind === 'wifi' ? (
  <>
    <label className="qr__field">
      Hálózat neve
      <input type="text" maxLength={64} value={fields.ssid} onChange={(e) => setField('ssid', e.target.value)} />
    </label>
    <label className="qr__field">
      Jelszó
      <input type="text" maxLength={64} value={fields.password} onChange={(e) => setField('password', e.target.value)} />
    </label>
  </>
) : (
  <label className="qr__field">
    {kind === 'link' ? 'Weboldal címe' : 'Szöveg'}
    <input type="text" maxLength={500} value={fields.text} onChange={(e) => setField('text', e.target.value)} />
  </label>
)}
```

:::check Ellenőrzés
„Link” módban írd be: `example.com`: a kód egy telefonon az `https://example.com` címet nyitja meg. „Wi-Fi” módban töltsd ki a nevet
és a jelszót: a telefon kamerája felajánlja a hálózathoz csatlakozást. A két fajta a saját mezőit őrzi, ezért a visszaváltáskor
semmi sem vész el.
:::

:::try Próbáld ki
Adj egy negyedik fajtát, az „E-mail”-t, amelynek tartalma `mailto:` meg egy cím, vagy egy „Telefon” fajtát `tel:` előtaggal és
számmal. Csak a `buildPayload` és a fajták listája változik.
:::

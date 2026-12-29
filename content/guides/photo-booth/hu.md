# Mit építünk?

Egy fotófülke, ami az oldalban fut. Tükörben mutat téged, választasz egy szűrőt, megnyomsz egy gombot, és egy nagy 3-2-1 visszaszámlálás után a fülke fehér villanással **négy képet** készít. Megkapod fotócsíkként, filmszalagként vagy 2x2-es polaroidként, lepörgeted egy apró lapozgatóként, letöltöd az eredményt, és a kedvenceidet egy galériában tartod. Ha a gépedben nincs kamera (vagy nemet mondasz), egy mozgó tesztkép lép a helyére, és minden továbbra is működik. Semmi nem hagyja el a gépedet: a képeket a böngésző rajzolja és őrzi.

:::levels
- Kamera kérése, megjelenítése egy canvason, egy fotó készítése. | kb. 2 óra
- Pixelszűrők, visszaszámlálás, négy kép, fotócsík és letöltés. | kb. 2,5 óra
- Keretek, lapozgatós előnézet és egy galéria, ami emlékszik. | kb. 1,5 óra
:::

**Jó, ha ismered (ajánlott, de nem kötelező):** állapot, `useEffect` takarítással, `useRef`, a canvas, az `async` és `await`. Mindegyiket röviden elmagyarázzuk, ahol előkerül.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 39-photo-booth/start https://github.com/mazsola739/rika-mentoring.git photo-booth
cd photo-booth
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `photo-booth` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldal a „Photo Booth” címet mutatja. A `src/App.css` kész (osztályok: `booth`, `booth__stage`, `booth__canvas`, `booth__chip`, …). A `src/pattern.js` tartalmazza a `drawPattern`-t, a kamera nélküli gépek tesztképét: egy függvényt, ami mozgó színsávokat és egy pattogó labdát rajzol egy canvasra.
:::

### A kamera kérése

Egy oldal nem használhatja csak úgy a kameránkat: a böngésző előbb engedélyt kér, és az oldal a választ **később** tudja meg, ezért ez egy `async` függvény. A hívás a `navigator.mediaDevices.getUserMedia({ video: true })`. Egy **adatfolyamot** (stream) ad vissza, az élő képeket, amiket egy `<video>` elembe vezetünk. A video elemnek nem is kell az oldalon lennie: csak a canvas forrásaként használjuk. Tedd ezt mind egy **hookba** (olyan függvény, aminek a neve `use`-zal kezdődik, és használhatja a React `useState`-jét, egy értéket, amit a React megjegyez, és beállításkor újrarajzol, valamint a `useEffect`-jét, a komponens megjelenése után futó kódot), a `src/useCamera.js`-be:

```js file=src/useCamera.js
import { useEffect, useState } from 'react'

// Elkéri a böngészőtől a webkamerát. status: 'loading' | 'live' | 'pattern' (nincs kamera: az oldal tesztképet rajzol).
export const useCamera = () => {
  const [camera, setCamera] = useState({ status: 'loading', video: null })

  useEffect(() => {
    let cancelled = false
    let stream = null

    const start = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error('No camera API')
        stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 }, audio: false })
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop())
          return
        }
        // Egy <video> elem, amit sosem teszünk az oldalra: csak a canvas mutatja.
        const video = document.createElement('video')
        video.srcObject = stream
        video.muted = true
        video.playsInline = true
        await video.play()
        if (!cancelled) setCamera({ status: 'live', video })
      } catch {
        if (!cancelled) setCamera({ status: 'pattern', video: null })
      }
    }
    start()

    // Engedd el a kamerát, amikor az oldal bezárul, hogy a kis kameralámpa kialudjon.
    return () => {
      cancelled = true
      stream?.getTracks().forEach((track) => track.stop())
    }
  }, [])

  return camera
}
```

Olvasd lassan, három dolgot kell tanulni. **Egy:** az `await getUserMedia(...)` megvárja a felhasználó válaszát; ha nemet mond, vagy nincs kamera, hibát dob, a `catch` pedig átvált a tesztképre (`status: 'pattern'`). A hook sosem hagyja kép nélkül az oldalt. **Kettő:** az első ellenőrzés, a `navigator.mediaDevices?.getUserMedia` hiányzik egy nem biztonságosan kiszolgált oldalon (a kamera csak `localhost`-on vagy `https`-en működik). **Három:** a `cancelled` jelző és a takarítás. Az engedély azután is megérkezhet, hogy az oldal már bezárult, és fejlesztéskor a React kétszer futtatja az effekteket, így az effektnek maga után kell takarítania: állítsd le a stream minden sávját, amitől a kameralámpa kialszik.

### Egy canvas mint képernyő

Miért canvas, és miért nem csak egy `<video>`? Mert a kép, amit **lefotózunk**, pontosan az legyen, amit **mutatunk**, benne a tükörrel és (hamarosan) a szűrővel. Egy canvas az egyetlen hely, ahol mindkettő igaz. A komponens minden animációs képkockán új képet rajzol: a `requestAnimationFrame` megkéri a böngészőt, hogy a következő képernyőfrissítés előtt hívja meg a függvényünket, és ha minden alkalommal újra meghívjuk, ciklus lesz belőle. Készítsd el a `src/components/Stage.jsx` fájlt:

```jsx file=src/components/Stage.jsx
import { useEffect } from 'react'
import { drawPattern } from '../pattern.js'

export const WIDTH = 480
export const HEIGHT = 360

// A kép, amit látsz (és amit lefotóznak): egy canvas, minden animációs képkockán újrarajzolva.
const Stage = ({ canvasRef, video }) => {
  useEffect(() => {
    const ctx = canvasRef.current.getContext('2d', { willReadFrequently: true })
    let frame
    const draw = (time) => {
      ctx.save()
      ctx.translate(WIDTH, 0)
      ctx.scale(-1, 1) // tükrözzük, mint egy tükör
      if (video) ctx.drawImage(video, 0, 0, WIDTH, HEIGHT)
      else drawPattern(ctx, WIDTH, HEIGHT, time)
      ctx.restore()
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [canvasRef, video])

  return (
    <div className="booth__stage">
      <canvas ref={canvasRef} className="booth__canvas" width={WIDTH} height={HEIGHT} />
    </div>
  )
}

export default Stage
```

A `ctx.drawImage(video, …)` a video aktuális képét másolja a canvasra, a `drawPattern` pedig a tesztképet rajzolja. A két sor, a `translate(WIDTH, 0)` és a `scale(-1, 1)` rajzolás előtt balról jobbra megfordítja a canvast, így a mozdulataid úgy néznek ki, mint egy tükörben. A `save()` és a `restore()` visszateszi a fordítást, hogy ne halmozódjon képkockáról képkockára. A `canvasRef` kívülről jön: az `App`-nak is kell a canvas, a fotó elkészítéséhez. Ez egy ref (`useRef`), egy doboz, aminek a `.current`-jében a canvas elem van. A `const Stage = ({ canvasRef, video }) => …` nyílfüggvényként írt komponens, a [[propjait|props]] a szülőtől kapja.

### Az első fotó

Az `App` elkéri a kamerát, tartja a refet és a fotót, és elkészíti a képet: a `canvas.toDataURL()` a jelenlegi canvast egy hosszú szöveggé alakítja, egy **data URL**-lé, amit egy `<img>` közvetlenül meg tud mutatni:

```jsx file=src/App.jsx
import { useRef, useState } from 'react'
import './App.css'
import Stage from './components/Stage.jsx'
import { useCamera } from './useCamera.js'

const App = () => {
  const camera = useCamera()
  const canvasRef = useRef(null)
  const [photo, setPhoto] = useState('')

  return (
    <main className="booth">
      <h1 className="booth__title">Fotófülke</h1>
      <p className="booth__meta">
        {camera.status === 'loading' && 'A kamera indul…'}
        {camera.status === 'live' && 'Élő kép a webkamerádról. A kép nem hagyja el ezt az oldalt.'}
        {camera.status === 'pattern' && 'Nincs elérhető kamera, ezért egy tesztkép látszik. Minden más ugyanúgy működik.'}
      </p>
      <Stage canvasRef={canvasRef} video={camera.video} />
      <div className="booth__row">
        <button type="button" className="booth__button" disabled={camera.status === 'loading'} onClick={() => setPhoto(canvasRef.current.toDataURL('image/png'))}>
          Fotó
        </button>
      </div>
      {photo && <img className="booth__result" src={photo} alt="A fotód" />}
    </main>
  )
}

export default App
```

:::check Ellenőrzés
A böngésző elkéri a kamerát. Engedd meg: tükörben látod magad. A „Fotó” alá teszi a lefagyasztott képet. Töltsd újra, és válaszd a „tiltás”-t: a színes tesztkép megy, és a fotó gomb ugyanúgy működik. A kezdő szint kész: commitold.
:::

:::mistake Gyakori hiba
Magát a `<video>` elemet rajzolni, és abból próbálni fotót készíteni. Egy videót nem lehet közvetlenül képpé alakítani, egy canvast viszont igen. Ezért megy minden előbb a `drawImage`-en át. És ne felejtsd el leállítani a kamera sávjait: egy oldal, ami sosem engedi el, bekapcsolva tartja a kameralámpát, akkor is, ha elhagytad.
:::

## Közép szint {level=2}

### Szűrők: pixelek módosítása

Egy canvas a képét számokként tárolja: pixelenként négyet (vörös, zöld, kék, alfa, mind 0 és 255 között). A `getImageData` mindet egy hosszú listában adja, te módosítod a listát, a `putImageData` pedig visszaírja. Minden szűrő egy apró függvény, ami **egy pixelt** változtat; `src/filters.js`:

```js file=src/filters.js
// Minden szűrő egy pixelt változtat: a `d` a számok listája [r, g, b, a, r, g, b, a, …], az `i` a pixel kezdete.
const PIXEL = {
  none: null,
  mono: (d, i) => {
    const gray = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]
    d[i] = d[i + 1] = d[i + 2] = gray
  },
  sepia: (d, i) => {
    const [r, g, b] = [d[i], d[i + 1], d[i + 2]]
    d[i] = 0.393 * r + 0.769 * g + 0.189 * b
    d[i + 1] = 0.349 * r + 0.686 * g + 0.168 * b
    d[i + 2] = 0.272 * r + 0.534 * g + 0.131 * b
  },
  invert: (d, i) => {
    d[i] = 255 - d[i]
    d[i + 1] = 255 - d[i + 1]
    d[i + 2] = 255 - d[i + 2]
  },
  pop: (d, i) => {
    // Több kontraszt: minden színt eltolunk a középszürkétől.
    for (let c = 0; c < 3; c++) d[i + c] = (d[i + c] - 128) * 1.5 + 128
  },
  dusk: (d, i) => {
    d[i] *= 1.15
    d[i + 1] *= 0.85
    d[i + 2] *= 1.25
  },
}

export const FILTERS = Object.keys(PIXEL)

export const applyFilter = (ctx, width, height, name) => {
  const change = PIXEL[name]
  if (!change) return
  const image = ctx.getImageData(0, 0, width, height)
  for (let i = 0; i < image.data.length; i += 4) change(image.data, i)
  ctx.putImageData(image, 0, 0)
}
```

A `mono` számai azt mutatják, mennyit lát a szem az egyes színekből (a zöldből a legtöbbet). A `sepia` a három színt meleg barna árnyalatokká keveri. A lista egy `Uint8ClampedArray`: a 255 fölötti vagy 0 alatti értékeket magától levágja, így a `pop` és a `dusk` nem kér ellenőrzést. Egy igazi játékban vagy szerkesztőben ez a ciklus a videokártya dolga volna; 480x360 pixelnél minden képkockán elég gyors. A `willReadFrequently: true`, amit a `getContext`-nek már átadunk, azt kéri a böngészőtől, hogy ezt a canvast olyan helyen tartsa, ahol a visszaolvasás olcsó.

Kösd be. A `Stage` kap egy `filter` propot, rajzolás után alkalmazza (az `applyFilter` sor), és a `filter` bekerül a függőséglistába:

```jsx file=src/components/Stage.jsx
import { useEffect } from 'react'
import { applyFilter } from '../filters.js'
import { drawPattern } from '../pattern.js'

export const WIDTH = 480
export const HEIGHT = 360

// A kép, amit látsz (és amit lefotóznak): egy canvas, minden animációs képkockán újrarajzolva.
const Stage = ({ canvasRef, video, filter }) => {
  useEffect(() => {
    const ctx = canvasRef.current.getContext('2d', { willReadFrequently: true })
    let frame
    const draw = (time) => {
      ctx.save()
      ctx.translate(WIDTH, 0)
      ctx.scale(-1, 1) // tükrözzük, mint egy tükör
      if (video) ctx.drawImage(video, 0, 0, WIDTH, HEIGHT)
      else drawPattern(ctx, WIDTH, HEIGHT, time)
      ctx.restore()
      applyFilter(ctx, WIDTH, HEIGHT, filter)
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [canvasRef, video, filter])

  return (
    <div className="booth__stage">
      <canvas ref={canvasRef} className="booth__canvas" width={WIDTH} height={HEIGHT} />
    </div>
  )
}

export default Stage
```

Az `App`-ban egy `filter` állapot és egy gombsor:

```jsx file=src/App.jsx
import { FILTERS } from './filters.js'

// …az App-ban:
const [filter, setFilter] = useState('none')

// …a JSX-ben, a színpad alatt (és add át a filter={filter}-t a <Stage>-nek):
<div className="booth__row" role="group" aria-label="Szűrő">
  {FILTERS.map((name) => (
    <button key={name} type="button" className={filter === name ? 'booth__chip is-on' : 'booth__chip'} aria-pressed={filter === name} onClick={() => setFilter(name)}>
      {name}
    </button>
  ))}
</div>
```

Mivel a szűrőt **a canvason** alkalmazzuk, a `toDataURL` fotója is tartalmazza, külön kód nélkül.

### Visszaszámlálás és négy kép

Egy fotófülke nem nyomásra kattan: számol. Ez egy időbeli történet (3, 2, 1, felvétel, 3, 2, 1, felvétel, …), és egy `async` függvény egy `sleep`-pel a legvilágosabb módja, hogy elmeséljük, egy sima ciklusként időzítők kupaca helyett:

```jsx file=src/App.jsx
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
```

A `Promise` „egy érték, ami később érkezik”; a `setTimeout(resolve, ms)` olyat készít, ami `ms` ezredmásodperc múlva érkezik, az `await sleep(800)` pedig addig szünetelteti a függvényt (az oldal közben él). Add hozzá az állapotot és a történetet. A `snapshot` (lent, a `src/strip.js`-ben) a canvast úgy másolja egy új canvasba, ahogy **éppen most** néz ki, így egy későbbi képkocka nem változtathat egy régi képet:

```jsx file=src/App.jsx
import { useEffect } from 'react'
import { SHOTS, snapshot } from './strip.js'

// …az App-ban:
const alive = useRef(true)
const [count, setCount] = useState(null) // 3, 2, 1 visszaszámlálás közben; null, ha nyugalomban van
const [flash, setFlash] = useState(false)
const [shots, setShots] = useState([])
const busy = count !== null

// Az oldal egy visszaszámlálás közepén is bezárulhat.
useEffect(() => {
  alive.current = true
  return () => {
    alive.current = false
  }
}, [])

const run = async () => {
  setShots([])
  const taken = []
  for (let i = 0; i < SHOTS; i++) {
    for (let n = 3; n >= 1; n--) {
      setCount(n)
      await sleep(800)
      if (!alive.current) return
    }
    setCount(0)
    setFlash(true)
    taken.push(snapshot(canvasRef.current))
    setShots([...taken])
    await sleep(250)
    if (!alive.current) return
    setFlash(false)
  }
  setCount(null)
}
```

Minden `await` után az oldal már nem biztos, hogy megvan, ezért megkérdezzük az `alive.current`-et, és leállunk. A `Stage` mutatja a nagy számot és a villanást: megkapja a `count`-ot és a `flash`-t propként, és a canvas után rajzolja ki őket:

```jsx file=src/components/Stage.jsx
import { useEffect } from 'react'
import { applyFilter } from '../filters.js'
import { drawPattern } from '../pattern.js'

export const WIDTH = 480
export const HEIGHT = 360

// A kép, amit látsz (és amit lefotóznak): egy canvas, minden animációs képkockán újrarajzolva.
const Stage = ({ canvasRef, video, filter, count, flash }) => {
  useEffect(() => {
    const ctx = canvasRef.current.getContext('2d', { willReadFrequently: true })
    let frame
    const draw = (time) => {
      ctx.save()
      ctx.translate(WIDTH, 0)
      ctx.scale(-1, 1) // tükrözzük, mint egy tükör
      if (video) ctx.drawImage(video, 0, 0, WIDTH, HEIGHT)
      else drawPattern(ctx, WIDTH, HEIGHT, time)
      ctx.restore()
      applyFilter(ctx, WIDTH, HEIGHT, filter)
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [canvasRef, video, filter])

  return (
    <div className="booth__stage">
      <canvas ref={canvasRef} className="booth__canvas" width={WIDTH} height={HEIGHT} />
      {count > 0 && (
        <div className="booth__count" aria-live="assertive">
          {count}
        </div>
      )}
      {flash && <div className="booth__flash" />}
    </div>
  )
}

export default Stage
```

Az `aria-live="assertive"` hatására a képernyőolvasó felolvassa az egyes számokat. A fotó gombot cseréld olyanra, ami a `run`-t indítja, és felvétel közben a kép sorszámát mutatja. A régi egyetlen fotóra már nincs szükség: töröld a `const [photo, setPhoto] = useState('')` sort és a `{photo && <img … />}` sort.

```jsx file=src/App.jsx
// …a JSX-ben, a „Fotó” gomb helyett:
<button type="button" className="booth__button" disabled={busy || camera.status === 'loading'} onClick={run}>
  {busy ? `${Math.min(shots.length + 1, SHOTS)}. kép / ${SHOTS}` : done ? 'Újra' : 'Fotózás'}
</button>

// …és a Stage megkapja a két új értéket:
<Stage canvasRef={canvasRef} video={camera.video} filter={filter} count={count} flash={flash} />
```

### A fotócsík

Most tedd a négy képet egyetlen képbe. Ez még több rajzolás: egy fehér lap (egy új, a memóriában készült canvas, amit sosem teszünk az oldalra), a négy kép egy oszlopban, és egy felirat a láblécben. Készítsd el a `src/strip.js` fájlt:

```js file=src/strip.js
// A kész képet építi a négy felvételből.
export const SHOTS = 4

const paper = (width, height, color) => {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = color
  ctx.fillRect(0, 0, width, height)
  return [canvas, ctx]
}

// Másolat arról, amit a színpad éppen most mutat (a szűrő már benne van).
export const snapshot = (source) => {
  const copy = document.createElement('canvas')
  copy.width = source.width
  copy.height = source.height
  copy.getContext('2d').drawImage(source, 0, 0)
  return copy
}

export const buildStrip = (shots, caption) => {
  const W = 300
  const H = 225
  const PAD = 24
  const GAP = 16
  const FOOTER = 56
  const [canvas, ctx] = paper(W + PAD * 2, PAD + shots.length * H + (shots.length - 1) * GAP + FOOTER, '#fff')
  shots.forEach((shot, i) => ctx.drawImage(shot, PAD, PAD + i * (H + GAP), W, H))
  ctx.fillStyle = '#1c2333'
  ctx.font = 'italic 20px system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(caption, canvas.width / 2, canvas.height - 24)
  return canvas
}
```

A `drawImage(shot, x, y, w, h)` egy másik canvast vesz forrásnak, és a dobozba méretezi. Az `App`-ban a kép a felvételekből **származtatott**, tehát kiszámoljuk, nem tároljuk. A `useMemo` megjegyzi az eredményt, amíg a felvételek nem változnak, így nem építjük újra a csíkot minden rajzoláskor:

```jsx file=src/App.jsx
import { useMemo } from 'react'
import { buildStrip } from './strip.js'

// …az App-ban:
const done = shots.length === SHOTS
const picture = useMemo(() => (done ? buildStrip(shots, `Fotófülke · ${new Date().toLocaleDateString()}`) : null), [shots, done])
const url = useMemo(() => (picture ? picture.toDataURL('image/png') : ''), [picture])

// …a JSX-ben, amikor a felvétel véget ért:
{done && !busy && (
  <section className="booth__card">
    <h2 className="booth__heading">A kész kép</h2>
    <img className="booth__result" src={url} alt="A kész kép" />
    <div className="booth__row">
      <a className="booth__button" href={url} download="photo-booth.png">
        Letöltés
      </a>
    </div>
  </section>
)}
```

A `download` attribútumú link az `href`-jét fájlként menti, ahelyett hogy megnyitná, az `href` pedig lehet a mi data URL-ünk. Ez a teljes letöltés-funkció.

:::check Ellenőrzés
Válaszd a „sepia” vagy az „invert” szűrőt: az élő kép rögtön változik. Nyomd meg a „Fotózás” gombot: nagy 3-2-1, fehér villanás, újra, négyszer, majd megjelenik a csík a négy képpel és a dátummal. A „Letöltés” egy PNG-t ment. A gomb a felvétel alatt le van tiltva. A közép szint kész: commitold.
:::

:::mistake Gyakori hiba
A csíkot állapotban tartani, és kézzel frissíteni, valahányszor valami változik. Ez a felvételek (és hamarosan a keret) függvénye, tehát számold ki. És ne tartsd a nyers canvas `shots`-ot a `localStorage`-ban: egy canvast nem lehet szöveggé alakítani, csak a data URL-jét.
:::

## Haladó szint {level=3}

### Keretek

Egy keret csak másik módja ugyanannak a négy képnek a megrajzolására. Adj a `src/strip.js`-hez két elrendezést és egy függvényt, ami választ. A filmszalag ugyanaz az oszlop sötét alapon, lyukakkal a szélein; a polaroid a képeket 2x2-es rácsba teszi krémszínű papíron, széles alsó margóval. Előbb alakítsd a régi `buildStrip`-et egy `column` függvénnyé egy `dark` opcióval, aztán add hozzá a lyukakat és a polaroidot:

```js file=src/strip.js
// …a SHOTS, a paper és a snapshot marad; a régi buildStrip helyére:
export const FRAMES = ['plain', 'film', 'polaroid']

const column = (shots, caption, dark) => {
  const W = 300
  const H = 225
  const PAD = 24
  const GAP = 16
  const FOOTER = 56
  const [canvas, ctx] = paper(W + PAD * 2, PAD + shots.length * H + (shots.length - 1) * GAP + FOOTER, dark ? '#111' : '#fff')
  shots.forEach((shot, i) => ctx.drawImage(shot, PAD, PAD + i * (H + GAP), W, H))
  if (dark) {
    // A kis lyukak a filmszalag két szélén.
    ctx.fillStyle = '#f0e6d2'
    for (let y = 10; y < canvas.height - 10; y += 28) {
      ctx.fillRect(7, y, 10, 14)
      ctx.fillRect(canvas.width - 17, y, 10, 14)
    }
  }
  ctx.fillStyle = dark ? '#f0e6d2' : '#1c2333'
  ctx.font = 'italic 20px system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(caption, canvas.width / 2, canvas.height - 24)
  return canvas
}

const polaroid = (shots, caption) => {
  const W = 220
  const H = 165
  const PAD = 20
  const [canvas, ctx] = paper(PAD * 3 + W * 2, PAD * 3 + H * 2 + 70, '#fffdf6')
  shots.forEach((shot, i) => ctx.drawImage(shot, PAD + (i % 2) * (W + PAD), PAD + Math.floor(i / 2) * (H + PAD), W, H))
  ctx.fillStyle = '#1c2333'
  ctx.font = 'italic 24px system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(caption, canvas.width / 2, canvas.height - 28)
  return canvas
}

export const buildStrip = (shots, frame, caption) => {
  if (frame === 'polaroid') return polaroid(shots, caption)
  return column(shots, caption, frame === 'film')
}
```

A polaroidban az `i % 2` az oszlop (0, 1, 0, 1), a `Math.floor(i / 2)` a sor (0, 0, 1, 1): egy módja, hogy egy listát rácsba rakj, még használni fogod. Az `App`-ban tarts egy `frame` állapotot (`useState('plain')`), add át a `buildStrip(shots, frame, caption)`-nak, tedd a `frame`-et a `useMemo` függőségei közé, és mutass egy gombsort, mint a szűrőknél, magyar feliratokkal (az alábbi `buildStrip` import a két régi `strip.js`-es import helyére kerül). Mivel a kép számolt, **a keret váltása azonnal újrarajzolja**, újrafotózás nélkül.

```jsx file=src/App.jsx
import { buildStrip, FRAMES, SHOTS, snapshot } from './strip.js'

const FRAME_NAMES = { plain: 'Fotócsík', film: 'Filmszalag', polaroid: 'Polaroid' }

// …az App-ban (az új picture sor a régi helyére kerül):
const [frame, setFrame] = useState('plain')
const picture = useMemo(() => (done ? buildStrip(shots, frame, `Fotófülke · ${new Date().toLocaleDateString()}`) : null), [shots, frame, done])

// …a JSX-ben, az eredménykártyában, a kép fölött:
<div className="booth__row" role="group" aria-label="Keret">
  {FRAMES.map((name) => (
    <button key={name} type="button" className={frame === name ? 'booth__chip is-on' : 'booth__chip'} aria-pressed={frame === name} onClick={() => setFrame(name)}>
      {FRAME_NAMES[name]}
    </button>
  ))}
</div>
```

### Lapozgató

Egy GIF-hez egy egész fájlformátum kódolója kellene, ami külön lecke. Egy közeli rokona könnyű: mutasd a négy képet egymás után, ciklusban, egy időzítővel. `src/components/Flipbook.jsx`:

```jsx file=src/components/Flipbook.jsx
import { useEffect, useState } from 'react'

// A képeket egymás után játssza le, mint egy apró filmet.
const Flipbook = ({ urls }) => {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % urls.length), 450)
    return () => clearInterval(id)
  }, [urls.length])

  return <img className="booth__flip" src={urls[index]} alt="" />
}

export default Flipbook
```

A függvényes forma, a `setIndex((i) => …)` a **legfrissebb** értéket kapja, így az időzítőnek nincs szüksége az `index`-re a függőségei között. Kis JPEG-ekkel etesd: `const flipUrls = useMemo(() => shots.map((shot) => shot.toDataURL('image/jpeg', 0.7)), [shots])`, és mutasd a `<Flipbook />`-ot az eredménykártyában:

```jsx file=src/App.jsx
import Flipbook from './components/Flipbook.jsx'

// …az App-ban:
const flipUrls = useMemo(() => shots.map((shot) => shot.toDataURL('image/jpeg', 0.7)), [shots])

// …a JSX-ben, az eredménykártyában, a kép alatt:
<Flipbook urls={flipUrls} />
```

### Galéria, ami emlékszik

Mentsd a kész képet **JPEG**-ként (sokkal kisebb, mint egy PNG) a `localStorage`-ba, legújabbal elöl, legfeljebb nyolcat, mert a böngésző egy oldalnak csak pár megabájtot ad. Az írás sikertelen lehet, ha a tárhely megtelt, ezért csomagold `try`-ba:

```jsx file=src/App.jsx
const KEY = 'booth-gallery'

const loadGallery = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? []
  } catch {
    return []
  }
}

// …az App-ban:
const [gallery, setGallery] = useState(loadGallery)

const save = () => {
  const next = [picture.toDataURL('image/jpeg', 0.8), ...gallery].slice(0, 8)
  setGallery(next)
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // megtelt a tárhely: a kép az oldalon marad, csak nem jegyezzük meg
  }
}

const removeFromGallery = (index) => {
  const next = gallery.filter((_, i) => i !== index)
  setGallery(next)
  localStorage.setItem(KEY, JSON.stringify(next))
}
```

A `useState(loadGallery)` egy függvényt ad át, így az olvasás egyszer fut, az elején. Adj egy „Mentés a galériába” gombot a „Letöltés” mellé, és egy galéria-szakaszt a mentett képekkel `<img>`-ként, mindegyiken törlés gombbal:

```jsx file=src/App.jsx
// …a JSX-ben, a „Letöltés” link mellett:
<button type="button" className="booth__button" onClick={save}>
  Mentés a galériába
</button>

// …az eredménykártya után, a </main> előtt:
{gallery.length > 0 && (
  <section className="booth__card">
    <h2 className="booth__heading">Galéria</h2>
    <ul className="booth__gallery">
      {gallery.map((src, index) => (
        <li key={index} className="booth__gallery-item">
          <img src={src} alt="" />
          <button type="button" className="booth__icon" aria-label="Törlés" onClick={() => removeFromGallery(index)}>
            ×
          </button>
        </li>
      ))}
    </ul>
  </section>
)}
```

:::check Ellenőrzés
Egy felvétel után váltogass a „Fotócsík”, a „Filmszalag” és a „Polaroid” között: az eredmény rögtön változik. A lapozgató ciklusban játssza a négy képedet. A „Mentés a galériába” egy bélyegképet ad hozzá; töltsd újra, és még megvan; a kereszt eltávolítja. Letiltott kamerával mindez működik a tesztképpel. A lecke kész: commitold.
:::

:::try Próbáld ki
Adj hozzá egy matricasort: kattints egy matricára (egy csillag vagy szív canvas-útvonalakkal rajzolva), majd az élő képre kattintva bélyegezd a helyére, és tarts egy `{ type, x, y }` listát, amit a `Stage` minden képkockán megrajzol. Az arcodat követő matricák és az igazi GIF-fájlok nagyobb projektek (egy arcfelismerő modell és egy képkódoló), ezért kihagyjuk őket.
:::

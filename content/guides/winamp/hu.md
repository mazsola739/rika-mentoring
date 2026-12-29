# Mit építünk?

Egy retró zenelejátszó a 2000-es évek asztali lejátszóinak szellemében: egy sötét, domború panel, egy kis zöld kijelző a címmel és az idővel, szögletes gombok, lejátszási lista, tekerősáv, hangerőcsúszka, keverés és ismétlés, és sávok, amik a hangra táncolnak. Saját
kinézete van, egy **skinje**, és háromból választhatsz. Nincs zenefájl: a számok hangjegylisták, a böngésző pedig a Web Audio API-val **maga játssza le őket**, így azt is megtanulod, mit csinál valójában egy lejátszó: ütemez, leállít, teker és hangot mér.

:::levels
- Számlista, kijelző, lejátszás, szünet, előző és következő. | kb. 2 óra
- Kattintható lejátszási lista, tekerősáv, hangerő, keverés és ismétlés. | kb. 2,5 óra
- A hangot követő vizualizáció és három cserélhető skin. | kb. 1,5 óra
:::

**Jó, ha ismered (ajánlott, de nem kötelező):** komponensek, állapot, `useEffect` takarítással, `useRef`, a canvas, a Web Audio alapjai. Mindegyiket röviden elmagyarázzuk, ahol előkerül.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 36-winamp/start https://github.com/mazsola739/rika-mentoring.git winamp
cd winamp
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `winamp` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldal a „Retro Player” címet mutatja. A `src/App.css` kész (osztályok: `amp`, `amp__lcd`, `amp__button`, `amp__list`, …; a három skin az `amp--classic`, `amp--sunset`, `amp--ice` osztály). A `src/tracks.js` öt
számot tartalmaz, a `src/useLocalStorage.js` pedig egy kész hook, ami úgy működik, mint a `useState`, de a böngészőben is elmenti az értéket. A számok címei angolok, nyugodtan fordítsd le őket.
:::

### Egy szám adat

Nyisd meg a `src/tracks.js` fájlt. Egy szám egy [[objektum|object]]: `id`, `title`, `artist`, `bpm` (a tempó), `wave` (a hanghullám alakja: `square`, `sawtooth`, `triangle` vagy `sine`) és `notes`: egy lista, amiben minden szám egy MIDI hangjegy (a 60 a középső C), a
`null` pedig szünet. Minden elem egy nyolcad hang. A dal egy mintázat, amit a `loop` ismétel, és ez egy rövid listából hosszút épít (`Array.from(...).flat()`). A hangokat oszcillátorok játsszák, így egy „fájl” csak pár száz szám.
Minden név kitalált.

### A hangmotor

A motor egy sima JavaScript-fájl, React nélkül, külön a felülettől: a React a gombokat rajzolja, a motor a hangot készíti. Egy `AudioContext`-et, egy fő hangerőt
(egy `GainNode`-ot) és azt tartja, ami éppen szól. A **Web Audio API** olyan, mint egy kábeles stúdió: az **oszcillátor** hangot ad, a **gain** egy hangerőgomb, a `connect` pedig összedugja őket egészen a hangszóróig (`destination`). Hozd létre a `src/engine.js` fájlt:

```js file=src/engine.js
// A lejátszó hangja: egy szám hangjegyek listája, amit oszcillátorok játszanak a Web Audio órán.
let context = null
let master = null
let current = null // ami most szól: { oscillators, startedAt, offset, timer }

const setup = () => {
  if (!context) {
    context = new AudioContext()
    master = context.createGain()
    master.connect(context.destination)
  }
  if (context.state === 'suspended') context.resume()
  return context
}

const stepLength = (track) => 30 / track.bpm // egy nyolcad hang, másodpercben
export const duration = (track) => track.notes.length * stepLength(track)

// Elindít egy számot az `offset`. másodpercnél. Az `onEnd` akkor hívódik, amikor a szám a végéig lejátszódott.
export const play = (track, offset, onEnd) => {
  stop()
  const c = setup()
  const length = stepLength(track)
  const now = c.currentTime
  const oscillators = []
  track.notes.forEach((note, i) => {
    const start = now + i * length - offset
    if (note === null || start < now) return
    const oscillator = c.createOscillator()
    const gain = c.createGain()
    oscillator.type = track.wave
    oscillator.frequency.value = 440 * 2 ** ((note - 69) / 12)
    gain.gain.setValueAtTime(0.22, start)
    gain.gain.exponentialRampToValueAtTime(0.001, start + length * 0.95)
    oscillator.connect(gain).connect(master)
    oscillator.start(start)
    oscillator.stop(start + length)
    oscillators.push(oscillator)
  })
  current = { oscillators, startedAt: now, offset, timer: setTimeout(onEnd, (duration(track) - offset) * 1000) }
}

// Leállítja a hangot, és megmondja, hány másodpercnyi szólt a számból.
export const stop = () => {
  if (!current) return 0
  clearTimeout(current.timer)
  current.oscillators.forEach((oscillator) => oscillator.stop())
  const seconds = current.offset + (context.currentTime - current.startedAt)
  current = null
  return seconds
}
```

A teljes számot **egyszerre ütemezzük**: minden hangjegy kap egy kezdési időt az audióórán (`now + i * length - offset`), a böngésző pedig pontosan időben játssza őket. Az `offset` az a másodperc, ahol kezdeni kell: azok a hangjegyek,
amelyek előtte kezdődnének, kimaradnak (`start < now`), így ugyanaz a kód a közepétől is játszik. Minden hangjegy gainje 0,22-ről majdnem semmire halkul, ettől pengetett a hang. A `stop` leállít minden oszcillátort (egy már leállított
oszcillátor nem indítható újra, ezért egy új `play` újakat készít), törli a befejezés időzítőjét, és megmondja, meddig jutott a szám: így emlékszik a **szünet** a helyére.

### Az első lejátszó

Az `App`-ban: a számok listája, az aktuális index, egy `playing` jelző és gombok. A `play(track, 0, () => setPlaying(false))` az elejétől indít egy számot, a motor `onEnd`-je pedig visszabillenti a `playing`-et,
amikor a dal véget ér (a `setPlaying` sosem változik, ezért biztonságosan átadható egy időzítőnek):

```jsx file=src/App.jsx
import { useEffect, useState } from 'react'
import './App.css'
import { duration, play, stop } from './engine.js'
import { TRACKS } from './tracks.js'

const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`

const App = () => {
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const track = TRACKS[index]

  const start = (at) => {
    setIndex(at)
    setPlaying(true)
    play(TRACKS[at], 0, () => setPlaying(false))
  }

  const togglePlay = () => {
    if (playing) {
      stop()
      setPlaying(false)
    } else {
      start(index)
    }
  }

  // Amikor a lejátszó bezárul, a hang leáll.
  useEffect(() => () => stop(), [])

  return (
    <main className="amp-page">
      <h1 className="amp-page__title">Retró zenelejátszó</h1>
      <section className="amp amp--classic">
        <div className="amp__lcd">
          <div className="amp__title">
            {track.title} — {track.artist}
          </div>
          <div className="amp__time">{clock(duration(track))}</div>
        </div>
        <div className="amp__row">
          <button type="button" className="amp__button" onClick={() => start((index + TRACKS.length - 1) % TRACKS.length)} aria-label="Előző">
            &lt;&lt;
          </button>
          <button type="button" className="amp__button" onClick={togglePlay} aria-label={playing ? 'Szünet' : 'Lejátszás'}>
            {playing ? '||' : '>'}
          </button>
          <button type="button" className="amp__button" onClick={() => start((index + 1) % TRACKS.length)} aria-label="Következő">
            &gt;&gt;
          </button>
        </div>
      </section>
    </main>
  )
}

export default App
```

Az `(index + 1) % TRACKS.length` a következő számra lép, és az utolsó után az elsőre fordul; az `(index + TRACKS.length - 1) % TRACKS.length` ugyanez visszafelé (a hossz előzetes hozzáadása megakadályozza, hogy a szám negatívba menjen).
A szünet gomb itt még az elejéről indítja újra a számot: a pozíció a következő szinten jön. A `const App = () => { … }` nyílfüggvényként írt komponens; a `useState` egy értéket őriz, amit a React megjegyez (ha beállítod, újrarajzol), a `useEffect` pedig a komponens megjelenése után futtat kódot, a visszaadott függvény a takarítása.

:::check Ellenőrzés
A kijelző „Pixel Sunrise — The Byte Band”-et és a hosszát mutatja. Nyomd meg a „>”-t: egy fényes, pattogó chiptune szól. A „||” leállítja. A „>>” és a „<<” számot vált, és rögtön indítja. Amikor a dal magától véget ér, a gomb visszaáll
„>”-ra. A kezdő szint kész: commitold.
:::

:::mistake Gyakori hiba
A `new AudioContext()` hívása az oldal betöltésekor, majd csodálkozás a csenden. A böngészők **felfüggesztve** tartják a kontextust, amíg a felhasználó nem kattintott valamire; a `setup()` az első `play`-nél (egy kattintás) készíti, és szükség esetén hívja a `resume()`-ot.
:::

## Közép szint {level=2}

### Hol tartunk? A pozíció és a tekerősáv

A motor ismeri a pozíciót: `offset + (now - startedAt)`. Add hozzá az olvasó függvényt (`null`-t ad, ha semmi sem szól), és a szünet jegyezze meg a helyet az újraindítás helyett:

```js file=src/engine.js
export const position = () => (current ? current.offset + (context.currentTime - current.startedAt) : null)
```

Az `App`-ban egy `seconds` állapot tartja a helyet. Lejátszás közben egy effekt másodpercenként ötször kérdez a motortól (a takarítása leállítja a kérdezést). A szünet eltárolja, amit a `stop()` visszaadott, a lejátszás pedig onnan folytatja:

```jsx file=src/App.jsx
import { duration, play, position, stop } from './engine.js'

// …az App-ban:
const [seconds, setSeconds] = useState(0)

const start = (at, from = 0) => {
  setIndex(at)
  setSeconds(from)
  setPlaying(true)
  play(TRACKS[at], from, () => setPlaying(false))
}

const togglePlay = () => {
  if (playing) {
    setSeconds(stop())
    setPlaying(false)
  } else {
    start(index, seconds)
  }
}

const seek = (value) => (playing ? start(index, value) : setSeconds(value))

useEffect(() => {
  if (!playing) return
  const id = setInterval(() => setSeconds(position() ?? 0), 200)
  return () => clearInterval(id)
}, [playing])

// …a JSX-ben, az idő és egy sáv a kijelző alatt:
<div className="amp__time" role="timer">
  {clock(seconds)} / {clock(duration(track))}
</div>

<div className="amp__row">
  <input className="amp__range" type="range" min="0" max={Math.floor(duration(track))} value={Math.floor(seconds)} onChange={(event) => seek(Number(event.target.value))} aria-label="Tekerés" />
</div>
```

Lejátszás közbeni tekerés azt jelenti, hogy **újraindítjuk egy új pozícióról**, amit a `start(index, value)` tesz; szünetben csak a szám változik, és a következő lejátszás onnan kezdődik. Az „előző” gomb 3 másodpercnél többet játszott számnál
az aktuális dalt indítsa újra, mint minden lejátszó: `const previous = () => (seconds > 3 ? start(index) : start((index + TRACKS.length - 1) % TRACKS.length))`.

### Hangerő

Egy 0-tól 1-ig húzható csúszka állítja a fő gaint. A motor egy változóban megjegyzi, még a kontextus létrejötte előtt is (a kontextus csak az első kattintásnál indul), és a létrehozásakor alkalmazza:

```js file=src/engine.js
let volume = 0.6

// …a setup-ban, rögtön a master létrehozása után:
master.gain.value = volume

export const setVolume = (value) => {
  volume = value
  if (master) master.gain.value = value
}
```

```jsx file=src/App.jsx
import { duration, play, position, setVolume, stop } from './engine.js'

// …az App-ban:
const [volume, setVolumeState] = useState(0.6)

useEffect(() => {
  setVolume(volume)
}, [volume])

// …a JSX-ben:
<div className="amp__row">
  <span>Hangerő</span>
  <input className="amp__range" type="range" min="0" max="1" step="0.05" value={volume} onChange={(event) => setVolumeState(Number(event.target.value))} aria-label="Hangerő" />
</div>
```

### Kattintható lejátszási lista

A lista minden számot a hosszával mutat; a szóló ki van emelve, egy kattintás pedig elindít egy számot. Egyelőre ugyanaz a lista, mint a `TRACKS`. Hozd létre a `src/components/Playlist.jsx` fájlt:

```jsx file=src/components/Playlist.jsx
import { duration } from '../engine.js'

export const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`

const Playlist = ({ tracks, currentId, onPick }) => (
  <ul className="amp__list" aria-label="Lejátszási lista">
    {tracks.map((track, index) => (
      <li key={track.id}>
        <button type="button" className={track.id === currentId ? 'amp__track is-current' : 'amp__track'} onClick={() => onPick(index)}>
          <span>
            {index + 1}. {track.title}
          </span>
          <span>{clock(duration(track))}</span>
        </button>
      </li>
    ))}
  </ul>
)

export default Playlist
```

Vidd ki a `clock` függvényt az `App`-ból (innen exportáljuk: `import Playlist, { clock } from './components/Playlist.jsx'`), és add hozzá a `<Playlist tracks={TRACKS} currentId={track.id} onPick={(at) => start(at)} />`-t a gombok alá.

### Keverés és ismétlés

Egy lejátszási listának van **sorrendje**: a lejátszott lista, amit a keverés megváltoztat. Ezért a sorrend állapot lesz (`useState(TRACKS)`), és az `App`-ban mindenhol, ahol a `TRACKS` volt, az `order` áll. A keverés új sorrendet csinál, az aktuális számmal
az élen; kikapcsolva visszamegy a `TRACKS`-hez. Az ismétlés három módon forog körbe. És most jön a trükkös rész: **mi történik, amikor egy dal véget ér**. A motor időzítője akkor készült, amikor a dal elindult, ezért a függvény, amit hív,
**az akkori** állapotra emlékszik (a régi indexre, a régi ismétlési módra). A gyógymód: tedd a függvényt egy [[ref]]-be (`useRef`: egy doboz, aminek a `.current`-je a rajzolások között ugyanaz marad), amit minden rajzoláskor frissítünk, az időzítő pedig a refen át hívja, ami mindig a legfrissebb változatot tartja:

```jsx file=src/App.jsx
import { useRef } from 'react'

const REPEAT = ['off', 'all', 'one']

const shuffled = (list, first) => {
  const rest = list.filter((track) => track !== first).sort(() => Math.random() - 0.5)
  return [first, ...rest]
}

// …az App-ban:
const [order, setOrder] = useState(TRACKS)
const [shuffle, setShuffle] = useState(false)
const [repeat, setRepeat] = useState('off')
const track = order[index]

const start = (at, from = 0) => {
  setIndex(at)
  setSeconds(from)
  setPlaying(true)
  play(order[at], from, () => endRef.current())
}

// Mi történik, amikor egy szám véget ér.
const endRef = useRef(null)
endRef.current = () => {
  if (repeat === 'one') return start(index)
  if (index + 1 < order.length) return start(index + 1)
  if (repeat === 'all') return start(0)
  setPlaying(false)
  setSeconds(0)
  setIndex(0)
}

const toggleShuffle = () => {
  setShuffle(!shuffle)
  const newOrder = shuffle ? TRACKS : shuffled(TRACKS, track)
  setOrder(newOrder)
  setIndex(newOrder.indexOf(track))
}

// …a JSX-ben, a többi gomb mellett:
<button type="button" className={shuffle ? 'amp__button is-on' : 'amp__button'} aria-pressed={shuffle} onClick={toggleShuffle}>
  Keverés
</button>
<button type="button" className={repeat === 'off' ? 'amp__button' : 'amp__button is-on'} onClick={() => setRepeat(REPEAT[(REPEAT.indexOf(repeat) + 1) % REPEAT.length])}>
  Ismétlés: {repeat}
</button>
```

Használd az `order`-t az „előző” és „következő” gombokhoz és a lejátszási listához is. A `sort(() => Math.random() - 0.5)` egy gyors keverés, öt dalhoz elég jó (egy igazi keverés a Fisher–Yates-algoritmust használja).

:::check Ellenőrzés
Játssz, és húzd a tekerősávot: a zene arra a másodpercre ugrik. Állj meg 0:10-nél, nyomd meg a lejátszást: 0:10-ről folytatja. Változtasd a hangerőt lejátszás közben: a hang követi. Kattints a lista harmadik dalára: elindul. Válaszd az „Ismétlés: one” módot, és várd meg egy rövid dal végét:
magától újraindul. „Ismétlés: off” mellett az utolsó dal végén a lejátszó megáll az elsőnél. A „Keverés” átrendezi a listát, a szóló dallal az élen. A középső szint kész: commitold.
:::

## Haladó szint {level=3}

### A hangot követő vizualizáció

A Web Audio API tudja **mérni** a hangot: egy `AnalyserNode` a fő gain és a hangszóró között ül, és kérésre megmondja, mennyire hangos az egyes frekvenciasávok. Add hozzá a `setup`-ban, és egy függvényt az olvasására:

```js file=src/engine.js
let analyser = null

// …a setup-ban, a master.connect(context.destination) helyett:
analyser = context.createAnalyser() // méri a hangot a vizualizációhoz
analyser.fftSize = 64
master.connect(analyser)
analyser.connect(context.destination)

// 32 frekvenciasáv hangossága, egyenként 0–255.
export const spectrum = () => {
  const data = new Uint8Array(32)
  if (analyser) analyser.getByteFrequencyData(data)
  return data
}
```

Az `fftSize = 64` 32 sávot ad. Az elemző változatlanul engedi át a hangot: csak figyel. Most egy komponens, ami a sávokat egy canvasra rajzolja, **animációs képkockánként egyszer**, amíg a zene szól. A `requestAnimationFrame` megkéri a böngészőt, hogy a következő képernyőfrissítés
előtt (kb. másodpercenként 60-szor) hívja a függvényünket, a takarításban a `cancelAnimationFrame` pedig leállítja. A `<canvas>` egy téglalap, amire parancsokkal festünk (a `fillRect` egy sávot fest), az elemet pedig egy ref adja. Hozd létre a `src/components/Scope.jsx` fájlt:

```jsx file=src/components/Scope.jsx
import { useEffect, useRef } from 'react'
import { spectrum } from '../engine.js'

const Scope = ({ playing }) => {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const color = getComputedStyle(canvas).color // a skin színe
    let frame
    const draw = () => {
      const bars = playing ? spectrum() : new Uint8Array(32)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.fillStyle = color
      const width = canvas.width / bars.length
      bars.forEach((value, i) => {
        const height = (value / 255) * canvas.height
        ctx.fillRect(i * width + 1, canvas.height - height, width - 2, height)
      })
      if (playing) frame = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(frame)
  }, [playing])

  return <canvas ref={canvasRef} className="amp__scope" width="256" height="40" aria-hidden="true" />
}

export default Scope
```

Amikor a `playing` hamis lesz, az effekt még egyszer lefut, megrajzol egy utolsó, üres képet (a csupa nulla sávokkal), és nem kér újabbat. Az `App.jsx` tetején importáld (`import Scope from './components/Scope.jsx'`), és tedd a `<Scope playing={playing} />`-t a kijelzőbe, az idő alá.

### Skinek

Egy skin színek egy csoportja. A CSS a színeket **egyedi tulajdonságokként** definiálja az `.amp`-on (`--body`, `--lcd`, `--glow`, …), az egyes skin-osztályok (`amp--sunset`, `amp--ice`) pedig csak az értéküket cserélik. Minden, ami a `var(--glow)`-t használja, egyszerre változik. Az `App`-ban
a skin állapot, a böngészőben mentve, a neve pedig az osztály része:

```jsx file=src/App.jsx
import { useLocalStorage } from './useLocalStorage.js'

const SKINS = ['classic', 'sunset', 'ice']

// …az App-ban:
const [skin, setSkin] = useLocalStorage('player-skin', 'classic')

// …a section: <section className={`amp amp--${skin}`}>, és a lejátszási lista alatt:
<div className="amp__skins">
  <span>Skin:</span>
  {SKINS.map((name) => (
    <button key={name} type="button" className={skin === name ? 'amp__button is-on' : 'amp__button'} aria-pressed={skin === name} onClick={() => setSkin(name)}>
      {name}
    </button>
  ))}
</div>
```

A feladatban már ott van a `src/useLocalStorage.js`. A vizualizáció a színét a skinből egyszer olvassa, amikor az effekt fut: add a `skin`-t az effekt függőségeihez (propként add át), hogy a sávok azonnal a skinnel változzanak.

:::check Ellenőrzés
Játssz le egy számot: a kijelző sávjai a hangra táncolnak, szünetben pedig semmire esnek. Kattints a „sunset”-re: az egész panel szilvaszínű és narancs lesz, a „ice” kék és fehér, a választás pedig frissítés után is megvan. A lecke kész: commitold.
:::

:::try Próbáld ki
Tedd szerkeszthetővé a lejátszási listát: egy gomb egy szám eltávolítására és egy a feljebb mozgatásra. Vagy mutasson többet a tekerősáv: rajzold ki a dal lejátszott részét a kijelző színével. Egy igazi, Spotifyhoz kapcsolt lejátszó OAuth-bejelentkezést kapna: ahhoz fiók és szerver kell,
ezért itt kihagyjuk.
:::

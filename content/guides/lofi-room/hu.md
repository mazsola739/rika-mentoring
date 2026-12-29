# Mit építünk?

Egy hangulatos sarok a tanuláshoz: egy éjszakai kép világító ablakokkal, halk **lofi zene**, és egy keverő, ahol hozzáadhatod az eső, egy kávézó vagy egy tűz hangját, mindegyiket
külön hangerővel. Egy fókuszidőzítő méri a tanulási időt, a szobában pedig egy teendőlista és néhány statisztika is van.
A meglepetés: **nincs egyetlen hangfájl sem**. Minden hangot maga a böngésző készít a **Web Audio API**-val: az oszcillátorok adják a hangokat, a szűrőkkel formált
zaj az esőt. Megtanulsz egyszerre több dolgot futtatni, és mindegyiket tisztán leállítani.

:::levels
- SVG-vel rajzolt éjszakai kép, és a böngésző által akkordokból készített lofi zene. | kb. 2 óra
- Eső-, kávézó- és tűzhang külön hangerőcsúszkával, és egy fókuszidőzítő. | kb. 2 óra
- Egy második téma (erdő), teendőlista a szobában, és tanulási statisztika. | kb. 1,5 óra
:::

**Jó, ha ismered (ajánlott, de nem kötelező):** komponensek, állapot, `useEffect` takarítással, `useRef`, `localStorage`. Mindegyiket röviden elmagyarázzuk, ahol előkerül. Kapcsold be a hangszórót vagy a fejhallgatót, halkan.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 33-lofi-room/start https://github.com/mazsola739/rika-mentoring.git lofi-room
cd lofi-room
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `lofi-room` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldal a „Lofi Study Room” címet mutatja. A `src/App.css` kész (osztályok: `room`, `room__scene`, `room__slider`, `room__clock`, …), a csillagok pislákolása már benne van. A
`src/useLocalStorage.js` később kell.
:::

### A kép: éjszakai város SVG-ben

A háttér adatból rajzolt beágyazott [[SVG]]: egy csillaglista és egy épületlista, minden épület pedig sorokat és oszlopokat kap ablakokból, néhány sötéttel. Semmi sem
véletlen, így a kép minden rajzoláskor ugyanaz. Hozd létre a `src/components/Scene.jsx` fájlt:

```jsx file=src/components/Scene.jsx
const STARS = [[30, 24], [70, 50], [110, 18], [150, 40], [190, 14], [230, 52], [270, 22], [310, 44], [350, 16], [380, 56], [50, 80], [330, 84]]

const BUILDINGS = [
  { x: 0, w: 60, h: 90 },
  { x: 60, w: 44, h: 130 },
  { x: 104, w: 70, h: 100 },
  { x: 174, w: 50, h: 150 },
  { x: 224, w: 66, h: 110 },
  { x: 290, w: 48, h: 140 },
  { x: 338, w: 62, h: 95 },
]

const Stars = () =>
  STARS.map(([x, y], i) => <circle key={i} className="room__star" cx={x} cy={y} r={i % 3 === 0 ? 1.8 : 1.2} fill="#fff" />)

const City = () => (
  <>
    <defs>
      <linearGradient id="sky-city" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#070b1a" />
        <stop offset="1" stopColor="#3b2a7a" />
      </linearGradient>
    </defs>
    <rect width="400" height="220" fill="url(#sky-city)" />
    <Stars />
    <circle cx="320" cy="44" r="18" fill="#fff4d6" />
    <circle cx="328" cy="40" r="16" fill="#1d1745" />
    {BUILDINGS.map((b) => (
      <g key={b.x}>
        <rect x={b.x} y={220 - b.h} width={b.w} height={b.h} fill="#0d1230" />
        <g className="room__window-light" fill="#feb800">
          {Array.from({ length: Math.floor(b.w / 14) }, (_, column) =>
            Array.from({ length: Math.floor(b.h / 20) }, (_, row) =>
              (b.x + column * 7 + row * 13) % 3 === 0 ? null : <rect key={`${column}-${row}`} x={b.x + 7 + column * 14} y={220 - b.h + 8 + row * 20} width="7" height="10" />,
            ),
          )}
        </g>
      </g>
    ))}
  </>
)

// A kép mindennek a mögött. Az ablakok fényesebben izzanak, amíg szól a zene.
const Scene = ({ playing }) => (
  <svg className={playing ? 'room__scene is-playing' : 'room__scene'} viewBox="0 0 400 220" role="img" aria-hidden="true">
    <City />
  </svg>
)

export default Scene
```

Egy komponens **listát** is visszaadhat (a `Stars` a `map` készítette körök tömbjét adja), a `<>…</>` pedig fragment: egy burkoló, ami nem ad hozzá semmit az oldalhoz. A hold egy világos
kör egy kissé eltolt sötét körrel a tetején, ami sarlót hagy. Egy ablak világít, ha a `(b.x + column * 7 + row * 13) % 3` szám nem 0: egy kitalált képlet, ami véletlennek látszik, de ugyanarra az ablakra mindig
ugyanazt adja. Az `aria-hidden="true"` elrejti a puszta dísz képet a képernyőolvasók elől. A `const Stars = () => …` nyílfüggvényként írt komponens, a `({ playing })` pedig egy [[propot|props]] vesz ki, vagyis a szülőtől kapott értéket.

### Hang a semmiből: a Web Audio API

A Web Audio API úgy működik, mint egy **stúdió kábelekkel**. Kis gépeket (csomópontokat) készítesz: egy **oszcillátor** adott frekvenciájú hangot ad, a **gain** egy hangerőgomb, a
**szűrő** formálja a hangot, a `destination` pedig a hangszóró. A `connect`-tel dugod egymásba őket. Hozd létre a `src/audio/engine.js` fájlt, a kontextussal és a hangokkal kezdve:

```js file=src/audio/engine.js
// A szoba összes hangja itt készül, a Web Audio API-val: hangfájlok nélkül.
let context = null

// Egy AudioContext az egész oldalnak. A böngészők csak kattintás után engedik elindulni, ezért az első használatkor készül.
export const audio = () => {
  context ??= new AudioContext()
  if (context.state === 'suspended') context.resume()
  return context
}

const freq = (midi) => 440 * 2 ** ((midi - 69) / 12) // MIDI hangszám → frekvencia Hz-ben

// Egyetlen puha hang: felerősödik, aztán elhal.
const tone = (c, out, midi, start, length, peak, type) => {
  const oscillator = c.createOscillator()
  const gain = c.createGain()
  oscillator.type = type
  oscillator.frequency.value = freq(midi)
  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(peak, start + length * 0.15) // felerősödik
  gain.gain.linearRampToValueAtTime(0, start + length) // és elhal
  oscillator.connect(gain).connect(out)
  oscillator.start(start)
  oscillator.stop(start + length)
}
```

A `??=` azt jelenti: „ha még üres, töltsd ki”. A kontextus az első használatkor készül, mert a böngészők nem engednek hangot, amíg a felhasználó nem tesz valamit az oldalon (egy
kattintást): a zenegomb lesz az a kattintás. A `freq` a zene képlete: a 69-es hangszám a 440 Hz-es A, és minden félhang felfelé a frekvenciát a 2 tizenkettedik gyökével szorozza. A hangokat az **audióórán**
(`c.currentTime`, másodpercben) ütemezzük, ami jóval pontosabb, mint egy JavaScript-időzítő. A `connect` azt a csomópontot adja vissza, amelyikhez kapcsolt, így a kapcsolatok láncolhatók: oszcillátor → gain → out.

### Lofi zene: akkordok és egy puha dallam

A lofi lassú, lágy („meleg”) és kicsit véletlenszerű akkordokból áll. Négy jazzes akkordot (MIDI hangszámokként írva) ismétlünk, négy másodpercenként egyet, mindegyik tetejére pedig néhány
véletlen hangot egy pentaton skálából, ami minden akkordhoz jól szól. Egy **aluláteresztő szűrő** levágja a hang magas, éles részét: ettől lesz „lofi”. Add hozzá az `engine.js`-hez:

```js file=src/audio/engine.js
const CHORDS = [
  [57, 60, 64, 67], // a-moll 7
  [53, 57, 60, 64], // F-dúr 7
  [48, 52, 55, 59], // C-dúr 7
  [55, 59, 62, 66], // G 6
]
const MELODY = [69, 72, 74, 76, 79] // egy pentaton skála

let music = null

export const startMusic = () => {
  if (music) return
  const c = audio()
  const master = c.createGain()
  master.gain.setValueAtTime(0, c.currentTime)
  master.gain.linearRampToValueAtTime(0.5, c.currentTime + 1.5) // az egész zene felerősödik
  const warm = c.createBiquadFilter()
  warm.type = 'lowpass'
  warm.frequency.value = 900
  warm.connect(master).connect(c.destination)

  let bar = 0
  const playBar = () => {
    const now = c.currentTime
    CHORDS[bar % CHORDS.length].forEach((midi) => tone(c, warm, midi, now, 4, 0.14, 'triangle'))
    ;[1, 2.5].forEach((delay) => {
      if (Math.random() < 0.6) tone(c, warm, MELODY[Math.floor(Math.random() * MELODY.length)], now + delay, 1.4, 0.1, 'sine')
    })
    bar += 1
  }
  playBar()
  music = { master, timer: setInterval(playBar, 4000) }
}

export const stopMusic = () => {
  if (!music) return
  const c = audio()
  clearInterval(music.timer)
  music.master.gain.cancelScheduledValues(c.currentTime)
  music.master.gain.setValueAtTime(music.master.gain.value, c.currentTime)
  music.master.gain.linearRampToValueAtTime(0, c.currentTime + 0.8)
  music = null
}
```

A `music` változó azt tartja, ami fut, így a „lejátszás” második kattintása nem csinál semmit, a `stopMusic` pedig tudja, mit kell leállítania: a következő ütemet ütemező időzítőt és a hangerőt, ami
0,8 másodperc alatt halkul el (egy hirtelen vágás ropogna). A már beütemezett hangok maguktól, halkan lecsengenek. A `bar % CHORDS.length` ismétli a négy akkordot a végtelenségig.

### A zenegomb

Az `App`-ban egy gomb indítja és állítja le a zenét, a kép pedig tudja, szól-e. Amikor az oldal bezárul (az effekt takarítása), a zenének le kell állnia, így egy kattintással indított hang soha
nem éli túl az oldalát:

```jsx file=src/App.jsx
import { useEffect, useState } from 'react'
import './App.css'
import { startMusic, stopMusic } from './audio/engine.js'
import Scene from './components/Scene.jsx'

const App = () => {
  const [playing, setPlaying] = useState(false)

  // Amikor a szoba bezárul, a zene leáll.
  useEffect(() => () => stopMusic(), [])

  const toggleMusic = () => {
    if (playing) stopMusic()
    else startMusic()
    setPlaying(!playing)
  }

  return (
    <main className="room">
      <h1 className="room__title">Hangulatos tanulószoba</h1>
      <Scene playing={playing} />
      <div className="room__row">
        <button type="button" className="room__button" onClick={toggleMusic} aria-pressed={playing}>
          {playing ? 'Zene ki' : 'Zene be'}
        </button>
      </div>
    </main>
  )
}

export default App
```

A `useEffect(() => () => stopMusic(), [])` furcsán néz ki, de egyszerűen olvasható: maga az effekt nem csinál semmit, és a takarító függvényt **adja vissza**, ami akkor fut, amikor a
komponens eltűnik. (A `useState` megőriz egy értéket a rajzolások között, itt a `playing`-et, és ha beállítod, újrarajzol; a `useEffect` azután futtat kódot, hogy a komponens megjelent.)

:::check Ellenőrzés
Egy éjszakai város világító ablakokkal és pislákoló csillagokkal. Kattints a „Zene be”-re: lassú, puha akkordok szólalnak meg, néha egy gyengéd hanggal a tetején, az ablakok pedig fényesebben izzanak.
A „Zene ki” elhalkítja. (Ha nem hallasz semmit, nézd meg a számítógéped és a böngészőlap hangerejét: a némított lapon egy hangszóró ikon látszik.) A kezdő szint kész: commitold.
:::

:::mistake Gyakori hiba
Az `AudioContext` elkészítése az oldal betöltésekor. A böngésző **felfüggesztve** tartja, amíg a felhasználó nem kattint, így a hang elromlottnak látszik. Készítsd el (vagy hívd a `resume()`-ot)
egy kattintáskezelőben.
:::

## Közép szint {level=2}

### Zaj: eső, kávézó és tűz

Sok természetes hang **zaj**, egy véletlen jel, szűrőkkel formálva. A fehér zaj (minden frekvencia egyformán hangos) egy felüláteresztő szűrőn át eső; egy mély, puha „barna” zaj egy sáváteresztő szűrőn át a kávézó
hangok moraja; a barna zaj egy aluláteresztő szűrőn át plusz kis véletlen pattogások tűz. Add hozzá az `engine.js`-hez:

```js file=src/audio/engine.js
// Két másodpercnyi zaj, ami hézagmentesen ismétlődik. A „barna” zaj puhább és mélyebb, mint a „fehér”.
const noiseSource = (c, kind) => {
  const buffer = c.createBuffer(1, c.sampleRate * 2, c.sampleRate)
  const data = buffer.getChannelData(0)
  let last = 0
  for (let i = 0; i < data.length; i++) {
    const white = Math.random() * 2 - 1
    last = (last + 0.02 * white) / 1.02
    data[i] = kind === 'brown' ? last * 3.5 : white
  }
  const source = c.createBufferSource()
  source.buffer = buffer
  source.loop = true
  source.start()
  return source
}

const filter = (c, type, frequency, q = 1) => {
  const node = c.createBiquadFilter()
  node.type = type
  node.frequency.value = frequency
  node.Q.value = q
  return node
}
```

A **buffer** egy rövid felvétel a memóriában. Véletlen számokkal töltjük fel (a `Math.random() * 2 - 1` -1 és 1 közötti szám, egy hanghullám tartománya), a
forrás pedig `loop`-ban játssza. A barna zajnál minden minta az előzőre támaszkodik (`last`), ami simábbá és mélyebbé teszi a hangot. Most hangonként egy **építő**:
mindegyik az `out`-ba dugja a hangját, és **egy függvényt ad vissza, ami leállítja**:

```js file=src/audio/engine.js
const BUILDERS = {
  rain: (c, out) => {
    const source = noiseSource(c, 'white')
    source.connect(filter(c, 'highpass', 900)).connect(filter(c, 'lowpass', 7000)).connect(out)
    return () => source.stop()
  },
  cafe: (c, out) => {
    const source = noiseSource(c, 'brown')
    const murmur = c.createGain()
    const wave = c.createOscillator() // egy lassú hullám felerősíti és elhalkítja a morajt, mint a hangokat
    const depth = c.createGain()
    wave.frequency.value = 0.23
    depth.gain.value = 0.35
    murmur.gain.value = 0.65
    wave.connect(depth).connect(murmur.gain)
    wave.start()
    source.connect(filter(c, 'bandpass', 650, 0.7)).connect(murmur).connect(out)
    return () => {
      source.stop()
      wave.stop()
    }
  },
  fire: (c, out) => {
    const source = noiseSource(c, 'brown')
    source.connect(filter(c, 'lowpass', 450)).connect(out)
    const crackle = setInterval(() => {
      const pop = c.createBufferSource()
      const buffer = c.createBuffer(1, 800, c.sampleRate)
      buffer.getChannelData(0).forEach((_, i, data) => (data[i] = (Math.random() * 2 - 1) * (1 - i / data.length)))
      pop.buffer = buffer
      const gain = c.createGain()
      gain.gain.value = Math.random() * 0.5
      pop.connect(filter(c, 'highpass', 1800)).connect(gain).connect(out)
      pop.start()
    }, 180)
    return () => {
      source.stop()
      clearInterval(crackle)
    }
  },
}
```

A kávézó-építőben van egy látványos trükk: egy lassú oszcillátor (másodpercenként 0,23-szor) egy **paraméterhez** (`murmur.gain`) csatlakozik, nem a hangszóróhoz. Ettől a
hangerő erősödik és halkul, így a moraj lélegzik. A tűz pattogásai apró bufferek (800 minta, egy másodperc törtrésze), amelyek hangosan indulnak és semmivé halkulnak, egy felüláteresztő szűrőn át,
180 ezredmásodpercenként egy, véletlen hangerővel.

### Hangerő hangonként

A `setAmbient(name, volume)` az az egy függvény, ami a felületnek kell: hangerő 0-tól 1-ig. 0-nál a hang leáll és elfelejtődik; 0 fölött elindul, ha még nem szól, és beállítódik a gainje. A
`setTargetAtTime` az új hangerőre csúszik, így a csúszka húzása sosem ropog:

```js file=src/audio/engine.js
const running = {}

export const setAmbient = (name, volume) => {
  const c = audio()
  let sound = running[name]
  if (volume === 0) {
    if (!sound) return
    delete running[name]
    sound.gain.gain.setTargetAtTime(0, c.currentTime, 0.1)
    setTimeout(sound.stop, 600)
    return
  }
  if (!sound) {
    const gain = c.createGain()
    gain.gain.value = 0
    gain.connect(c.destination)
    sound = running[name] = { gain, stop: BUILDERS[name](c, gain) }
  }
  sound.gain.gain.setTargetAtTime(volume * 0.6, c.currentTime, 0.1)
}

export const stopAllAmbient = () => Object.keys(running).forEach((name) => setAmbient(name, 0))
```

A hangok egy sima objektumban (`running`) élnek a Reacten kívül, mint a zene: **gépek**, nem olyasmi, amit a React rajzol. A leállítás 600 ms-mal késik, hogy a kihalkulás hallható legyen, mielőtt a forrást
elvágjuk. A keverő egy kis komponens: három csúszka egy listából. Hozd létre a `src/components/Mixer.jsx` fájlt:

```jsx file=src/components/Mixer.jsx
const SOUNDS = { rain: 'Eső', cafe: 'Kávézó', fire: 'Tűz' }

const Mixer = ({ volumes, onChange }) => (
  <section className="room__card room__mixer">
    <h2 className="room__heading">Hangkeverő</h2>
    {Object.keys(SOUNDS).map((name) => (
      <label key={name} className="room__slider">
        <span>{SOUNDS[name]}</span>
        <input type="range" min="0" max="100" value={volumes[name]} onChange={(event) => onChange(name, Number(event.target.value))} />
        <span>{volumes[name]}</span>
      </label>
    ))}
  </section>
)

export default Mixer
```

Az `App`-ban a hangerők állapotok (a csúszkáknak mutatni kell őket), és minden változás szól a motornak is; a takarítás minden hangot leállít:

```jsx file=src/App.jsx
// …ez váltja le a régi engine-importot:
import { setAmbient, startMusic, stopAllAmbient, stopMusic } from './audio/engine.js'
import Mixer from './components/Mixer.jsx'

// …az App-ban:
const [volumes, setVolumes] = useState({ rain: 0, cafe: 0, fire: 0 })

useEffect(
  () => () => {
    stopMusic()
    stopAllAmbient()
  },
  [],
)

const changeVolume = (name, value) => {
  setVolumes({ ...volumes, [name]: value })
  setAmbient(name, value / 100)
}

// …a JSX-ben, a gombok alatt:
<Mixer volumes={volumes} onChange={changeVolume} />
```

Cseréld a régi `useEffect(() => () => stopMusic(), [])` sort a fenti újra.

:::check Ellenőrzés
Húzd fel az „Eső”-t: halk zápor, a csúszkával erősödve. Add hozzá a „Tűz”-et: mély ropogás a tetején. A „Kávézó” egy lélegző morajt ad. Minden csúszkának saját hangereje van,
és együtt szólnak a zenével. Húzz egyet vissza 0-ra: elhalkul és leáll (nyisd meg a böngésző teljesítmény- vagy processzorkijelzőjét, ha akarod: egy leállított hang semmibe sem kerül).
:::

### Fókuszidőzítő

A 25 perces blokkokban tanulás egy híres technika. Az időzítő visszaszámol, és amikor lejár, egy kis csengő szól. Egy olyan időzítő, ami másodpercenként 1-et ad egy számlálóhoz, elcsúszik
(a böngészők lassítják a háttérlapok időzítőit), ezért a **befejezés idejét tároljuk**, és minden ütésnél a valódi óra alapján számoljuk ki, mennyi van hátra. Add hozzá a csengőt az `engine.js`-hez (a `tone`-t használja újra):

```js file=src/audio/engine.js
export const chime = () => {
  const c = audio()
  const now = c.currentTime
  ;[76, 83].forEach((midi, i) => tone(c, c.destination, midi, now + i * 0.35, 1.6, 0.2, 'sine'))
}
```

Hozd létre a `src/components/FocusTimer.jsx` fájlt:

```jsx file=src/components/FocusTimer.jsx
import { useEffect, useState } from 'react'

const clock = (seconds) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`

const FocusTimer = ({ onDone }) => {
  const [minutes, setMinutes] = useState(25)
  const [left, setLeft] = useState(25 * 60)
  const [endsAt, setEndsAt] = useState(null) // null: nem fut

  useEffect(() => {
    if (endsAt === null) return
    const id = setInterval(() => {
      const seconds = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000))
      setLeft(seconds)
      if (seconds === 0) {
        setEndsAt(null)
        onDone(minutes)
      }
    }, 250)
    return () => clearInterval(id)
  }, [endsAt])

  const chooseMinutes = (value) => {
    setMinutes(value)
    setLeft(value * 60)
  }
  const reset = () => {
    setEndsAt(null)
    setLeft(minutes * 60)
  }

  return (
    <section className="room__card room__timer">
      <h2 className="room__heading">Fókuszidőzítő</h2>
      <div className="room__clock" role="timer">
        {clock(left)}
      </div>
      <div className="room__row">
        <label>
          Perc{' '}
          <input className="room__input" style={{ width: 70 }} type="number" min="1" max="90" value={minutes} disabled={endsAt !== null} onChange={(event) => chooseMinutes(Math.max(1, Number(event.target.value)))} />
        </label>
        {endsAt === null ? (
          <button type="button" className="room__button" onClick={() => setEndsAt(Date.now() + left * 1000)}>
            Indítás
          </button>
        ) : (
          <button type="button" className="room__button" onClick={() => setEndsAt(null)}>
            Szünet
          </button>
        )}
        <button type="button" className="room__button room__button--ghost" onClick={reset}>
          Újra
        </button>
      </div>
    </section>
  )
}

export default FocusTimer
```

Az `endsAt` a „fut” egész állapota: a `null` leállítva, egy időpont pedig azt jelenti, hogy addig fut. Az effekt másodpercenként négyszer ellenőriz, **csak amíg fut**; a szünet az `endsAt`-et visszaállítja
`null`-ra, a takarítás pedig leállítja az ellenőrzést. A szünet megtartja a `left`-et, és az újabb „Indítás” abból számol új befejezési időt. Az `App`-ban:

```jsx file=src/App.jsx
// …ez váltja le az engine-importot:
import { chime, setAmbient, startMusic, stopAllAmbient, stopMusic } from './audio/engine.js'
import FocusTimer from './components/FocusTimer.jsx'

// …a JSX-ben, a keverő alatt:
<FocusTimer onDone={() => chime()} />
```

:::check Ellenőrzés
Állítsd a perceket 1-re, és nyomd meg az „Indítás”-t: az óra másodpercenként visszaszámol, a „Szünet” megállítja, az „Indítás” ugyanabból a másodpercből folytatja. 00:00-nál egy kéthangú csengő szól. Válts lapot egy időre,
és gyere vissza: az idő még mindig helyes. A középső szint kész: commitold.
:::

## Haladó szint {level=3}

### Második téma: egy erdő

Egy szobának legyen választható hangulata. Egy második kép, egy erdő alkonyatkor, a `Scene.jsx`-be kerül a `City` mellé, a `Scene` pedig kap egy `theme` propot:

```jsx file=src/components/Scene.jsx
const TREES = [20, 52, 96, 140, 178, 226, 262, 300, 346, 380]

const Forest = () => (
  <>
    <defs>
      <linearGradient id="sky-forest" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#083f58" />
        <stop offset="1" stopColor="#017b6b" />
      </linearGradient>
    </defs>
    <rect width="400" height="220" fill="url(#sky-forest)" />
    <Stars />
    <circle cx="80" cy="50" r="20" fill="#fff4d6" />
    <path d="M0 170 Q100 120 200 160 T400 150 V220 H0 Z" fill="#06404a" />
    <path d="M0 190 Q120 150 240 185 T400 175 V220 H0 Z" fill="#042a33" />
    {TREES.map((x, i) => (
      <path key={x} d={`M${x} ${200 - (i % 3) * 8} l-16 40 h32 z M${x} ${176 - (i % 3) * 8} l-12 32 h24 z`} fill="#031d24" />
    ))}
    <g className="room__window-light" fill="#feb800">
      {[[60, 150], [130, 168], [210, 140], [290, 160], [350, 145]].map(([x, y]) => (
        <circle key={x} className="room__star" cx={x} cy={y} r="2.4" />
      ))}
    </g>
  </>
)

// …és a Scene választ:
const Scene = ({ theme, playing }) => (
  <svg className={playing ? 'room__scene is-playing' : 'room__scene'} viewBox="0 0 400 220" role="img" aria-hidden="true">
    {theme === 'forest' ? <Forest /> : <City />}
  </svg>
)
```

Az elemek ugyanazok (ég, hold, formák, az izzó csoport), csak az adat más. Minden fa két háromszög egy útvonallal rajzolva (az `l` relatív vonalat húz, a `z` zár); a szentjánosbogarak
a pislákoló osztályt használják újra. A `src/useLocalStorage.js`-ben kész `useLocalStorage` úgy működik, mint a `useState`, de a böngészőben is megőrzi az értéket. A választás mentett beállítás, így a szoba úgy van, ahogy hagytad:

```jsx file=src/App.jsx
import { useLocalStorage } from './useLocalStorage.js'

// …az App-ban:
const [theme, setTheme] = useLocalStorage('room-theme', 'city')

// …a JSX-ben: <Scene theme={theme} playing={playing} />, és a zenegomb mellett:
{['city', 'forest'].map((name) => (
  <button key={name} type="button" className={theme === name ? 'room__choice is-active' : 'room__choice'} aria-pressed={theme === name} onClick={() => setTheme(name)}>
    {name === 'city' ? 'Éjszakai város' : 'Erdő'}
  </button>
))}
```

### Teendőlista a szobában

Egy kis teendőlista, egy komponensként, saját mentett feladatokkal: a feladatok egy [[tömbben|array]] vannak, és minden változás új tömböt készít, a régit nem írja át. Hozd létre a `src/components/Todos.jsx` fájlt:

```jsx file=src/components/Todos.jsx
import { useState } from 'react'
import { useLocalStorage } from '../useLocalStorage.js'

const Todos = () => {
  const [tasks, setTasks] = useLocalStorage('room-tasks', [])
  const [text, setText] = useState('')

  const add = (event) => {
    event.preventDefault()
    if (text.trim() === '') return
    setTasks([...tasks, { id: crypto.randomUUID(), text: text.trim(), done: false }])
    setText('')
  }

  return (
    <section className="room__card">
      <h2 className="room__heading">Mit tanulsz ma?</h2>
      <form className="room__form" onSubmit={add}>
        <input className="room__input" value={text} onChange={(event) => setText(event.target.value)} placeholder="Új feladat" aria-label="Új feladat" />
        <button type="submit" className="room__button">
          Hozzáad
        </button>
      </form>
      <ul className="room__list">
        {tasks.map((task) => (
          <li key={task.id} className="room__item">
            <input type="checkbox" className="room__check" checked={task.done} onChange={() => setTasks(tasks.map((item) => (item.id === task.id ? { ...item, done: !item.done } : item)))} />
            <span className={task.done ? 'room__text room__done' : 'room__text'}>{task.text}</span>
            <button type="button" className="room__icon" aria-label={`Törlés: ${task.text}`} onClick={() => setTasks(tasks.filter((item) => item.id !== task.id))}>
              ×
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default Todos
```

Az `App`-ban importáld (`import Todos from './components/Todos.jsx'`), és tedd a `<Todos />`-t az időzítő alá. A hozzáadás, a kipipálás (`map`-pel) és a törlés (`filter`-rel) elfér egy rövid fájlban.

### Tanulási statisztika

Minden befejezett fókuszblokk egy **munkamenet**: egy dátum és a percek. Mentjük őket, egy kis komponens pedig az utolsó 7 napot oszlopokként mutatja, a mai és az összes perccel. Az `App`-ban:

```jsx file=src/App.jsx
import Stats from './components/Stats.jsx'

// …az App-ban:
const [sessions, setSessions] = useLocalStorage('room-sessions', [])

const focusDone = (minutes) => {
  chime()
  setSessions([...sessions, { date: new Date().toLocaleDateString('sv-SE'), minutes }])
}

// …a JSX-ben: <FocusTimer onDone={focusDone} /> és <Stats sessions={sessions} />
```

Hozd létre a `src/components/Stats.jsx` fájlt:

```jsx file=src/components/Stats.jsx
const Stats = ({ sessions }) => {
  const day = (offset) => {
    const date = new Date()
    date.setDate(date.getDate() - offset)
    return date.toLocaleDateString('sv-SE')
  }
  const minutesOn = (date) => sessions.filter((session) => session.date === date).reduce((sum, session) => sum + session.minutes, 0)
  const days = Array.from({ length: 7 }, (_, i) => day(6 - i)).map((date) => ({ date, minutes: minutesOn(date) }))
  const most = Math.max(30, ...days.map((item) => item.minutes))

  return (
    <section className="room__card">
      <h2 className="room__heading">Tanulási statisztika</h2>
      <div className="room__stats" aria-hidden="true">
        {days.map((item) => (
          <div key={item.date} className="room__stat-bar" title={`${item.date}: ${item.minutes}`} style={{ height: `${(item.minutes / most) * 100}%` }} />
        ))}
      </div>
      <p className="room__hint">
        Ma: {minutesOn(day(0))} perc · Összesen: {sessions.reduce((sum, session) => sum + session.minutes, 0)} perc
      </p>
    </section>
  )
}

export default Stats
```

Az oszlopok sima `div`-ek százalékos magassággal: ilyen egyszerű dologhoz nem kell grafikonkönyvtár. A `Math.max(30, …)` megakadályozza, hogy egy rövid munkamenet után az oszlopok kitöltsék az egész dobozt.
A `...days.map(…)` a listát a `Math.max` különálló argumentumaivá szórja szét.

:::check Ellenőrzés
Állítsd az időzítőt 1 percre, és hagyd lejárni: a csengő szól, és egy oszlop jelenik meg a mai napra, „Ma: 1 perc”-cel. Válts az „Erdő”-re: egy zöld alkony világító szentjánosbogarakkal; frissíts, és megmarad.
Vegyél fel néhány feladatot, és pipálj ki egyet. A lecke kész: commitold.
:::

:::try Próbáld ki
Adj egy bakelit-ropogást a keverőhöz: nagyon halk rövid pattogások egy felüláteresztő szűrőn át, mint a tűz, de ritkábban. Vagy tedd lassabbá-gyorsabbá a zenét egy csúszkával: a `4000` intervallum és a hangok hossza
az a két szám, amit hozzá kell kötni.
:::

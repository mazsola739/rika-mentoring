# Mit építünk?

Egy zongora, amin játszhatsz az egérrel és a számítógép billentyűzetével is. Nincs benne hangfájl: minden hangot **élőben, a
böngészőben** készít a Web Audio API, a hanggenerátorok beépített szerszámosládája. Ez a lecke ezért három dologról szól: egy felület
felépítéséről egy **tömbből** (a zongora tizenhárom billentyű, nem fogsz tizenhárom gombot kézzel megírni), a **billentyűzetre** reagálásról
(események bármelyik gombon kívül), és a **hangkeltésről**.

:::levels
- Egy sor zongorabillentyű, amik kattintásra hangot adnak. | kb. 1,5 óra
- Játék a számítógép billentyűzetén, oktáv és hangszín választása. | kb. 2 óra
- A játékod felvétele és visszajátszása. | kb. 1,5 óra
:::

**Jó, ha ismered (ajánlott, nem kötelező):** komponensek, props, állapot, `useEffect`. Mindegyiket elmagyarázzuk, amikor először előkerül. Kell hozzá egy hangszóró vagy fülhallgató.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 17-piano/start https://github.com/mazsola739/rika-mentoring.git piano
cd piano
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `piano` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldal a "Musical Instrument" címet mutatja. A `src/App.css` kész (osztályok: `piano`, `piano__keys`, `piano__key`, …). A
`src/notes.js` egy oktáv tizenhárom hangját tartalmazza: a nevét, a frekvenciáját hertzben (milyen gyorsan rezeg a hanghullám: nagyobb
szám magasabb hang), hogy fekete billentyű-e, és hogy melyik számítógépes billentyű szólaltatja meg.
:::

### Billentyűk egy tömbből

A zongora adat: hangok listája. A felület ebből következik a `map`-pel. A fehér billentyűk egymás mellett vannak; minden fekete billentyű két
fehér **határán** ül. Végigmegyünk tehát a listán, minden fehér hangnak csinálunk egy rekeszt, és a rákövetkező fekete hangot ugyanabba a
rekeszbe tesszük (a CSS ráhelyezi az élre). Először maga a billentyű, `src/components/Key.jsx`:

```jsx file=src/components/Key.jsx
function Key({ note, down, onPress, onRelease }) {
  const color = note.black ? 'piano__key--black' : 'piano__key--white'
  return (
    <button
      type="button"
      className={`piano__key ${color}${down ? ' is-down' : ''}`}
      aria-label={note.name}
      aria-pressed={down}
      onPointerDown={() => onPress(note)}
      onPointerUp={() => onRelease(note)}
      onPointerLeave={() => down && onRelease(note)}
    >
      {note.key.toUpperCase()}
    </button>
  )
}

export default Key
```

`onClick` helyett mutató-eseményeket (pointer) használunk, mert a zongorának a **lenyomás pillanatában** kell szólnia, nem akkor, amikor
az egérgomb felengedett (és a mutató-események érintőképernyőn is működnek). A `note`, `down`, `onPress` és `onRelease` [[prop|props]]: bemenetek, amelyeket az `App` ad a komponensnek. Az `onPointerLeave` elengedi a billentyűt, ha lenyomva
csúszol el róla. A felirat azt a számítógépes billentyűt mutatja, ami a hangot játssza (a középső szinttől használjuk). Most az `App`:

```jsx file=src/App.jsx mark=1-3,5,8-9,16-30
import { useState } from 'react'
import './App.css'
import Key from './components/Key.jsx'
import { NOTES } from './notes.js'

function App() {
  const [down, setDown] = useState([]) // a lenyomott billentyűk, a számítógépes billentyűjükkel

  const press = (note) => setDown((old) => (old.includes(note.key) ? old : [...old, note.key]))
  const release = (note) => setDown((old) => old.filter((id) => id !== note.key))

  return (
    <main className="piano">
      <h1 className="piano__title">Interaktív zongora</h1>

      <div className="piano__keys" role="group" aria-label="Zongora">
        {NOTES.map((note, i) =>
          note.black ? null : (
            <div key={note.key} className="piano__slot">
              <Key note={note} down={down.includes(note.key)} onPress={press} onRelease={release} />
              {NOTES[i + 1]?.black && (
                <Key note={NOTES[i + 1]} down={down.includes(NOTES[i + 1].key)} onPress={press} onRelease={release} />
              )}
            </div>
          ),
        )}
      </div>
    </main>
  )
}

export default App
```

A `down` azoknak a billentyűknek a listája, amik épp le vannak nyomva; [[állapot|state]]-ben tartjuk (`useState`: megjegyzett érték, amelynek változása újrarajzolja a képernyőt). A rekeszek `key`-e egyedi érték, amelyről a React megkülönbözteti a lista elemeit. A `NOTES[i + 1]?.black` a **következő** hangról kérdez, és a `?.` a
lista végén is biztonságossá teszi, ahol nincs következő.

:::check Ellenőrzés
Tizenhárom billentyű jelenik meg: nyolc fehér és öt fekete, a határokon ülve. Nyomj meg egyet és tartsd: zöld, amíg tartod. Hang még nincs.
:::

### Hangot csinálunk

A **Web Audio API** építőelemek halmaza, amiket úgy kötsz össze, mint egy szintetizátort: egy **oszcillátor** adott frekvenciájú hangot
állít elő, egy **gain** csomópont a hangerőt szabályozza, a **destination** pedig a hangszóród. Láncba kötjük őket. Hozd létre a
`src/sound.js` fájlt:

```jsx file=src/sound.js mark=1,4-5,7-10,12-15,17-19
let context // az első hangnál jön létre: a böngészők csak kattintás vagy billentyűleütés után engednek hangot

// Egy hangot játszik le: egy oszcillátor (hanggenerátor) rövid felfutással és lassú lecsengéssel.
export function playNote(freq, type = 'sine') {
  context ??= new AudioContext()
  if (context.state === 'suspended') context.resume()

  const oscillator = context.createOscillator()
  const gain = context.createGain()
  oscillator.type = type
  oscillator.frequency.value = freq

  const now = context.currentTime
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(0.4, now + 0.02) // gyors felfutás
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2) // lassú lecsengés

  oscillator.connect(gain).connect(context.destination)
  oscillator.start(now)
  oscillator.stop(now + 1.2)
}
```

A hangerő szinte semmiről 0,4-re megy 0,02 másodperc alatt, és kb. egy másodperc alatt halkul el: ezen a **burkológörbén** (envelope) múlik,
hogy a hang ne csattanással kezdődjön és érjen véget, mint egy kapcsoló; egy igazi hangszer sosem szól úgy. Az `exponentialRamp…` nem érheti el
pontosan a 0-t, ezért 0,0001-et használunk. A `context ??= new AudioContext()` csak az első alkalommal hozza létre a contextet (a `??=` akkor
ad értéket, ha a bal oldal üres). A böngészők addig nem engednek hangot, amíg a felhasználó nem tett valamit az oldalon; egy billentyű-
lenyomás ilyen, így itt létrehozni biztonságos. Minden hang saját kis oszcillátort kap, amit a leállás után eldobunk: az API így való.
Hívd a `press`-ből:

```jsx file=src/App.jsx mark=1,3-5
import { playNote } from './sound.js'

// …az App-ban a press így alakul:
const press = (note) => {
  playNote(note.freq)
  setDown((old) => (old.includes(note.key) ? old : [...old, note.key]))
}
```

:::check Ellenőrzés
Kattints a billentyűkre: mindegyik tiszta hangot ad, balról jobbra emelkedve. Két gyors kattintás szépen átfedi egymást. Commitold a kezdő
szintet.
:::

:::mistake Gyakori hiba
A `new AudioContext()` létrehozása a fájl tetején, bármilyen kattintás előtt. A böngésző "felfüggesztve" indítja, és csendben marad, csak egy
konzolfigyelmeztetés jön. Hozd létre (vagy `resume()`-old) egy felhasználói művelet kezelőjében.
:::

## Középső szint {level=2}

### A számítógép billentyűzete

Egy igazi zenész tíz ujjal játszik, és a billentyűzet gombjainak kiosztása ehhez igazodik: a kezdősor (`A S D F G H J K`) a fehér
billentyűké, a fölötte lévő sor a feketéké. A `keydown` és `keyup` eseményeket az egész ablakon figyeljük, egy effektben ([[useEffect]]: a rajzolás után futó kód), ami hozzáadja
a figyelőket, a takarítójában (az effekt által visszaadott függvényben) pedig eltávolítja őket:

```jsx file=src/App.jsx
// …az App-ban, a release után:
useEffect(() => {
  const noteFor = (event) => NOTES.find((note) => note.key === event.key.toLowerCase())
  const onDown = (event) => {
    const note = noteFor(event)
    const typing = ['SELECT', 'INPUT'].includes(event.target.tagName) // a legördülő is használja a betűket
    if (note && !typing && !event.repeat && !event.ctrlKey && !event.metaKey) press(note)
  }
  const onUp = (event) => {
    const note = noteFor(event)
    if (note) release(note)
  }
  window.addEventListener('keydown', onDown)
  window.addEventListener('keyup', onUp)
  return () => {
    window.removeEventListener('keydown', onDown)
    window.removeEventListener('keyup', onUp)
  }
}, [])
```

Egy lenyomva tartott billentyűnél a billentyűzet újra meg újra `keydown`-t küld; ezekre az ismétlésekre az `event.repeat` igaz, és
figyelmen kívül hagyjuk őket, így a lenyomva tartott billentyű egyszer szól. A ++Ctrl++ és ++Cmd++ kombinációkat is kihagyjuk, így a
++Ctrl++ + ++R++ (újratöltés) nem szólaltat meg hangot. Amíg egy legördülő van fókuszban, a betűk az övéi (a `typing` sor). (Add a `useEffect`-et a
`react` importhoz.)

:::check Ellenőrzés
Nyomd meg az ++A++, ++S++, ++D++ billentyűt: a hangok megszólalnak, és a billentyűk világítanak, amíg lenyomva tartod; a ++W++ és ++E++ a feketéket
játssza. Tartsd lenyomva az ++A++-t: egy hang, nem sorozat. Nyomj meg három billentyűt együtt: akkord.
:::

### Oktávok és hangszínek

Egy másik oktáv ugyanaz a hang **kétszeres** frekvencián (egy oktávval följebb) vagy felén (lejjebb). A 4. alapoktávból tehát a
`freq * 2 ** (octave - 4)` bármelyik oktávot adja: a 3. a fele, az 5. a kétszerese. A hangszín csak az a **hullámforma**, amit az oszcillátor
állít elő: a `sine` lágy, a `triangle` olyan, mint egy fuvola, a `square` mint egy régi játék, a `sawtooth` pedig vonósszerűen berreg. A `type`-ot
már átadjuk a `playNote`-nak. Két legördülő, és a `press` olvassa őket:

```jsx file=src/App.jsx mark=1-2,4-8,10-13,16-27
const OCTAVES = [3, 4, 5]
const INSTRUMENTS = ['sine', 'triangle', 'square', 'sawtooth']

// …az App-ban:
const [octave, setOctave] = useState(4)
const [instrument, setInstrument] = useState('sine')

const press = (note) => {
  playNote(note.freq * 2 ** (octave - 4), instrument)
  setDown((old) => (old.includes(note.key) ? old : [...old, note.key]))
}

// …a billentyűzet-effekt most újra indul, ha változnak: }, [octave, instrument])

// …a JSX-ben, a billentyűk fölött:
<div className="piano__bar">
  <label className="piano__field">
    Oktáv
    <select className="piano__input" value={octave} onChange={(event) => setOctave(Number(event.target.value))}>
      {OCTAVES.map((value) => (
        <option key={value} value={value}>{value}</option>
      ))}
    </select>
  </label>
  <label className="piano__field">
    Hangszín
    <select className="piano__input" value={instrument} onChange={(event) => setInstrument(event.target.value)}>
      {INSTRUMENTS.map((name) => (
        <option key={name} value={name}>{name}</option>
      ))}
    </select>
  </label>
</div>
```

A függőségi lista számít: az effekt figyelői annak a rajzolásnak a `press`-ére emlékeznek, amiben létrejöttek, ezért az oktáv változásakor az
effektet újra létre kell hozni, különben a billentyűzet a régi oktávot játszaná tovább.

:::check Ellenőrzés
A 3. oktáv mélyebben, az 5. magasabban szól, egérrel és billentyűzettel is (a legördülő használata után kattints az oldal egy üres részére, hogy a betűk újra a zongoráé legyenek). A hangszín váltása ugyanazt a hangot lágyabbá vagy élesebbé teszi.
Commitold a középső szintet.
:::

## Haladó szint {level=3}

### Felvétel és visszajátszás

A felvevő megjegyzi, **mit** és **mikor** játszottál: `{ freq, type, at }` elemek listája, ahol az `at` a felvétel kezdete óta eltelt
ezredmásodperc. A lista felvétel közben nem látszik, ezért egy refben él (`useRef`: egy doboz, amelynek a `.current` értéke megmarad a rajzolások között, és a változtatása nem rajzol újra); az állapot csak azt mondja
meg, hogy épp felveszünk-e, hogy a gombok változhassanak. Az `id` a billentyű azonosítója, hogy a visszajátszásnál kivilágíthassuk:

```jsx file=src/App.jsx
import { useEffect, useRef, useState } from 'react'

// …az App-ban:
const [mode, setMode] = useState('idle') // idle, recording
const [recorded, setRecorded] = useState([])
const recording = useRef({ start: 0, notes: [] })

// …press: játszik, és felvételkor fel is jegyzi
const press = (note) => {
  const freq = note.freq * 2 ** (octave - 4)
  playNote(freq, instrument)
  setDown((old) => (old.includes(note.key) ? old : [...old, note.key]))
  if (mode === 'recording') recording.current.notes.push({ id: note.key, freq, type: instrument, at: Date.now() - recording.current.start })
}

const startRecording = () => {
  recording.current = { start: Date.now(), notes: [] }
  setMode('recording')
}
const stopRecording = () => {
  setRecorded(recording.current.notes)
  setMode('idle')
}
```

(A billentyűzet-effekt függőségei közé most a `mode` is bekerül, ugyanazért, mint az oktáv.) A visszajátszás azt jelenti, hogy a böngészőt
megkérjük, tegyen valamit **később**: minden hangra `setTimeout(play, at)`. Az összes időzítő számát egy refben tartjuk, hogy egy új
visszajátszás vagy az oldal elhagyása a régieket a `clearTimeout`-tal törölhesse:

```jsx file=src/App.jsx mark=1,3-12,13
const timers = useRef([])

const playBack = () => {
  timers.current.forEach(clearTimeout)
  timers.current = recorded.flatMap((item) => [
    setTimeout(() => {
      playNote(item.freq, item.type)
      setDown((old) => [...old, item.id])
    }, item.at),
    setTimeout(() => setDown((old) => old.filter((id) => id !== item.id)), item.at + 200),
  ])
}
useEffect(() => () => timers.current.forEach(clearTimeout), [])
```

Az utolsó sor egy effekt, ami az elején nem csinál semmit, a takarítójában pedig törli az összes időzítőt, amikor a komponens eltűnik.
Minden hangnak két időzítője van: az egyik lejátssza és kivilágítja a billentyűt, a másik 200 ms-mal később kikapcsolja a fényt. A `flatMap` a
párokból egy lapos időzítőszám-listát csinál. A gombok a sávban:

```jsx file=src/App.jsx
{mode === 'recording' ? (
  <button type="button" className="piano__button" onClick={stopRecording}>Leállít</button>
) : (
  <button type="button" className="piano__button piano__button--ghost" onClick={startRecording}>Felvétel</button>
)}
<button type="button" className="piano__button piano__button--ghost" disabled={recorded.length === 0 || mode === 'recording'} onClick={playBack}>
  Lejátszás
</button>
{mode === 'recording' && <span className="piano__recording">Felvétel folyik…</span>}
```

:::check Ellenőrzés
Nyomd meg a "Felvétel" gombot, játssz egy rövid dallamot, nyomd meg a "Leállít"-ot, majd a "Lejátszás"-t: ugyanazok a hangok szólnak ugyanazzal
a ritmussal, és a billentyűk világítanak. A hangszín váltása lejátszás előtt nem változtat a felvételen. A "Lejátszás" le van tiltva, amíg nincs
mit lejátszani.
:::

:::try Próbáld ki
Mentsd a felvételt a `localStorage`-ba (`localStorage.setItem` és `JSON.stringify`, visszaolvasás `JSON.parse`-szal), hogy frissítés után is megmaradjon. Vagy adj egy "tanuló" módot: egy rövid
dallam billentyűnevek listájaként, a következő billentyű kiemelve, és egy helyes leütés a következőre lép. A Web Audio API ennél sokkal több
hangszintézist is tud: próbáld ki a `createBiquadFilter()`-t az oszcillátor és a gain közé a melegebb hangért, MIDI-billentyűzethez pedig nézd meg a
`navigator.requestMIDIAccess()`-t (Chrome és Edge).
:::

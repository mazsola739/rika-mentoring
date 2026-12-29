# Mit építünk?

Egy gépelési sebességmérő: megjelenik egy szöveg, te legépeled, és az app megmondja, milyen gyorsan és mennyire pontosan tetted. Kis
app, nagy tanulsággal: a stopperóra. Az **idő** az új hozzávaló. Mikor indul az óra? Hol tartsunk egy értéket, ami változik, de
nem kell tőle újrarajzolni a képernyőt? Hogyan állítsunk le egy időzítőt? Ezek a kérdések vezetnek a `useRef`-hez, a `setInterval`-hoz és
a `useEffect` takarító függvényéhez.

A szövegek a `src/passages.js` fájlban vannak, erre a leckére írtuk őket, így nincs mit letölteni.

:::levels
- Egy szöveg legépelése, az idő mérése és a karakter/perc kiírása. | kb. 1,5 óra
- Minden karakter élő színezése, szó/perc és pontosság, és időzített mód (30 vagy 60 másodperc). | kb. 2 óra
- Az eredményeid története a rekorddal, a böngészőben mentve és kis oszlopdiagramként kirajzolva. | kb. 1,5 óra
:::

**Jó, ha ismered (ajánlott, nem kötelező):** komponensek, props, állapot, `useEffect`, `localStorage`. Mindegyiket elmagyarázzuk, amikor először előkerül.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 16-typing-test/start https://github.com/mazsola739/rika-mentoring.git typing-test
cd typing-test
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `typing-test` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldal a "Typing Speed Test" címet mutatja. A `src/App.css` kész (osztályok: `typing`, `typing__text`, …), a `src/passages.js`
öt szöveget tartalmaz (szövegek tömbje: írhatsz hozzá sajátot), a `src/useLocalStorage.js` pedig egy kész [[hook]], amely egy értéket a böngészőben tart meg (a haladó szinten használjuk). A szövegek
angolul vannak, és mindkét útmutató ugyanazt használja; nyugodtan írj magyar szöveget is a tömbbe.
:::

### Egy szöveg és egy doboz

Az app indulásakor válassz egy véletlen szöveget, és hagyd, hogy a felhasználó egy szövegdobozba gépeljen. A szöveg [[állapot|state]] (`useState`: megjegyzett érték, amelynek változása újrarajzolja a képernyőt; gépelés
közben ugyanannak kell maradnia, de az "Újra" után újat kapunk), és a legépelt szöveg is az. A `useState(() => pick(PASSAGES))` egy
**függvényt** ad át: a React egyszer hívja meg, az első rajzoláskor, így nem választunk új véletlen szöveget minden rajzolásnál.

```jsx file=src/App.jsx
import { useState } from 'react'
import './App.css'
import { PASSAGES } from './passages.js'

const pick = (list) => list[Math.floor(Math.random() * list.length)]

function App() {
  const [text] = useState(() => pick(PASSAGES))
  const [typed, setTyped] = useState('')

  return (
    <main className="typing">
      <h1 className="typing__title">Gépelési sebességmérő</h1>
      <p className="typing__text">{text}</p>
      <textarea
        className="typing__input typing__area"
        value={typed}
        placeholder="Kezdj el gépelni, az óra az első betűnél indul…"
        autoFocus
        aria-label="Gépelési sebességmérő"
        onChange={(event) => setTyped(event.target.value)}
      />
    </main>
  )
}

export default App
```

A `Math.random()` 0 és 1 közötti szám (az 1 nélkül); a lista hosszával szorozva és lefelé kerekítve a lista egy érvényes indexe.

:::check Ellenőrzés
Megjelenik egy szöveg, és az alatta lévő doboz fókuszban van: a gépelésed látszik. Töltsd újra párszor: más szövegek jönnek.
:::

### A stopperóra

Mikor indul az óra? Az **első** betűnél, nem az oldal megnyitásakor. Meg kell jegyeznünk ezt a pillanatot, de egy képernyő sem mutatja,
ezért nem állapotba való (az állapot változása újrarajzolja az oldalt, itt pedig nincs mit újrarajzolni). Olyan értékre, aminek
rajzolások között meg kell maradnia, de nem okozhat rajzolást, a Reactnek ott a `useRef`: egy doboz, aminek a `.current` értékét
szabadon olvashatod és változtathatod.

:::concept useRef
A `useRef(initial)` egy `{ current: initial }` objektumot ad, ami minden rajzoláskor ugyanaz az objektum marad. A `ref.current`
változtatása **nem** rajzolja újra a komponenst. Két használata: olyan érték tartása, amit egy képernyő sem mutat (egy kezdési idő, egy
időzítő száma), és az oldal egy elemére mutatás (`<textarea ref={inputRef}>`, aztán `inputRef.current.focus()`).
:::

Azt is tudnunk kell, hol tartunk: `'idle'` (még nem gépeltünk), `'running'`, `'done'` (az egész szöveg le van gépelve). Az eredmény az első
és az utolsó betű között eltelt idő. Cseréld le az állapotsorokat és a kezelőt az `App`-ban:

```jsx file=src/App.jsx
import { useRef, useState } from 'react'

// …az App-ban:
const [text, setText] = useState(() => pick(PASSAGES))
const [typed, setTyped] = useState('')
const [status, setStatus] = useState('idle') // idle, running, done
const [elapsed, setElapsed] = useState(0) // ezredmásodperc
const startRef = useRef(0) // mikor gépelték az első betűt
const inputRef = useRef(null)

const onType = (event) => {
  if (status === 'done') return
  const value = event.target.value
  if (status === 'idle') {
    startRef.current = Date.now()
    setStatus('running')
  }
  setTyped(value)
  if (value.length >= text.length) {
    setElapsed(Date.now() - startRef.current)
    setStatus('done')
  }
}

// …a JSX-ben a textarea ezt kapja:
<textarea ref={inputRef} … onChange={onType} />
```

A `Date.now()` az aktuális idő ezredmásodpercek számaként, két ilyen különbsége tehát időtartam. A szöveg akkor kész, ha a legépelt szöveg
olyan hosszú, mint az eredeti, jól vagy rosszul: egy elírás nem állít meg, csak később a pontosságon látszik.

### Az eredmény és az "Újra"

A karakter/perc a legépelt karakterek száma osztva az eltelt percekkel. Az `elapsed` ezredmásodpercben van, egy perc tehát `60000`. Az
eredményt akkor mutatjuk, ha az állapot `'done'`, egy gombbal, ami új kört indít:

```jsx file=src/App.jsx mark=1-8,12-17
const restart = () => {
  setText(pick(PASSAGES))
  setTyped('')
  setStatus('idle')
  setElapsed(0)
  inputRef.current.focus()
}

const cpm = Math.round(typed.length / (Math.max(elapsed, 1000) / 60000))

// …a JSX-ben, a textarea alatt:
{status === 'done' && (
  <div className="typing__result">
    <span>{cpm} karakter/perc</span>
    <button type="button" className="typing__button" onClick={restart}>Újra</button>
  </div>
)}
```

A `Math.max(elapsed, 1000)` megvéd az apró idővel való osztástól (egy bemásolt szöveg abszurd sebességet adna).

:::check Ellenőrzés
Gépeld le az egész szöveget: az utolsó karakternél egy zöld doboz mutatja "NN karakter/perc"-et egy "Újra" gombbal; a további gépelés nem
változtat semmin. Az "Újra" új szöveget, üres dobozt és fókuszban lévő kurzort ad. Commitold a kezdő szintet.
:::

:::mistake Gyakori hiba
A kezdési időt állapotba tenni: `useState(0)` és `setStart(Date.now())`. Működik, de minden változás feleslegesen újrarajzolja az oldalt,
és ami rosszabb, beállítás után azonnal olvasva a **régi** értéket kapod (az állapotváltozás a következő rajzoláskor érkezik). A ref
azonnal változik.
:::

## Középső szint {level=2}

### Színezzünk minden karaktert

A gépelési teszt sokkal jobb, ha gépelés közben látod a hibáidat. Bontsd karakterekre a szöveget, és adj mindegyiknek osztályt: `correct`,
`wrong`, `current` (a következő legépelendő) vagy `pending`. Saját komponens, `src/components/Passage.jsx`:

```jsx file=src/components/Passage.jsx mark=2-3,5-9
// A legépelendő szöveg, karakterenként egy <span>, a gépelés szerint színezve.
function Passage({ text, typed }) {
  return (
    <p className="typing__text">
      {[...text].map((char, i) => {
        let state = 'pending'
        if (i < typed.length) state = typed[i] === char ? 'correct' : 'wrong'
        else if (i === typed.length) state = 'current'
        return (
          <span key={i} className={`typing__char is-${state}`}>
            {char}
          </span>
        )
      })}
    </p>
  )
}

export default Passage
```

A `[...text]` a karakterek tömbjét adja. Az index itt jó `key`: a lista sosem rendeződik át, csak színt vált. Az `App`-ban a
`<p className="typing__text">` sort cseréld `<Passage text={text} typed={typed} />`-re (és importáld).

:::check Ellenőrzés
Gépelés közben a helyes betűk zöldek, a hibás piros hátteret kap, a következőnek pedig aláhúzása van. Törölj egy betűt a
++Backspace++-szel: visszaáll a normálra.
:::

### Szó/perc és pontosság

A gépelők sebességét **szó/percben** mérik, ahol egy "szó" megegyezés szerint öt karakter (hogy a hosszú és rövid szavak ne számítsanak).
Csak a **helyes** karakterek számítanak, különben a vaktában ütögetés nyerne. A **pontosság** a helyes karakterek osztva a legépeltekkel.
Tedd a számolást saját fájlba, `src/stats.js`, egy sima függvénybe, ami egymagában is kipróbálható:

```jsx file=src/stats.js
// Mennyire jól gépelték le a szöveget `ms` ezredmásodperc alatt.
export function speed(typed, text, ms) {
  const correct = [...typed].filter((char, i) => char === text[i]).length
  const minutes = Math.max(ms, 1000) / 60000 // apró idővel sosem osztunk
  return {
    cpm: Math.round(typed.length / minutes),
    wpm: Math.round(correct / 5 / minutes), // egy "szó" megegyezés szerint 5 karakter
    accuracy: typed.length === 0 ? 100 : Math.round((correct / typed.length) * 100),
  }
}
```

Az `App`-ban ez váltja a `cpm` sort: `const result = speed(typed, text, elapsed)`. Mutasd a három számot a szöveg fölött:

```jsx file=src/App.jsx mark=1,3-17,19
import { speed } from './stats.js'

// …a JSX-ben, a cím alatt:
<dl className="typing__stats">
  <div className="typing__stat">
    <dt>Idő</dt>
    <dd>{Math.floor(elapsed / 1000)} s</dd>
  </div>
  <div className="typing__stat">
    <dt>Szó/perc</dt>
    <dd>{result.wpm}</dd>
  </div>
  <div className="typing__stat">
    <dt>Pontosság</dt>
    <dd>{result.accuracy}%</dd>
  </div>
</dl>

// …az eredményszöveg pedig: {result.wpm} szó/perc, {result.accuracy}% pontosság
```

Most a számok a végéig nullán maradnak, mert az `elapsed` csak a szöveg végén kap értéket. Az órának ketyegnie kell.

### Futó óra

Amíg az állapot `'running'`, tízszer egy másodpercben megnézzük az időt a `setInterval`-lal, ami egy függvényt újra meg újra meghív.
Az időzítőt el kell indítani és **le is kell állítani**: a `useEffect` takarító függvénye pontosan erre való. (A [[useEffect]] a rajzolás után futtat kódot, és újra, ha a listájában lévő érték változik; a visszaadott függvény a takarítás, amely a következő futás előtt és a komponens eltűnésekor fut.) Nélküle minden újraindítás egy
újabb, örökké futó időzítőt hagyna maga után.

```jsx file=src/App.jsx mark=1-6
// Az óra: futás közben másodpercenként tízszer megnézzük az időt.
useEffect(() => {
  if (status !== 'running') return
  const timer = setInterval(() => setElapsed(Date.now() - startRef.current), 100)
  return () => clearInterval(timer)
}, [status])
```

Az effekt elindít egy időzítőt, amikor az állapot `'running'` lesz; amikor az állapot újra változik (`'done'`-ra), a React előbb lefuttatja
a visszaadott takarítót, ami leállítja. Miért csak tízszer másodpercenként, és miért nem minden képkockánál? Minden `setElapsed`
újrarajzolja az oldalt, és száz ezredmásodperc elég finom egy egész másodpercet mutató órához; a szöveg amúgy is újrarajzolódik minden
billentyűnél. (Add a `useEffect`-et a `react` importhoz az `App.jsx` tetején.)

:::check Ellenőrzés
Gépelés közben az idő felfelé számol, a "Szó/perc" és a "Pontosság" mozog veled. Amikor végzel, minden megáll. Az "Újra" nullázza a
számokat. Győződj meg róla, hogy csak egy időzítő van: indítsd újra párszor, és az óra nem gyorsul.
:::

### 30 és 60 másodperc

Egy második mód: rögzített szöveg helyett annyit gépelsz, amennyit tudsz 30 vagy 60 másodperc alatt. A mód állapot; az időzített körnek
van **határa**, és az óra magától megáll, ha eléri. Az időzített körhöz egy gyors gépelőnek is elég szöveg kell, ezért három szöveget fűzünk
össze. A három gomb új módban indítja újra a kört:

```jsx file=src/App.jsx mark=1-4,6-7,9-14,16-19,22-35
const MODES = ['passage', 30, 60]
// Az időzített kör három szöveget fűz össze, hogy a gyors gépelőnek ne fogyjon ki a szöveg.
const makeText = (mode) => Array.from({ length: mode === 'passage' ? 1 : 3 }, () => pick(PASSAGES)).join(' ')

// …az App-ban, a többi useState alá (még az effektek elé):
const [mode, setMode] = useState('passage')
const limit = mode === 'passage' ? null : mode * 1000 // ezredmásodperc, vagy null

const restart = (nextMode = mode) => {
  setMode(nextMode)
  setText(makeText(nextMode))
  // …a többi a régi
}

// Az óra: nem megy a határ fölé.
const timer = setInterval(() => setElapsed(Math.min(Date.now() - startRef.current, limit ?? Infinity)), 100)
// …és az effekt függőségei most [status, limit]

// Az időzített kör véget ér, ha lejár az idő.
useEffect(() => {
  if (status === 'running' && limit && elapsed >= limit) setStatus('done')
}, [status, elapsed, limit])

// …a JSX-ben, a cím alatt:
<div className="typing__modes">
  {MODES.map((name) => (
    <button
      key={name}
      type="button"
      className={mode === name ? 'typing__mode is-active' : 'typing__mode'}
      aria-pressed={mode === name}
      onClick={() => restart(name)}
    >
      {name === 'passage' ? 'Szöveg' : `${name} mp`}
    </button>
  ))}
</div>
```

Két részlet: a kezdeti `useState(() => pick(PASSAGES))` helyére `useState(() => makeText('passage'))` kerül, és az idő doboz időzített módban azt
mutatja, mennyi **maradt**: `limit ? Math.ceil((limit - elapsed) / 1000) : Math.floor(elapsed / 1000)`. A gomb `onClick`-je
`() => restart(name)`, nem `restart` (az a kattintás eseményét adná át módként), és az "Újra" gomb `onClick={restart}`-ja is
`() => restart()` lesz ugyanezért.

:::check Ellenőrzés
Válaszd a "30 mp"-et: az idő az első betűtől 30-ról számol vissza, és 0-nál a kör véget ér az eredménnyel, akár egy szó közepén is. A
"Szöveg" visszavisz az egy szövegű módba.
:::

## Haladó szint {level=3}

### Az eredmények története

A fejlődés akkor motiváló, ha látod. Amikor egy kör véget ér, tedd az eredményét egy listába, amit a böngészőben mentünk (az utolsó
20-at tartjuk meg). A `useLocalStorage(név, kezdőérték)` úgy működik, mint a `useState`, de az értéket a böngésző `localStorage`-ába is elmenti, így frissítés után is megvan. Egy effekt, ami akkor fut, amikor az állapot `'done'`-ra **vált**, a megfelelő pillanat:

```jsx file=src/App.jsx mark=1,4,6-10
import { useLocalStorage } from './useLocalStorage.js'

// …az App-ban:
const [history, setHistory] = useLocalStorage('typing-history', [])

// Amikor egy kör véget ér, az eredménye a történetbe kerül (az utolsó 20-at tartjuk meg).
useEffect(() => {
  if (status !== 'done') return
  setHistory((old) => [...old, { ...speed(typed, text, elapsed), mode, at: Date.now() }].slice(-20))
}, [status])
```

A `slice(-20)` az utolsó húsz elemet tartja meg. Az effekt függőségként csak a `status`-t sorolja fel, szándékosan: egyszer kell lefutnia, amikor a
kör véget ér, nem újra, valahányszor a `typed` vagy az `elapsed` változik (a vége után már nem változnak, de így világosabb a szándék; a
szerkesztőd figyelmeztethet, és egy megjegyzés megmagyarázza). Minden eredménynek van `at` ideje, ami egyben egyedi `key`.

:::check Ellenőrzés
Fejezz be egy kört és frissítsd az oldalt, aztán fejezz be még egyet: semmi sem vész el. A fejlesztői eszközökben az **Application** →
**Local Storage** alatt a `typing-history` bejegyzés az eredmények listáját tartalmazza.
:::

### Rekord és oszlopdiagram

A gépelési terület alatt egy kis diagram: minden mentett eredményhez egy oszlop, olyan magas, amilyen a szó/perce a rekordhoz képest.
Nincs könyvtár; egy oszlop egy `<div>` százalékban megadott magassággal, a CSS (`typing__chart`) pedig sorba állítja őket:

```jsx file=src/App.jsx
const best = Math.max(1, ...history.map((item) => item.wpm))

// …a JSX-ben, az eredménydoboz után:
<section className="typing__history">
  <h2 className="typing__status">Az utolsó eredményeid</h2>
  {history.length === 0 ? (
    <p className="typing__status">Még nincs eredmény.</p>
  ) : (
    <>
      <div className="typing__chart">
        {history.map((item) => (
          <div key={item.at} className="typing__bar" style={{ height: `${(item.wpm / best) * 100}%` }} title={`${item.wpm}`} />
        ))}
      </div>
      <p className="typing__status">Rekord: {best} szó/perc</p>
      <button type="button" className="typing__button typing__button--ghost" onClick={() => setHistory([])}>
        Előzmények törlése
      </button>
    </>
  )}
</section>
```

A `Math.max(...list)` a listát külön argumentumokká nyitja szét; az `1` azért van ott, hogy egy üres lista (vagy csupa nulla) sose osszon
nullával. A `style` prop **objektumot** vár (`{ height: '40%' }`), nem szöveget, a tulajdonságnevek pedig camelCase-ek.

:::check Ellenőrzés
Néhány kör után az oszlopok nőnek és csökkennek az eredményeiddel; a legmagasabb a rekordod, és a "Rekord" sor egyetért vele. Az
"Előzmények törlése" mindent kiürít.
:::

:::try Próbáld ki
Írj egy saját szöveget a `src/passages.js`-be, és nézd meg, ahogy elő is jön. Vagy színezd másképp az egyes módok oszlopait (30 mp, 60 mp,
szöveg) az `item.mode` alapján egy osztállyal. Egy többjátékos verseny és egy élő diagram valós idejű szervert kér; első lépésként
rajzold ki az aktuális kör sebességét másodpercenként egy növekvő oszloplistaként.
:::

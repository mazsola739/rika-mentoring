# Mit építünk?

Egy szókitalálós játék, amiben hat próbád van egy rejtett ötbetűs szó megtalálására, és minden próba után minden betű megmondja, hogy jó helyen
van, benne van a szóban de máshol, vagy egyáltalán nincs benne. A mienk neve **Öt betű**: saját szólistával és saját névvel. A játék más fajta
app, mint egy űrlap vagy egy lista: a **billentyűzetre reagál az oldal bármelyik pontján** (nem egy mezőre), az állapota egy rács, és az érdekes rész nem a
képernyő, hanem a **szabályok**, amiket sima függvényekként írunk meg.

:::levels
- Egy hat soros, ötoszlopos rács, gépelés a billentyűzettel, színes visszajelzés, győzelem és vereség. | kb. 2,5 óra
- Képernyő-billentyűzet, ami megmutatja, mit tudsz, annak ellenőrzése, hogy a tipp valódi szó, és egy forgó animáció. | kb. 2 óra
- Napi szó (mindenkinek ugyanaz), statisztika és sorozatok, és az eredmény megosztása emoji-rácsként. | kb. 2 óra
:::

**Jó, ha ismered (ajánlott, nem kötelező):** komponensek, props, állapot, takarítós `useEffect`. Mindegyiket elmagyarázzuk, amikor először előkerül.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 19-wordle/start https://github.com/mazsola739/rika-mentoring.git wordle
cd wordle
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `wordle` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldal az "Five Letters" címet mutatja. A `src/App.css` kész (osztályok: `five`, `five__tile`, `five__key`, … az animációkkal együtt). A
`src/words.js` 77 ötbetűs angol szó listáját tartalmazza, erre a leckére írva; a példaszavak angolok, nyugodtan cserélheted sajátokra. A
`src/useLocalStorage.js` egy kész [[hook]], amely egy értéket a böngészőben tart meg (a haladó szinten használjuk).
:::

### A rács

Hat próba, öt betű: hat sor, soronként öt mező. A játék állapota három dolog: a titkos szó (`answer`), a már megtett tippek (`guesses`, szövegek
tömbje) és a most gépelt szó (`current`). Mindegyik [[állapot|state]] (`useState`: megjegyzett érték, amelynek változása újrarajzolja a képernyőt). A rácsot az `Array.from({ length: 6 }, …)`-mal építjük, ami adott hosszú tömböt csinál anélkül,
hogy leírnánk. Soronként: a kész sor a tippjét mutatja, a következő sor a `current`-et, a többi üres marad. Hozd létre a
`src/components/Board.jsx` fájlt:

```jsx file=src/components/Board.jsx
// Hat sor, soronként öt mező: az eddigi tippek, a gépelt szó és az üres sorok.
function Board({ guesses, current }) {
  return (
    <div className="five__board" role="grid">
      {Array.from({ length: 6 }, (_, row) => {
        const done = row < guesses.length
        const word = done ? guesses[row] : row === guesses.length ? current : ''
        return (
          <div key={row} className="five__row" role="row">
            {Array.from({ length: 5 }, (_, col) => (
              <div key={col} role="gridcell" className={word[col] ? 'five__tile is-filled' : 'five__tile'}>
                {word[col]}
              </div>
            ))}
          </div>
        )
      })}
    </div>
  )
}

export default Board
```

A `word[col]` az adott helyen álló betű, vagy `undefined` egy üres mezőnél (amit a React semmiként rajzol ki). A `role` attribútumok megmondják a
segítő technológiának, hogy ez egy táblázatszerű rács. A `guesses` és a `current` [[prop|props]]: bemenetek, amelyeket a komponens az `App`-tól kap; a `key` egyedi érték, amelyről a React megkülönbözteti a lista elemeit. Az `App`-ban:

```jsx file=src/App.jsx mark=1-4,6,9-12,19-20
import { useState } from 'react'
import './App.css'
import Board from './components/Board.jsx'
import { WORDS } from './words.js'

const randomWord = () => WORDS[Math.floor(Math.random() * WORDS.length)]

function App() {
  const [answer, setAnswer] = useState(randomWord)
  const [guesses, setGuesses] = useState([])
  const [current, setCurrent] = useState('')

  return (
    <main className="five">
      <h1 className="five__title">Öt betű</h1>
      <Board guesses={guesses} current={current} />
    </main>
  )
}

export default App
```

(A `useState(randomWord)` a **függvényt** adja át, így a véletlen szót egyszer, az elején választjuk.)

:::check Ellenőrzés
Hat sor, soronként öt üres mező. Indítsd egy pillanatra a `guesses`-t `useState(['apple', 'grape'])`-pel, hogy két kitöltött sort láss (aztán
tedd vissza a `[]`-t).
:::

### Gépelés a billentyűzettel

A játék az **egész oldal** billentyűzetét figyeli, nem egy szövegmezőt, ezért egy `keydown` figyelőt kötünk a `window`-ra egy effektben (és a
takarítóban levesszük). Egyetlen függvény, a `handleKey` tudja, mit csinál az egyes billentyű: a betű hozzáadódik (legfeljebb ötig), a Backspace
az utolsót törli, az Enter leadja a tippet, ha öt betűs.

```jsx file=src/App.jsx mark=1,3-12,14-23
import { useEffect, useState } from 'react'

// …az App-ban:
const handleKey = (key) => {
  if (key === 'Backspace') setCurrent(current.slice(0, -1))
  else if (key === 'Enter') submit()
  else if (/^[a-z]$/i.test(key) && current.length < 5) setCurrent(current + key.toLowerCase())
}

const submit = () => {
  if (current.length < 5) return
  setGuesses([...guesses, current])
  setCurrent('')
}

// Nincs függőségi lista: a figyelő minden rajzolás után újra felkerül, így mindig az aktuális állapotot látja.
useEffect(() => {
  const onKeyDown = (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    handleKey(event.key)
  }
  window.addEventListener('keydown', onKeyDown)
  return () => window.removeEventListener('keydown', onKeyDown)
})
```

A `/^[a-z]$/i.test(key)` egy [[reguláris kifejezés|regular expression]]: "pontosan egy betű a-tól z-ig, kis- vagy nagybetű". Nélküle az olyan billentyűk, mint a `Shift` vagy az `ArrowLeft` (amiknek az
`event.key` értéke hosszú név), is beíródnának. A [[useEffect]] a rajzolás után futtat kódot; a visszaadott függvény (a takarítás) a következő futás előtt fut. A függőségi lista **nélküli** effekt minden rajzolás után lefut: a régi figyelő lekerül, és
felkerül egy új, ami már látta a legfrissebb `current`-et és `guesses`-t. Ez olcsó, és egyszerűbb, mint követni, mely értékekre van szüksége a kezelőnek.
(A `useState(randomWord)` maradhat; az `answer`-t még nem használjuk.)

:::check Ellenőrzés
Gépelj betűket: megjelennek az aktuális sorban. A Backspace töröl egyet. Az Enter egy ötbetűs szót kész sorba tesz, és kezdődik a következő sor.
Nyomd a ++Ctrl++ + ++R++-t: az oldal újratölt, és egyetlen betű sem íródik.
:::

### Színes visszajelzés

A szabály a játék lelke, ezért saját sima függvényt kap, saját fájlban, amit képernyő nélkül is ki lehet próbálni. A tipp minden betűjére: **correct**, ha ugyanaz a
betű ugyanazon a helyen áll, **present**, ha a betű máshol benne van a szóban, **absent**, ha nincs. Egy csapda: ismétlődő betűknél a `speed` tipp az `abide` szó
ellen nem színezheti mindkét `e`-t sárgára, ha a megoldásban csak egy van. Ezért két menetben dolgozunk, és a megoldás minden betűjét csak egyszer lehet
"lefoglalni". Hozd létre a `src/evaluate.js` fájlt:

```jsx file=src/evaluate.js mark=3-4,6-11,12-19
// Egy tipp minden betűje hogyan viszonyul a megoldáshoz: 'correct' (jó hely), 'present' (benne van, máshol)
// vagy 'absent'. Két menet, hogy az ismétlődő betűt csak annyiszor színezzük, ahányszor tényleg előfordul.
export function evaluate(guess, answer) {
  const result = Array(5).fill('absent')
  const left = [...answer] // a megoldás betűi, amiket még egy tipp-betű sem foglalt le

  for (let i = 0; i < 5; i++) {
    if (guess[i] === answer[i]) {
      result[i] = 'correct'
      left[i] = null
    }
  }
  for (let i = 0; i < 5; i++) {
    if (result[i] === 'correct') continue
    const at = left.indexOf(guess[i])
    if (at !== -1) {
      result[i] = 'present'
      left[at] = null
    }
  }
  return result
}
```

Az első menet a pontos találatokat jelöli, és kihúzza ezeket a betűket a `left`-ből. A második menet a megmaradt betűknél megnézi, hogy
még benne van-e a `left`-ben (nincs lefoglalva), és ha igen, kihúzza. Használd a `Board`-ban: a kész sorok az eredményből osztályt kapnak, amit a CSS zöldre,
sárgára és szürkére fest (és egy forgó animációt ad hozzá):

```jsx file=src/components/Board.jsx mark=1,3,6,10-12
import { evaluate } from '../evaluate.js'

// …a Board a megoldást is megkapja: function Board({ guesses, current, answer }), és a sorban:
const states = done ? evaluate(word, answer) : []

// …és a mező:
<div
  key={col}
  role="gridcell"
  className={`five__tile${word[col] ? ' is-filled' : ''}${done ? ` is-${states[col]}` : ''}`}
  style={{ '--col': col }}
>
```

A `style={{ '--col': col }}` minden mezőn beállít egy [[CSS egyéni tulajdonságot|custom properties]]; a CSS ezt `animation-delay`-ként használja, így a mezők egymás
után, balról jobbra fordulnak. Az `App`-ban add át a megoldást: `<Board guesses={guesses} current={current} answer={answer} />`.

:::check Ellenőrzés
A színek kipróbálásához tegyél egy pillanatra fix `answer`-t: `useState('apple')`. Tippeld a `plane`-t: öt mező fordul, a `p`, `l` és `a` sárga, az `e` zöld (jó helyen van),
az `n` szürke. Tippeld az `apple`-t: minden zöld. Tippeld az `eerie`-t, és nézd a három `e`-t: a megoldásban csak egy van, ezért csak az utolsó lesz zöld, a másik kettő szürke. Tedd vissza a `randomWord`-öt.
:::

### Győzelem és vereség

A játékot megnyerjük, ha a tippek között ott a megoldás, és elveszítjük, ha hat tipp elfogyott nélküle. Egyikhez sem kell külön állapot: mindkettő abból
következik, amink van (**származtatott**). Ha vége a játéknak, a billentyűk nem csinálnak semmit, és üzenetet mutatunk egy új játék gombbal:

```jsx file=src/App.jsx
const won = guesses.includes(answer)
const lost = !won && guesses.length === 6
const over = won || lost

// …a handleKey elején:
if (over) return

// …egy új játék:
const newGame = () => {
  setAnswer(randomWord())
  setGuesses([])
  setCurrent('')
}

// …a JSX-ben, a rács alatt:
<p className="five__message" aria-live="polite">
  {won ? 'Kitaláltad!' : lost ? `Nem sikerült. A szó: ${answer.toUpperCase()}` : ''}
</p>
{over && (
  <div className="five__actions">
    <button type="button" className="five__button" onClick={newGame}>Új játék</button>
  </div>
)}
```

Az `aria-live="polite"` miatt a képernyőolvasó felolvassa az üzenetet, amikor megjelenik, anélkül hogy bárkinek oda kellene mennie.

:::check Ellenőrzés
Nyerj meg egy játékot: "Kitaláltad!" és a gomb. Veszíts el egyet (hat rossz szó): megjelenik a megoldás. Az "Új játék" nulláz. A játék vége után a gépelés
nem csinál semmit. Commitold a kezdő szintet.
:::

:::mistake Gyakori hiba
A színek ellenőrzése egy menetben (`guess.includes(letter)`): az ismétlődő betű annyiszor lesz sárga, ahányszor a tippben előfordul, és a játékos hamis
információt kap. Ha egy szabálynak különleges esete van, írd bele egy tesztbe (vagy kézi ellenőrzésbe, mint fent).
:::

## Középső szint {level=2}

### Képernyő-billentyűzet

A képernyőn lévő billentyűzet a telefonosoknak segít, és helyetted **emlékezik** is: minden betű annak a legjobb tudásnak a színét veszi fel, amit róla szereztünk.
"Legjobb": egy egyszer `correct`-nek talált betű zöld marad akkor is, ha egy másik tippben `present` volt. A három állapotot rangsoroljuk, és a betű a legmagasabbat tartja.
Add a `src/evaluate.js` fájlhoz:

```jsx file=src/evaluate.js mark=1,3-11
const RANK = { absent: 1, present: 2, correct: 3 }

// A legjobb, amit eddig tudunk az egyes használt betűkről: { a: 'absent', b: 'correct', … }.
export function letterStates(guesses, answer) {
  const states = {}
  for (const guess of guesses) {
    evaluate(guess, answer).forEach((state, i) => {
      if (!states[guess[i]] || RANK[state] > RANK[states[guess[i]]]) states[guess[i]] = state
    })
  }
  return states
}
```

Aztán a billentyűzet, `src/components/Keyboard.jsx`: három sor gomb, tömbökből generálva (a `[...'qwertyuiop']` egy szöveget betűire szed szét):

```jsx file=src/components/Keyboard.jsx
const ROWS = [[...'qwertyuiop'], [...'asdfghjkl'], ['Enter', ...'zxcvbnm', 'Backspace']]
const LABELS = { Enter: 'Enter', Backspace: '⌫' }

// Képernyő-billentyűzet, aminek a betűi felveszik annak a színét, amit tudunk róluk.
function Keyboard({ states, onKey }) {
  return (
    <div className="five__keyboard" onMouseDown={(event) => event.preventDefault()}>
      {ROWS.map((row, i) => (
        <div key={i} className="five__keys">
          {row.map((key) => (
            <button
              key={key}
              type="button"
              className={`five__key${key.length > 1 ? ' five__key--wide' : ''}${states[key] ? ` is-${states[key]}` : ''}`}
              onClick={() => onKey(key)}
            >
              {LABELS[key] ?? key}
            </button>
          ))}
        </div>
      ))}
    </div>
  )
}

export default Keyboard
```

A `LABELS[key] ?? key` a Backspace-nek jelet mutat, a többinek magát a billentyűt. A billentyűzet nem ismeri a játékot: az `onKey`-t hívja `'a'`-val, `'Enter'`-rel vagy
`'Backspace'`-szel, pont azzal, amit az `event.key` ad, így **ugyanaz** a `handleKey` szolgálja ki mindkettőt. Az `onMouseDown` sorban a `preventDefault()` miatt az egérkattintás nem adja a gombnak a fókuszt: különben a következő ++Enter++ a fizikai billentyűzeten újra megnyomná az utoljára kattintott gombot. Az `App`-ban:

```jsx file=src/App.jsx mark=1-2,5
import Keyboard from './components/Keyboard.jsx'
import { evaluate, letterStates } from './evaluate.js'

// …a JSX-ben, az üzenet alatt:
<Keyboard states={letterStates(guesses, answer)} onKey={handleKey} />
```

:::check Ellenőrzés
Kattints a betűkre: megjelennek a rácson, és a billentyűzet ugyanúgy működik, mint az igazi. Egy tipp után a képernyő-billentyűzet betűi zöldek, sárgák vagy
szürkék lesznek. Egy zöld betű zöld marad.
:::

### Csak valódi szavak

Ellenőrzés nélkül a `qqqqq` is "tipp". Két szabály: a tippnek öt betűsnek kell lennie, és szerepelnie kell a szólistában. Ha az egyiket megszegi, rövid üzenetet mutatunk, és
**megrázzuk** a sort. Az üzenet állapot; a rázás egy állapot, ami 400 ms után magától kikapcsol (`setTimeout`), az `is-shaking` CSS-osztály (kész az `App.css`-ben) pedig
gyors ide-oda mozgást játszik:

```jsx file=src/App.jsx
const [message, setMessage] = useState('')
const [shake, setShake] = useState(false)

const flash = (text) => {
  setMessage(text)
  setShake(true)
  setTimeout(() => setShake(false), 400)
}

// …a submit első sorai:
if (current.length < 5) return flash('Kevés a betű.')
if (!WORDS.includes(current)) return flash('Nincs a szólistában.')

// …és a JSX-ben: <Board … shake={shake} />, az üzenetsor pedig a `message`-et mutatja, ha a játéknak nincs vége:
{won ? 'Kitaláltad!' : lost ? `Nem sikerült. A szó: ${answer.toUpperCase()}` : message}
```

A `Board`-ban vedd át a `shake`-et propként, és add az **aktuális** sornak az osztályt: `className={shake && row === guesses.length ? 'five__row is-shaking' : 'five__row'}`.
Töröld az üzenetet, ha egy tippet elfogadtunk: `setMessage('')` a `submit`-ban, a `setCurrent('')` után.

:::check Ellenőrzés
Nyomj Entert három betűvel: "Kevés a betű." és a sor megremeg. Írd be: `qqqqq`, Enter: "Nincs a szólistában.". Egy valódi szót elfogad, és az üzenet eltűnik.
Commitold a középső szintet.
:::

## Haladó szint {level=3}

### A nap szava

A `useLocalStorage(név, kezdőérték)` úgy működik, mint a `useState`, de az értéket a böngésző `localStorage`-ába is elmenti, így frissítés után is megvan. Egy közös feladvány szórakoztatóbb: mindenki **ugyanazt** a szót kapja ugyanazon a napon, szerver nélkül. A napszám (az 1970 óta eltelt napok) a lista egy helyét választja ki, és mindenkinek
a gépe ugyanazt a számot számolja ki. A nap dátuma azt is lehetővé teszi, hogy a mai tippeket mentsük: zárd be a fület, és a mai játék még megvan; holnap újat kapsz.

```jsx file=src/App.jsx
import { useLocalStorage } from './useLocalStorage.js'

// …az App fölött, a randomWord alatt:
const todayISO = () => new Date().toISOString().slice(0, 10)
// Ugyanaz a szó mindenkinek ugyanazon a napon: a napszám kiválaszt egy helyet a listában.
const dailyWord = (date) => WORDS[Math.floor(new Date(`${date}T00:00:00Z`).getTime() / 86400000) % WORDS.length]

// …az App-ban, az answer és a guesses korábbi useState sora helyett:
const today = todayISO()
const [saved, setSaved] = useLocalStorage('five-daily', { date: '', guesses: [] })
const [daily, setDaily] = useState(true)
const [answer, setAnswer] = useState(() => dailyWord(today))
const [guesses, setGuesses] = useState(() => (saved.date === today ? saved.guesses : []))

// …a submit vége, a korábbi setGuesses sortól, így alakul:
const next = [...guesses, current]
setGuesses(next)
setCurrent('')
setMessage('')
if (daily) {
  setSaved({ date: today, guesses: next })
}
```

A `submit`-ban az új listának nevet adunk, `const next = [...guesses, current]`, amit a `setGuesses(next)` is használ (a lista kétszeri összerakása helyett). Adj
"Napi" és "Gyakorló" gombokat: a gyakorló játék a régi véletlen játék, és **nem** mentjük:

```jsx file=src/App.jsx
const startPractice = () => {
  setDaily(false)
  setAnswer(randomWord())
  setGuesses([])
  setCurrent('')
  setMessage('')
}

const startDaily = () => {
  setDaily(true)
  setAnswer(dailyWord(today))
  setGuesses(saved.date === today ? saved.guesses : [])
  setCurrent('')
  setMessage('')
}

// …a JSX-ben az {over && (…)} blokk helyére (a newGame függvény törölhető):
<div className="five__actions" onMouseDown={(event) => event.preventDefault()}>
  <button type="button" className="five__button five__button--ghost" onClick={startPractice}>Új gyakorló játék</button>
  {!daily && (
    <button type="button" className="five__button five__button--ghost" onClick={startDaily}>Napi szó</button>
  )}
</div>
```

Az előző lépés "Új játék" gombja "Új gyakorló játék" (`startPractice`) lesz, és egy "Napi szó" gomb jelenik meg, ha `!daily`.

:::check Ellenőrzés
Játssz két tippet a napi szóval, frissíts: még megvannak, a színeikkel. Indíts gyakorló játékot: véletlen szó, nincs mentve; a "Napi szó" visszahozza a mai játékot.
("Holnap" teszteléséhez írd át a mentett bejegyzés dátumszövegét a böngésző tárolójában.)
:::

### Statisztika és sorozatok

A sorozat (hány napi játékot nyertél egymás után) és az összesítés pont az, ami visszahozza az embereket. Elmentjük, és a napi játék **befejezésekor** frissítjük, a
`submit`-ban, nem effektben: egy "vége a játéknak" effekt minden újratöltéskor újra beszámolna egy befejezett játékot, ami a képernyőn marad.

```jsx file=src/App.jsx
const [stats, setStats] = useLocalStorage('five-stats', { played: 0, won: 0, streak: 0, best: 0 })

const recordResult = (win) => {
  const streak = win ? stats.streak + 1 : 0
  setStats({ played: stats.played + 1, won: stats.won + (win ? 1 : 0), streak, best: Math.max(stats.best, streak) })
}

// …a submitban, az `if (daily)` blokkban:
if (next.includes(answer) || next.length === 6) recordResult(next.includes(answer))
```

Mutasd alul, egy definíciós listában négy számmal:

```jsx file=src/App.jsx
<dl className="five__stats">
  <div><dt>Játék</dt><dd>{stats.played}</dd></div>
  <div><dt>Győzelem</dt><dd>{stats.won}</dd></div>
  <div><dt>Sorozat</dt><dd>{stats.streak}</dd></div>
  <div><dt>Rekord</dt><dd>{stats.best}</dd></div>
</dl>
```

(Az egyszerűség kedvéért a sorozat csak egymás utáni **befejezett** játékokat számol, nem egymás utáni naptári napokat; a lenti "Próbáld ki" ezt javítja.)

:::check Ellenőrzés
Fejezz be egy napi játékot: a "Játék" 1 lesz, a "Győzelem" és a "Sorozat" is 1, ha nyertél. Frissíts: a számok maradnak, és nem nőnek újra. Egy elvesztett napi játék a
"Sorozat"-ot 0-ra állítja, a "Rekord"-hoz nem nyúl. A gyakorló játékok semmin nem változtatnak.
:::

### Az eredmény megosztása

Az ilyen játékok híres fogása: egy eredmény, ami megmutatja, hogyan teljesítettél, **a szó elárulása nélkül**, színes négyzetekként. Minden állapot kap egy emojit, és minden
tipp egy ötös sorrá válik. A vágólapra a `navigator.clipboard.writeText` ír (ígéretet ad vissza, ezért `await`-eljük):

```jsx file=src/App.jsx
const EMOJI = { correct: '🟩', present: '🟨', absent: '⬛' }

const share = async () => {
  const rows = guesses.map((guess) => evaluate(guess, answer).map((state) => EMOJI[state]).join('')).join('\n')
  await navigator.clipboard.writeText(`Öt betű ${won ? guesses.length : 'X'}/6\n${rows}`)
  setMessage('Kimásolva a vágólapra.')
}

// …a "five__actions" divben, a gyakorló gomb elé:
{over && (
  <button type="button" className="five__button" onClick={share}>Megosztás</button>
)}

// …az üzenetsor pedig előbb a `message`-et mutassa (különben a játék vége után nem látszana):
{message || (won ? 'Kitaláltad!' : lost ? `Nem sikerült. A szó: ${answer.toUpperCase()}` : '')}
```

:::check Ellenőrzés
Egy játék után a "Megosztás" kimásol valami ilyet: `Öt betű 3/6` és három sor négyzet. Illeszd be bármelyik szövegmezőbe, hogy lásd. A "Kimásolva a vágólapra." üzenet
a rács alatt jelenik meg.
:::

:::try Próbáld ki
Csináld úgy a sorozatot, hogy csak egymás utáni napokat számoljon: mentsd az utolsó befejezett játék dátumát a `stats`-ba, és nullázd a sorozatot, ha a különbség egy napnál
több (a tegnapi dátum: `const d = new Date(today); d.setUTCDate(d.getUTCDate() - 1); d.toISOString().slice(0, 10)`). Vagy adj egy "nehéz mód" szabályt, hogy a tippnek fel kell használnia minden eddig talált támpontot. Egy magyar szólista is jó
projekt: a magyarban van `á` és `ő`, így a `/^[a-z]$/`-nek hosszabb engedett betűlistává kell válnia.
:::

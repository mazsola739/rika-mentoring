# Mit építünk?

Egy jelszógenerátor: csúszka a hosszhoz, kapcsolók a karaktertípusokhoz, minden változtatásnál új véletlen jelszó, és egy
gomb, amely kimásolja. Kicsi app, de megtanítja, hogyan marad szinkronban az oldal és az űrlap (vezérelt mezők), hogyan
építs valami véletlenszerűt, és hogyan beszélj a vágólappal.

:::levels
- Választott hosszúságú jelszó, karakteropciókkal és másoló gombbal. | kb. 1,5 óra
- Biztonságos véletlen, minden választott típusból legalább egy karakter, és erősségjelző. | kb. 1,5 óra
- Biztonsági hálók: az utolsó opciót nem lehet kikapcsolni, a hibákat kezeljük. | kb. 0,5 óra
:::

**Mielőtt nekikezdesz, kell:** az Alapok. Jól jön, de nem feltétel, ha ismered a komponenseket, a propokat és a `useState`-et.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 03-password-generator/start https://github.com/mazsola739/rika-mentoring.git password-generator
cd password-generator
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `password-generator` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldalon a „Password Generator” cím látszik, más semmi. A `src/App.css` kész: a lenti kódban szereplő osztályneveket
(`pw`, `pw__output` és a többi) stílusozza, így a Reactra figyelhetünk. Az útmutató mindig megmondja, melyik osztály hová
kerül.
:::

### A generátorfüggvény

A jelszót előállító rész Reactot nem igényel: egy sima [[függvény]], amely megkapja a hosszt és az opciókat, és egy
szöveget ad vissza. Ha külön fájlban van, könnyű olvasni és később cserélni. Hozd létre a `src/generate.js` fájlt:

```js file=src/generate.js mark=1-6,9-13,15-17,19-24
const SETS = {
  lower: 'abcdefghijklmnopqrstuvwxyz',
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  numbers: '0123456789',
  symbols: '!@#$%^&*-_=+?',
}

// A bekapcsolt karakterkészletek.
function activeSets(options) {
  return Object.keys(SETS)
    .filter((key) => options[key])
    .map((key) => SETS[key])
}

export function generatePassword(length, options) {
  const chars = activeSets(options).join('')
  if (chars === '') return ''

  let password = ''
  for (let i = 0; i < length; i++) {
    password += chars[Math.floor(Math.random() * chars.length)]
  }
  return password
}
```

Az `options` egy [[objektum]], például `{ lower: true, upper: false, … }`. Az `Object.keys(SETS)` felsorolja a neveit, a
`filter` megtartja a bekapcsoltakat, a `map` pedig mindegyik névből előveszi a karaktereit. A `join('')` egyetlen hosszú
szöveggé ragasztja őket: ez a „zsák”, amelyből húzunk. A `Math.random()` 0 és 1 közötti számot ad; a zsák méretével
szorozva és a `Math.floor`-ral lefelé kerekítve egy véletlen karakter helye lesz belőle. A `for` ciklus ezt `length`-szer
ismétli.

:::try Próbáld ki
Az `App.jsx`-ben írj a komponens fölé egy `console.log(generatePassword(12, { lower: true, upper: true }))` sort (egy
`import`tal), és nézd a böngésző konzolját (++F12++ → **Console**). Frissíts párszor: mindig új jelszó. Utána told ki a
sort.
:::

### Csúszka és gomb

Most az oldal. A hosszt egy csúszka adja, azaz egy `<input type="range">`. A Reactban az űrlapmező [[vezérelt|controlled]]: az
értéke nem a mezőben él, hanem az állapotban, a mező csak mutatja. Minden változás egy `onChange` kezelőn át megy az
állapotba, az állapot pedig a `value`-n át vissza a mezőbe. Így az oldal és a mező sosem lehet más véleményen.

```jsx file=src/App.jsx mark=1,3,5,8-9,11-15,20-27
import { useState } from 'react'
import './App.css'
import { generatePassword } from './generate.js'

const DEFAULT_OPTIONS = { lower: true, upper: true, numbers: true, symbols: false }

function App() {
  const [length, setLength] = useState(16)
  const [password, setPassword] = useState(() => generatePassword(16, DEFAULT_OPTIONS))

  const changeLength = (event) => {
    const next = Number(event.target.value)
    setLength(next)
    setPassword(generatePassword(next, DEFAULT_OPTIONS))
  }

  return (
    <main className="pw">
      <h1 className="pw__title">Password Generator</h1>
      <output className="pw__output">{password}</output>
      <label className="pw__row">
        Hossz: {length}
        <input type="range" min="6" max="40" value={length} onChange={changeLength} />
      </label>
      <button type="button" className="pw__generate" onClick={() => setPassword(generatePassword(length, DEFAULT_OPTIONS))}>
        Új jelszó
      </button>
    </main>
  )
}

export default App
```

Az [[állapot|state]] egy érték, amelyet a React megjegyez a komponensnek: a `useState(16)` visszaadja a jelenlegi
értéket (`length`) és a függvényt, amely megváltoztatja (`setLength`), és ennek meghívására a React újra lefuttatja a
komponenst, és újrarajzolja az oldalt. Az `onChange` és az `onClick` [[eseménykezelő|event handler]]: függvény, amelyet a
React akkor hív meg, amikor történik valami; itt [[nyílfüggvényként|nyílfüggvény]] (`() => …`) írjuk. A kapcsos zárójel
JavaScript-értéket tesz a JSX-be.

Az `event.target.value` a mező jelenlegi tartalma, mindig szövegként, ezért a `Number(…)` számot csinál belőle. A
`useState(() => generatePassword(…))` értéke helyett függvényt kap: a React egyszer, az első rajzoláskor hívja meg, így a
jelszó nem készül újra minden újrarajzoláskor. A csúszkát körülvevő `<label>` a szöveget a mezőhöz köti: a szövegre
kattintva a mezőre kerül a fókusz, a képernyőolvasó pedig felolvassa.

:::check Ellenőrzés
Egy jelszó rögtön megjelenik. Húzd a csúszkát: a jelszó nő és csökken vele, a „Hossz” melletti szám követi. A gomb ugyanolyan
hosszú új jelszót csinál.
:::

:::mistake Gyakori hiba
Az `onChange` nélküli `value` csak olvasható mezőt ad: a React az állapotot mutatja tovább, a gépelésed semmit sem
csinál (a konzol is szól). A vezérelt mezőnek mindkettő kell.
:::

### Opciók jelölőnégyzetekkel

Az opciók is állapotok: egy objektum, amelynek értékei `true` vagy `false`. A jelölőnégyzetet a `value` helyett a `checked`
vezérli. Az objektumot sosem módosítjuk helyben: **másolatot** készítünk, amelyben egy érték cserélve van (`{ ...options,
[key]: … }`; a három pont a régi értékeket szétszórja az újba), mert a React csak akkor veszi észre a változást, ha új
objektumot kap. Mivel több dolog változik együtt, egy segédfüggvény csinálja az egészet:

```jsx file=src/App.jsx mark=6-11,15,19-23,36,39-52
import { useState } from 'react'
import './App.css'
import { generatePassword } from './generate.js'

const DEFAULT_OPTIONS = { lower: true, upper: true, numbers: true, symbols: false }
const OPTION_LABELS = {
  lower: 'Kisbetűk (a-z)',
  upper: 'Nagybetűk (A-Z)',
  numbers: 'Számok (0-9)',
  symbols: 'Szimbólumok (!@#)',
}

function App() {
  const [length, setLength] = useState(16)
  const [options, setOptions] = useState(DEFAULT_OPTIONS)
  const [password, setPassword] = useState(() => generatePassword(16, DEFAULT_OPTIONS))

  // Bármilyen változás: megjegyezzük az új beállításokat, és ezekkel jelszót készítünk.
  const update = (nextLength, nextOptions) => {
    setLength(nextLength)
    setOptions(nextOptions)
    setPassword(generatePassword(nextLength, nextOptions))
  }

  return (
    <main className="pw">
      <h1 className="pw__title">Password Generator</h1>
      <output className="pw__output">{password}</output>
      <label className="pw__row">
        Hossz: {length}
        <input
          type="range"
          min="6"
          max="40"
          value={length}
          onChange={(event) => update(Number(event.target.value), options)}
        />
      </label>
      <fieldset className="pw__options">
        <legend>Karakterek</legend>
        {Object.keys(OPTION_LABELS).map((key) => (
          <label key={key} className="pw__option">
            <input
              type="checkbox"
              checked={options[key]}
              onChange={() => update(length, { ...options, [key]: !options[key] })}
            />
            {OPTION_LABELS[key]}
          </label>
        ))}
      </fieldset>
      <button type="button" className="pw__generate" onClick={() => setPassword(generatePassword(length, options))}>
        Új jelszó
      </button>
    </main>
  )
}

export default App
```

Az `Object.keys(OPTION_LABELS).map(…)` opciónként egy jelölőnégyzetet csinál. Egy lista minden elemének kell egy `key`,
egy egyedi név, amelyből a React megkülönbözteti az elemeket. A `[key]:
!options[key]` a `key` változóban lévő nevet használja tulajdonságnévként, és megfordítja az értékét (a `!` jelentése „nem”).

:::check Ellenőrzés
Négy jelölőnégyzet jelenik meg. Kapcsold ki a számokat és a nagybetűket: az új jelszavakban csak kisbetű van. Kapcsolj ki
mindent: a jelszómező kiürül, mert üres a zsák (ezt a haladó szinten javítjuk).
:::

### A másoló gomb

A böngésző tud írni a vágólapra: `navigator.clipboard.writeText(szöveg)`. Ez időbe telik, ezért ígéretet (promise) ad vissza, és
egy `async` függvényben (olyan függvényben, amely várakozhat) az `await`tel megvárjuk. Másolás után a gomb egy pillanatra
„Kimásolva!” feliratot kap: ez megint egy állapot, a `setTimeout` pedig néhány ezredmásodperc múlva egyszer lefuttat egy
függvényt. A `copied ? 'Kimásolva!' : 'Másolás'` az első szöveget adja, ha a `copied` igaz, különben a másodikat. Az `App.jsx`-ben:

```jsx file=src/App.jsx mark=5,13-17,22,24-27
function App() {
  const [length, setLength] = useState(16)
  const [options, setOptions] = useState(DEFAULT_OPTIONS)
  const [password, setPassword] = useState(() => generatePassword(16, DEFAULT_OPTIONS))
  const [copied, setCopied] = useState(false)

  const update = (nextLength, nextOptions) => {
    setLength(nextLength)
    setOptions(nextOptions)
    setPassword(generatePassword(nextLength, nextOptions))
  }

  const copy = async () => {
    await navigator.clipboard.writeText(password)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <main className="pw">
      <h1 className="pw__title">Password Generator</h1>
      <div className="pw__top">
        <output className="pw__output">{password}</output>
        <button type="button" className="pw__copy" onClick={copy}>
          {copied ? 'Kimásolva!' : 'Másolás'}
        </button>
      </div>
```

Csak a komponens teteje látszik: az `<output>`ot tedd a `<div className="pw__top">`-ba, a gombot mellé; a többi marad.

:::check Ellenőrzés
Kattints a „Másolás” gombra, majd illessz be valahová (++Ctrl++ + ++V++): megkapod a jelszót. A gomb „Kimásolva!” feliratú lesz,
aztán visszaáll. A vágólap a `localhost`-on és https oldalakon működik, sima http-n nem. A kezdő szint kész: commitold.
:::

## Közép szint {level=2}

### Valódi véletlen

A `Math.random()` játékhoz jó, jelszóhoz nem: a számai megjósolhatók. A böngészőnek van biztonságos forrása, a
`crypto.getRandomValues`. Egy másik gyengeséget is javítunk: a pusztán húzással készült jelszóból véletlenül hiányozhat egy egész
karaktertípus (nincs benne számjegy, pedig a számok be vannak kapcsolva). Ezért **először minden választott készletből egy
karaktert** választunk, a többit a teljes zsákból töltjük fel, aztán megkeverjük. Cseréld le a `generatePassword`-t a
`src/generate.js` fájlban, és add hozzá a két segédfüggvényt:

```js file=src/generate.js mark=2-4,7-11,14,16,19-20,23-27
// Hány különböző karaktert használhat a jelszó.
export function poolSize(options) {
  return activeSets(options).join('').length
}

// Véletlen egész szám 0-tól max - 1-ig, a böngésző biztonságos véletlenforrásából.
function randomIndex(max) {
  const values = new Uint32Array(1)
  crypto.getRandomValues(values)
  return values[0] % max
}

export function generatePassword(length, options) {
  const sets = activeSets(options)
  if (sets.length === 0) return ''
  const all = sets.join('')

  // Minden választott készletből egy karakter, a többi az összesből.
  const chars = sets.map((set) => set[randomIndex(set.length)])
  while (chars.length < length) chars.push(all[randomIndex(all.length)])

  // Keverés, hogy a garantált karakterek ne mindig elöl legyenek.
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1)
    ;[chars[i], chars[j]] = [chars[j], chars[i]]
  }
  return chars.join('')
}
```

A `Uint32Array(1)` egy lista egyetlen nagy egész szám helyével, amelyet a `getRandomValues` kitölt. A keverés a végéről indul, és
minden karaktert egy véletlen korábbival cserél (Fisher–Yates-keverés); az `[a, b] = [b, a]` két értéket cserél meg.

:::check Ellenőrzés
Mind a négy opcióval minden jelszóban van kisbetű, nagybetű, számjegy és szimbólum. Próbáld ki a legrövidebb hosszal (6)
többször is, hogy lásd, tartja.
:::

### Erősségjelző

Mennyire erős egy jelszó? Durva mérték a lehetséges jelszavak száma „bitben”: hossz × a különböző karakterek számának kettes
alapú logaritmusa. Mi csak négy szintet mutatunk. A jelző az állapotból **származtatott** érték: nem tároljuk, hanem
minden rajzoláskor kiszámoljuk a `length`-ből és az `options`-ból. Hozd létre a `src/strength.js` fájlt:

```js file=src/strength.js mark=2-8
// Durva erősség 1-től 4-ig: hány „bitje” van a jelszónak (hossz × a készletméret kettes alapú logaritmusa).
export function strengthOf(length, pool) {
  const bits = length * Math.log2(pool || 1)
  if (bits < 40) return 1
  if (bits < 60) return 2
  if (bits < 90) return 3
  return 4
}
```

Mutasd az `App`-ban, a jelszó alatt:

```jsx file=src/App.jsx mark=1-2,4,7,10-14
import { generatePassword, poolSize } from './generate.js'
import { strengthOf } from './strength.js'

const STRENGTH_LABELS = ['', 'Gyenge', 'Közepes', 'Erős', 'Kiváló']

// …az App-ban, a return fölött:
const level = strengthOf(length, poolSize(options))

// …a JSX-ben, közvetlenül a „pw__top” div után:
<div className="pw__meter" data-level={level} role="img" aria-label={STRENGTH_LABELS[level]}>
  {[1, 2, 3, 4].map((n) => (
    <i key={n} className={n <= level ? 'is-on' : ''} />
  ))}
</div>
```

Négy kis sáv jelenik meg, és közülük annyi kap `is-on` osztályt, amennyi a `level`; a CSS a `data-level` szerint színezi őket. A
`role="img"` és az `aria-label` miatt a képernyőolvasó a képre azt mondja: „Erős”.

:::try Próbáld ki
Húzd a hosszt 6-ról 40-re úgy, hogy csak a számok vannak bekapcsolva, aztán úgy, hogy minden be van kapcsolva: a jelző egy
sávról négyre megy. Változtasd a `strengthOf` határait a saját ízlésed szerint.
:::

## Haladó szint {level=3}

### Biztonsági hálók

Két dolog még elromolhat. Először: kikapcsolhatod az összes opciót, és a jelszó eltűnik. A legegyszerűbb javítás az utolsó
bejelölt négyzet letiltása. Másodszor: a `writeText` hibázhat (a felhasználó megtagadta, vagy az oldal nem biztonságos), és a
gomb akkor semmit sem mondana. Mindkettő kicsi:

```jsx file=src/App.jsx mark=2,5,9-11,18,23-25
// …az App-ban: a `chosen` új sor, a `copy` a régi `copy` helyére kerül
const chosen = Object.keys(options).filter((key) => options[key])

const copy = async () => {
  try {
    await navigator.clipboard.writeText(password)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  } catch {
    setCopied(false)
  }
}

// …a jelölőnégyzeten:
<input
  type="checkbox"
  checked={options[key]}
  disabled={options[key] && chosen.length === 1}
  onChange={() => update(length, { ...options, [key]: !options[key] })}
/>

// …az „Új jelszó” gomb alatt:
<p className="pw__status" role="status">
  {chosen.length === 1 ? 'Legalább egy karaktertípus kell.' : ''}
</p>
```

A `disabled` annál az egy négyzetnél igaz, amelyik az egyetlen bejelölt. A `role="status"` elemet a képernyőolvasók
felolvassák, valahányszor a szövege megváltozik, anélkül, hogy a fókuszt elvennék. A `try … catch` lefuttatja a `try`
kódját, és ha az hibát dob, a `catch`-ben folytatja ahelyett, hogy összeomlana az oldal.

:::check Ellenőrzés
Kapcsolj ki három opciót: az utolsó szürke lesz, és megjelenik a megjegyzés. Az app így már nem kerülhet az „üres jelszó”
állapotba.
:::

:::try Próbáld ki
Adj egy számmezőt a csúszka mellé a pontos hosszhoz, vagy egy „nincs hasonló kinézetű karakter” opciót, amely kiveszi a
készletekből a `0`, `O`, `1` és `l` karaktert.
:::

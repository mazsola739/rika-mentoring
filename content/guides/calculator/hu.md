# Mit építünk?

Egy számológép számgombokkal, a négy művelettel, egyenlőségjellel és törléssel. Az egyszerű külső mögött érdekes kérdés van: hol
tartja a számológép, hogy éppen mit csinál? Megtanulod egyetlen állapotobjektumban tartani az egész „gépet”, a logikát a
komponensekből sima függvényekbe kivinni, és a billentyűzetet egy kis újrahasznosítható `Button`-ból felépíteni.

:::levels
- Számjegyek, a négy művelet, egyenlőségjel és törlés, számológép kinézetű billentyűzeten. | kb. 2 óra
- Tizedespont, visszatörlés, előjelváltás, és rendes „Error” a nullával osztásra. | kb. 1 óra
- Billentyűzettámogatás és a számításaid rövid előzménye. | kb. 1 óra
:::

**Mielőtt nekikezdesz, kell:** az Alapok. Jól jön, de nem feltétel, ha ismered a komponenseket, a propokat, az állapotot
és a `useEffect`-et.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 08-calculator/start https://github.com/mazsola739/rika-mentoring.git calculator
cd calculator
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `calculator` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldalon egy sötét számológéptest látszik a „Calculator” címmel. Az `src/App.css` kész, és a lent használt osztályneveket
stílusozza (`calc`, `calc__screen`, `calc__keys`, `calc__button--operator`, …).
:::

### A számológép agya

Mire kell emlékeznie egy számológépnek? Gondolj a `2 + 3 =` műveletre. A `+` megnyomása után emlékeznie kell a **2**-re és a **plusz**ra,
és amit ezután gépelsz, az új szám. Négy dolog tehát: mit mutat a képernyő (`display`), a tárolt szám (`stored`), a várakozó művelet
(`operator`), és hogy a következő számjegy új számot kezd-e (`fresh`). Mind a négyet **egy objektumban** tartjuk, a szabályokat pedig sima
függvényekként írjuk meg, amelyek megkapják a jelenlegi objektumot, és visszaadják a következőt. Egyáltalán nincs bennük React. Hozd
létre a `src/calc.js` fájlt:

```js file=src/calc.js mark=2,4-9,12-14,16,18-22,24,26-31,33-36
// Az egész számológép egy objektum. Minden gombnyomás újat készít a régiből.
export const INITIAL = { display: '0', stored: null, operator: null, fresh: false }

const OPERATIONS = {
  '+': (a, b) => a + b,
  '-': (a, b) => a - b,
  '×': (a, b) => a * b,
  '÷': (a, b) => a / b,
}

// Eltünteti az apró hibákat, mint a 0.1 + 0.2 = 0.30000000000000004, és a számot szöveggé alakítja.
function format(number) {
  return String(Number(number.toPrecision(12)))
}

const compute = (state) => format(OPERATIONS[state.operator](state.stored, Number(state.display)))

export function pressDigit(state, digit) {
  const start = state.fresh || state.display === '0'
  if (!start && state.display.length >= 12) return state
  return { ...state, display: start ? digit : state.display + digit, fresh: false }
}

export function pressOperator(state, operator) {
  // Egy lánc, mint a 2 + 3 ×: előbb a 2 + 3-at fejezzük be.
  if (state.operator && !state.fresh) {
    const result = compute(state)
    return { display: result, stored: Number(result), operator, fresh: true }
  }
  return { ...state, stored: Number(state.display), operator, fresh: true }
}

export function pressEquals(state) {
  if (!state.operator || state.fresh) return state
  return { display: compute(state), stored: null, operator: null, fresh: true }
}
```

Az `(a, b) => a + b` [[nyílfüggvény]], a függvényírás rövid módja, a `{ ...state, … }` pedig lemásolja az objektumot
néhány lecserélt tulajdonsággal. Az `OPERATIONS` egy objektum, amelynek értékei függvények: az `OPERATIONS['+']` az összeadó függvény, így a `compute` a művelet nevéből
választja ki a megfelelőt, egy hosszú `if`-lánc helyett. A kijelző **szöveg** (`'12'`), mert a számológép azt mutatja, amit beírtál, még a `'0.'`
vagy a `'007'` alakot is; csak számoláskor alakítjuk a `Number(…)`-rel. Járd végig magad a `2 + 3 =` műveletet:

- `2`: a kijelzőn `'0'` van, ezért új szám kezdődik: `{ display: '2' }`.
- `+`: a 2 eltárolódik, a művelet `+`, a `fresh` igaz: `{ display: '2', stored: 2, operator: '+', fresh: true }`.
- `3`: a `fresh` igaz, ezért a 3 leváltja a 2-t: `{ display: '3', …, fresh: false }`.
- `=`: a `compute` kiszámolja a `2 + 3`-at, és a kijelző `'5'`-öt mutat.

:::mistake Gyakori hiba
Az objektum módosítása: `state.display = '5'` a `{ ...state, display: '5' }` visszaadása helyett. A régi objektum változna, a React pedig
ugyanazt az objektumot látná, és nem rajzolna újra. Itt minden függvény **új** objektumot épít.
:::

### A képernyő darabjai

A billentyűzeten 19 egyformán kinéző gomb van, ezért egy komponens szolgálja ki mindet: kap egy `label`-t, egy opcionális extra
`className`-et, és a meghívandó függvényt, [[propként|props]], vagyis a címkéjére írt értékekként. Hozd létre a `src/components/Button.jsx` fájlt:

```jsx file=src/components/Button.jsx mark=1-7,9
function Button({ label, className = '', onClick }) {
  return (
    <button type="button" className={`calc__button ${className}`} onClick={onClick}>
      {label}
    </button>
  )
}

export default Button
```

A `className = ''` **alapértelmezett érték**: ha a hívó nem ad `className`-et, üres szöveg lesz. A visszaidézőjelek építik a végső
osztályszöveget, például `calc__button calc__button--operator`. A képernyő is komponens, a számolás folyamatban lévő részével kis
betűkkel a szám fölött. Hozd létre a `src/components/Display.jsx` fájlt:

```jsx file=src/components/Display.jsx mark=1-10,12
function Display({ value, expression }) {
  return (
    <div className="calc__screen">
      <span className="calc__expression">{expression}</span>
      <output className={value === 'Error' ? 'calc__display is-error' : 'calc__display'} aria-live="polite">
        {value}
      </output>
    </div>
  )
}

export default Display
```

Az `<output>` a számítás eredményének eleme, az `aria-live="polite"` pedig a képernyőolvasóval felolvastatja az új értéket, amikor
változik, félbeszakítás nélkül. Az `is-error` osztály a hamarosan érkező „Error” üzenetnek való.

### A gombsor

Az `App` az objektumot [[állapotban|state]] tartja, vagyis olyan értékben, amelyet a React megjegyez a komponensnek: a
`useState(INITIAL)` visszaadja a jelenlegi értéket (`calc`) és a függvényt, amely megváltoztatja (`setCalc`), mire a
React újrarajzol. Minden gomb ugyanazt a lépést teszi: meghívja az egyik függvényünket a jelenlegi állapottal, és
eltárolja, amit az visszaad.

```jsx file=src/App.jsx mark=1,3-5,8,10-11,16-34
import { useState } from 'react'
import './App.css'
import Button from './components/Button.jsx'
import Display from './components/Display.jsx'
import { INITIAL, pressDigit, pressEquals, pressOperator } from './calc.js'

function App() {
  const [calc, setCalc] = useState(INITIAL)

  const digit = (d) => setCalc(pressDigit(calc, d))
  const operator = (op) => setCalc(pressOperator(calc, op))

  return (
    <main className="calc">
      <h1 className="calc__title">Calculator</h1>
      <Display value={calc.display} expression={calc.operator ? `${calc.stored} ${calc.operator}` : ''} />
      <div className="calc__keys">
        <Button label="C" className="calc__button--function calc__button--wider" onClick={() => setCalc(INITIAL)} />
        <Button label="÷" className="calc__button--operator" onClick={() => operator('÷')} />
        <Button label="7" onClick={() => digit('7')} />
        <Button label="8" onClick={() => digit('8')} />
        <Button label="9" onClick={() => digit('9')} />
        <Button label="×" className="calc__button--operator" onClick={() => operator('×')} />
        <Button label="4" onClick={() => digit('4')} />
        <Button label="5" onClick={() => digit('5')} />
        <Button label="6" onClick={() => digit('6')} />
        <Button label="-" className="calc__button--operator" onClick={() => operator('-')} />
        <Button label="1" onClick={() => digit('1')} />
        <Button label="2" onClick={() => digit('2')} />
        <Button label="3" onClick={() => digit('3')} />
        <Button label="+" className="calc__button--operator" onClick={() => operator('+')} />
        <Button label="0" className="calc__button--wide" onClick={() => digit('0')} />
        <Button label="=" className="calc__button--equals calc__button--wide" onClick={() => setCalc(pressEquals(calc))} />
      </div>
    </main>
  )
}

export default App
```

Minden gomb `() => …`-be csomagolja a hívását: ezt a függvényt őrzi és hívja meg a React kattintáskor. Az `expression` alatti hármas
feltétel „2 +” feliratot mutat a szám fölött, amíg egy művelet vár. A „C” az `INITIAL`-ra visszalépve mindent alaphelyzetbe állít. A
CSS négy oszlopos rácsba teszi a gombokat; a `--wide` kettőt fog át, a `--wider` hármat.

:::check Ellenőrzés
Nyomd meg: `2 + 3 =`: 5. `9 × 9 =`: 81. Próbálj láncot, `2 + 3 × 4 =`: a számológép balról jobbra számol, mint egy egyszerű zsebszámológép, és 20-at mutat. A „C”
töröl. Oszd el: `1 ÷ 3`: rendezett `0.333333333333`, a `format` jóvoltából. A kezdő szint kész: commitold.
:::

:::try Próbáld ki
Vedd ki a `format` hívást a `compute`-ból (add vissza a sima számot szövegként), és számold ki az `1 ÷ 3`-at: a képernyő megtelik
számjegyekkel. Számold ki a `0.1 + 0.2`-t tizedesponttal (az a következő szinten jön): `0.30000000000000004`. Így számolnak a gépek a
tizedesekkel, és ezt rejti el a `format`. Tedd vissza.
:::

## Közép szint {level=2}

### Tizedesek, visszatörlés, előjel és hibák

Négy kiegészítés, mind a `calc.js`-ben, ugyanabban az alakban, mint eddig: egy függvény a régi állapotból az újba. A tizedespont egy számban
egyszer engedélyezett, és egy művelet után `0.`-ként kezd új számot. A visszatörlés leveszi az utolsó karaktert (és `0`-ra áll vissza, ha
semmi sem marad). Az előjelgomb hozzáad vagy elvesz egy `-` jelet az elejéről. A `format`-nak pedig tudnia kell, mit kezdjen az
`Infinity`-vel (nullával osztásból): `'Error'`-t ad vissza, és minden függvény óvatosan kezeli:

```js file=src/calc.js mark=2,7,13-18,21,25,30-34,36-40
function format(number) {
  if (!Number.isFinite(number)) return 'Error'
  return String(Number(number.toPrecision(12)))
}

export function pressDigit(state, digit) {
  if (state.display === 'Error') state = INITIAL
  const start = state.fresh || state.display === '0'
  if (!start && state.display.length >= 12) return state
  return { ...state, display: start ? digit : state.display + digit, fresh: false }
}

export function pressDecimal(state) {
  if (state.display === 'Error') state = INITIAL
  if (state.fresh) return { ...state, display: '0.', fresh: false }
  if (state.display.includes('.')) return state
  return { ...state, display: `${state.display}.` }
}

export function pressOperator(state, operator) {
  if (state.display === 'Error') return state
  // Egy lánc, mint a 2 + 3 ×: előbb a 2 + 3-at fejezzük be.
  if (state.operator && !state.fresh) {
    const result = compute(state)
    return { display: result, stored: result === 'Error' ? null : Number(result), operator, fresh: true }
  }
  return { ...state, stored: Number(state.display), operator, fresh: true }
}

export function pressBackspace(state) {
  if (state.fresh || state.display === 'Error') return state
  const shorter = state.display.slice(0, -1)
  return { ...state, display: shorter === '' || shorter === '-' ? '0' : shorter }
}

export function pressNegate(state) {
  if (state.display === '0' || state.display === 'Error') return state
  const display = state.display.startsWith('-') ? state.display.slice(1) : `-${state.display}`
  return { ...state, display }
}
```

A `Number.isFinite` hamis az `Infinity`, a `-Infinity` és a `NaN` esetén, így az `1 ÷ 0` `'Error'` lesz. Hiba után egy számjegy beírása az
`INITIAL`-ról indít újra, a műveletek pedig figyelmen kívül hagyják. Az `App`-ban csak a gombok változnak: a „C” gomb nem széles többé,
így három funkciógomb tölti ki az első sort, az utolsó sorba pedig egy `.` kerül a széles `0` és a normál szélességű `=` közé.

```jsx file=src/App.jsx mark=1,4-6,11-12
import { INITIAL, pressBackspace, pressDecimal, pressDigit, pressEquals, pressNegate, pressOperator } from './calc.js'

// …a billentyűzet első sora:
<Button label="C" className="calc__button--function" onClick={() => setCalc(INITIAL)} />
<Button label="±" className="calc__button--function" onClick={() => setCalc(pressNegate(calc))} />
<Button label="⌫" className="calc__button--function" onClick={() => setCalc(pressBackspace(calc))} />
<Button label="÷" className="calc__button--operator" onClick={() => operator('÷')} />

// …és az utolsó sor:
<Button label="0" className="calc__button--wide" onClick={() => digit('0')} />
<Button label="." onClick={() => setCalc(pressDecimal(calc))} />
<Button label="=" className="calc__button--equals" onClick={() => setCalc(pressEquals(calc))} />
```

:::check Ellenőrzés
Az `1 ÷ 0 =` rózsaszín „Error”-t mutat; nyomj `5`-öt: újra tiszta lappal indulsz. Az `1.5 + 2.25 =` 3.75-öt ad. Írj be `12`-t, nyomj `⌫`-t: 1.
Nyomj `±`-t: -1. A `0.1 + 0.2 =` tiszta 0.3-at ad.
:::

:::mistake Gyakori hiba
Második tizedespont beírása: az `1.2.3` nem szám. A `pressDecimal` változatlanul adja vissza az állapotot, ha a kijelzőn már van `.`, így a
felesleges gomb semmit sem csinál. Az ilyen szabályok miatt van a logika egy rendezett helyen.
:::

## Haladó szint {level=3}

### A billentyűzet

Egy számológépet, amelyre nem lehet gépelni, bosszantó használni. A billentyűleütések ugyanazokon a függvényeken mennek át, mint a
gombok. Egy billentyű lenyomása az egész oldalon a `window` eseménye, a Reacten kívül, ezért az [[useEffect]] (az oldal
kirajzolása után futtat egy függvényt) adja hozzá a figyelőt,
az általa visszaadott függvény pedig leveszi. A `*` és a `/` jelet a mi `×` és `÷` jelünkre képezzük, és az `event.preventDefault()`-ot
használjuk a `/`-hez (a Firefox keresést nyit vele) és az ++Enter++-hez (fókuszban lévő gombon az is kattintana).

```jsx file=src/App.jsx mark=1,4,8-24
import { useEffect, useState } from 'react'

// A billentyűk, amelyek műveletet jelentenek.
const KEY_OPERATORS = { '+': '+', '-': '-', '*': '×', '/': '÷' }

// …az App-ban, a kezelők után:
// Nincs függőségi lista: a figyelő minden rajzolás után megújul, így mindig a jelenlegi állapotot látja.
useEffect(() => {
  const onKey = (event) => {
    const { key } = event
    if (/^\d$/.test(key)) digit(key)
    else if (key === '.' || key === ',') setCalc(pressDecimal(calc))
    else if (key in KEY_OPERATORS) {
      event.preventDefault()
      operator(KEY_OPERATORS[key])
    } else if (key === 'Enter' || key === '=') {
      event.preventDefault()
      setCalc(pressEquals(calc))
    } else if (key === 'Backspace') setCalc(pressBackspace(calc))
    else if (key === 'Escape') setCalc(INITIAL)
  }
  window.addEventListener('keydown', onKey)
  return () => window.removeEventListener('keydown', onKey)
})
```

A `/^\d$/` egy [[reguláris kifejezés|regular expression]]: „egyetlen számjegy, és semmi más”. A `key in KEY_OPERATORS` azt kérdezi, hogy az
objektumnak van-e ilyen nevű tulajdonsága.

:::check Ellenőrzés
Gépeld be: `12*3`, majd ++Enter++: 36. A ++Backspace++ számjegyeket vesz le, az ++Esc++ töröl. Az egér és a billentyűzet ugyanazon az állapoton
dolgozik együtt.
:::

### Előzmények

Az `=` után a számítás eltűnik. Az utolsó öt rövid listája kis eszközzé teszi. Ez külön állapot az `App`-ban: szövegek tömbje, a legújabb elöl.
Az `equals` váltja le az egyenlőségjel három használati helyét:

```jsx file=src/App.jsx mark=2,4-9,12,15-21
// …az App-ban, a többi állapot mellett:
const [history, setHistory] = useState([])

const equals = () => {
  const next = pressEquals(calc)
  if (next === calc) return
  setHistory([`${calc.stored} ${calc.operator} ${calc.display} = ${next.display}`, ...history].slice(0, 5))
  setCalc(next)
}

// …az „=” gomb (és a billentyűzet Enter ága) az equals-t hívja:
<Button label="=" className="calc__button--equals" onClick={equals} />

// …és a billentyűzet alatt:
{history.length > 0 && (
  <ul className="calc__history" aria-label="Előzmények">
    {history.map((entry, index) => (
      <li key={index}>{entry}</li>
    ))}
  </ul>
)}
```

A `pressEquals` ugyanazt az objektumot adja vissza, ha nem volt mit kiszámolni (`2 + =`), így a `next === calc` azt mondja, hogy ne csináljunk semmit, és ne
írjunk előzményt. A `[új, ...history]` új tömböt készít az új bejegyzéssel elöl, a `slice(0, 5)` pedig ötöt tart meg. A `history.length > 0 && (…)` csak akkor mutatja a
listát, ha van benne valami.

:::check Ellenőrzés
Számolj ki néhány dolgot: egymásra rakódnak a billentyűzet alatt, a legújabb elöl, a hatodik pedig kiszorítja a legrégebbit. A `2 + =` semmit sem ad hozzá.
:::

:::try Próbáld ki
Adj egy százalékgombot: elosztja a kijelzőt 100-zal. Ez még egy kis függvény, `pressPercent`, a régi állapotból egy újba, és még egy gomb. Vagy
tedd, hogy egy előzménysorra kattintva az eredménye visszakerüljön a kijelzőre.
:::

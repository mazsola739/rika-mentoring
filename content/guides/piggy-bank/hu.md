# Mit építünk?

Egy malacpersely a képernyőn: pénzt teszel bele, pénzt veszel ki, az egyenleg pedig mindig megmondja, mennyi maradt. Minden
tételnek van kategóriája, van megtakarítási cél haladásjelzővel, a végén pedig egy grafikon mutatja egymás mellett a
hónapokat. Az új nagy ötlet: **egyetlen függvény dönt minden változásról** (`useReducer`), mert a pénztárcában több dolog
változik együtt: a tételek, az egyenleg és a cél. Megtanulsz számolni a `reduce`-szal, grafikont rajzolni egy könyvtárral
(Recharts), és fájlt adni a böngészőnek mentésre.

:::levels
- Befizetés és kivétel egy reducerrel, az egyenleg, a tételek listája. | kb. 2 óra
- Kategóriák, szűrő, megtakarítási cél haladásjelzővel, mentés a böngészőben. | kb. 1,5 óra
- Havi grafikon Recharts-szal, minta adatok, és exportálás CSV-fájlba. | kb. 1,5 óra
:::

**Jó, ha előtte ismered** (ajánlott, de nem kötelező): komponensek, props, állapot, `useEffect`, listák, űrlapok.

**Így írjuk itt a komponenseket.** Ebben a leckében a komponenseket [[nyílfüggvényként|arrow function]] írjuk:
`const App = () => { … }` a `function App() { … }` helyett. A kettő pontosan ugyanazt csinálja, és ma a legtöbb projekt a nyilas stílust
használja. Az egyetlen látható különbség a `const` az elején és a `=>`.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 27-piggy-bank/start https://github.com/mazsola739/rika-mentoring.git piggy-bank
cd piggy-bank
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `piggy-bank` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldal a „Piggy Bank” címet mutatja. A `src/App.css` kész, és stílusozza az alább használt osztályneveket (`wallet`,
`wallet__form`, `wallet__item`, …). A feladatban ott van a `src/money.js` is (a `12.5`-ből `€12.50`-et csinál), a `src/sample.js`
(kitalált tételek a haladó szint grafikonjához), a `recharts` pedig már benne van a `package.json`-ban.
:::

### Miért reducer

`useState`-tel külön állapot kellene a tételeknek, külön a célnak, és minden hely, ami változtat rajtuk, a teljes változást
kiírná. A **reducer** egy helyre gyűjti az összes változást: egy függvény, ami megkapja a régi állapotot és annak leírását, mi
történt (ez az **action**, akció), és visszaadja az újat. A komponens csak azt mondja meg, *mi történt*
(`dispatch({ type: 'add', … })`), azt soha, *hogyan* változik az állapot. Hozd létre a `src/walletReducer.js` fájlt:

```js file=src/walletReducer.js
export const initialWallet = { entries: [], goal: 100 }

// Egy függvény dönt a pénztárca minden változásáról: (régi állapot, akció) → új állapot.
export const walletReducer = (state, action) => {
  switch (action.type) {
    case 'add':
      return { ...state, entries: [{ id: crypto.randomUUID(), date: new Date().toISOString(), ...action.entry }, ...state.entries] }
    case 'remove':
      return { ...state, entries: state.entries.filter((entry) => entry.id !== action.id) }
    default:
      return state
  }
}
```

Az állapot egyetlen [[objektum|object]]: `{ entries: [...], goal: 100 }`. Minden `case` **új** objektumot ad vissza: a
`{ ...state, entries: … }` lemásolja a régi állapotot ([[spread]]), és csak az `entries`-t cseréli. Egy tétel így néz ki:
`{ id, type: 'in' | 'out', amount, note, date }`; az `id`-t és a `date`-et maga a reducer adja hozzá, így a komponensnek nem kell.
A `default` ág változatlanul adja vissza az állapotot egy ismeretlen akcióra.

### A reducer használata

A `useReducer(reducer, kezdőÁllapot)` visszaadja az állapotot és egy `dispatch` függvényt. Az `App`-ban:

```jsx file=src/App.jsx
import { useReducer } from 'react'
import './App.css'
import { initialWallet, walletReducer } from './walletReducer.js'

const App = () => {
  const [wallet, dispatch] = useReducer(walletReducer, initialWallet)
  const { entries } = wallet

  return (
    <main className="wallet">
      <h1 className="wallet__title">Malacpersely</h1>
    </main>
  )
}

export default App
```

A `dispatch({ type: 'add', entry })` meghívja a reducert az aktuális állapottal és azzal az akcióval, a React pedig az
eredménnyel rajzol újra. Ugyanaz az ígéret, mint a `setState`-nél: az állapotot sosem módosítod, hanem újat adsz a Reactnek.

### Az egyenleg kiszámolása

Az egyenleget nem tároljuk sehol: minden alkalommal a tételekből **számoljuk**. A `reduce` végigmegy egy
[[tömbön|array]], és egyetlen értékké hajtogatja. Kap egy `(sum, entry) => …` függvényt és egy kezdőértéket (`0`), a függvény
pedig minden tételnél visszaadja az új összeget:

```jsx file=src/App.jsx
import { money } from './money.js'

// …az App-ban, a useReducer sor után:
const balance = entries.reduce((sum, entry) => (entry.type === 'in' ? sum + entry.amount : sum - entry.amount), 0)

// …a JSX-ben, a cím alatt:
<section className="wallet__balance">
  <span className="wallet__balance-label">Egyenleg</span>
  <span className={balance < 0 ? 'wallet__balance-value is-negative' : 'wallet__balance-value'}>{money(balance)}</span>
</section>
```

A befizetés hozzáad az összeghez, a kivétel levon belőle. Mivel az egyenleg számolt, sosem lehet ellentmondásban a listával.

:::check Ellenőrzés
Az oldal „Egyenleg €0.00”-t mutat. Akkor mozdul meg, ha lesznek tételek.
:::

### A tételűrlap

Az űrlapon két választás van (befizetés vagy kivétel), egy összeg és egy megjegyzés. A mezőket saját állapotban tartja, és csak a
kész tételt adja fel az `onAdd` propon át. (Az állapot olyan adat, amire a komponens emlékszik, a `useState` hozza létre; a prop az, amit a szülő ad át.) Hozd létre a `src/components/EntryForm.jsx` fájlt:

```jsx file=src/components/EntryForm.jsx
import { useState } from 'react'

const EntryForm = ({ onAdd }) => {
  const [type, setType] = useState('in')
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')

  const submit = (event) => {
    event.preventDefault()
    const value = Number(amount)
    if (!(value > 0)) return
    onAdd({ type, amount: value, note: note.trim() })
    setAmount('')
    setNote('')
  }

  return (
    <form className="wallet__form" onSubmit={submit}>
      <div className="wallet__toggle" role="group">
        <button type="button" className={type === 'in' ? 'wallet__choice is-active' : 'wallet__choice'} onClick={() => setType('in')}>
          Befizetés
        </button>
        <button type="button" className={type === 'out' ? 'wallet__choice is-active' : 'wallet__choice'} onClick={() => setType('out')}>
          Kivétel
        </button>
      </div>
      <input
        className="wallet__input"
        type="number"
        min="0"
        step="0.01"
        value={amount}
        onChange={(event) => setAmount(event.target.value)}
        placeholder="Összeg"
        aria-label="Összeg"
      />
      <input className="wallet__input" value={note} onChange={(event) => setNote(event.target.value)} placeholder="Mire?" aria-label="Mire?" />
      <button type="submit" className="wallet__button">
        Hozzáad
      </button>
    </form>
  )
}

export default EntryForm
```

Egy beviteli mező az értékét mindig **szövegként** adja, ezért a `Number(amount)` számmá alakítja. A `!(value > 0)` igaz az üres
mezőre, a nullára, a negatív számra és a `NaN`-ra is, így ezeket mind figyelmen kívül hagyjuk. A befizetés/kivétel választás egy
`is-active` gombpár, két gomb, amiből a kiválasztott kap egy plusz osztályt. Használd az `App`-ban:

```jsx file=src/App.jsx
import EntryForm from './components/EntryForm.jsx'

// …a JSX-ben, az egyenleg alatt:
<EntryForm onAdd={(entry) => dispatch({ type: 'add', entry })} />
```

### A tételek listája

Minden tétel egy sor: a megjegyzés, az összeg előjellel és egy törlés gomb. Mutasd a listát, vagy egy barátságos sort, ha még
nincs semmi (a sorok `key`-e egyedi azonosító, amiből a React megkülönbözteti őket):

```jsx file=src/App.jsx
// …a JSX-ben, az űrlap alatt:
{entries.length === 0 ? (
  <p className="wallet__empty">Még nincs tétel. Tedd be az első érmét!</p>
) : (
  <ul className="wallet__list">
    {entries.map((entry) => (
      <li key={entry.id} className="wallet__item">
        <span className="wallet__note">{entry.note || 'Nincs megjegyzés'}</span>
        <span className={entry.type === 'out' ? 'wallet__amount is-out' : 'wallet__amount'}>
          {entry.type === 'out' ? '−' : '+'}
          {money(entry.amount)}
        </span>
        <button type="button" className="wallet__icon" aria-label={`Törlés: ${entry.note}`} onClick={() => dispatch({ type: 'remove', id: entry.id })}>
          ×
        </button>
      </li>
    ))}
  </ul>
)}
```

:::check Ellenőrzés
Fizess be 20-at a „Zsebpénz” megjegyzéssel: az egyenleg €20.00, a sor felül jelenik meg. Vegyél ki 5-öt: az egyenleg €15.00, a sor
rózsaszínnel „−€5.00”-t mutat. Törölj egy sort: az egyenleg visszaáll. Az egyenlegnél nagyobb kivétel negatív, rózsaszín egyenleget
ad (egy malacpersely is lehet adós a kisöccsének). A kezdő szint kész: commitold.
:::

:::mistake Gyakori hiba
Az állapot módosítása a reducerben: `state.entries.push(entry); return state`. A reducernek **új** objektumot kell visszaadnia.
Ha ugyanazt adja vissza, a React nem lát változást, és az oldal nem frissül.
:::

## Közép szint {level=2}

### Kategóriák

A pénznek oka van: étel, játék, ajándék. Minden tétel kap egy `category` mezőt. A kategóriák egy állandó lista az
`EntryForm.jsx` tetején, az űrlap pedig kap hozzá egy `<select>`-et (ez is vezérelt, mint a beviteli mezők):

Egy kategóriának két neve van: egy rövid **azonosító** (`food`), amit a tétel tárol (a mintaadatok is ezt használják), és egy **felirat**, amit a képernyőn látsz. Így a szűrő akkor is egyezik, ha a felirat más nyelvű.

```jsx file=src/components/EntryForm.jsx
export const CATEGORIES = ['allowance', 'gift', 'food', 'games', 'other']
export const LABELS = { allowance: 'Zsebpénz', gift: 'Ajándék', food: 'Étel', games: 'Játék', other: 'Egyéb' }

// …az EntryForm-ban, a többi állapot mellett:
const [category, setCategory] = useState(CATEGORIES[0])

// …a submitban a tételnek most már van kategóriája:
onAdd({ type, amount: value, category, note: note.trim() })

// …az űrlapban, a megjegyzés mezője előtt:
<select className="wallet__select" value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Kategória">
  {CATEGORIES.map((name) => (
    <option key={name} value={name}>
      {LABELS[name]}
    </option>
  ))}
</select>
```

Az `App` listájában mutasd a kategóriát és a dátumot a megjegyzés alatt. A sor szövege két sor lesz:

```jsx file=src/App.jsx
<span className="wallet__note">
  {entry.note || LABELS[entry.category]}
  <br />
  <span className="wallet__category">
    {LABELS[entry.category]} · {entry.date.slice(0, 10)}
  </span>
</span>
```

Az `App` elején importáld a feliratokat (a szűrőnél ez a sor bővül): `import { LABELS } from './components/EntryForm.jsx'`.

Az `entry.date` egy `2026-03-14T12:00:00.000Z` formájú szöveg; a `slice(0, 10)` az első tíz karaktert tartja meg, a napot.

### Szűrő

A szűrőgombok egyszerre egy kategóriát mutatnak. A szűrő állapot, a mutatott lista pedig
**származtatott** (minden rajzoláskor kiszámoljuk): a valódi `entries` érintetlen marad.

```jsx file=src/App.jsx
import { useReducer, useState } from 'react'
import { CATEGORIES, LABELS } from './components/EntryForm.jsx'

// …az App-ban:
const [filter, setFilter] = useState('Mind')
const visible = filter === 'Mind' ? entries : entries.filter((entry) => entry.category === filter)

// …a JSX-ben, az űrlap és a lista között:
<div className="wallet__filters" role="group" aria-label="Szűrő">
  {['Mind', ...CATEGORIES].map((name) => (
    <button
      key={name}
      type="button"
      className={filter === name ? 'wallet__choice is-active' : 'wallet__choice'}
      aria-pressed={filter === name}
      onClick={() => setFilter(name)}
    >
      {name === 'Mind' ? name : LABELS[name]}
    </button>
  ))}
</div>
```

A lista most az `entries` helyett a `visible`-t járja be, az üres állapot üzenete pedig attól függ, miért üres:
`entries.length === 0 ? 'Még nincs tétel. Tedd be az első érmét!' : 'Ebben a szűrőben nincs tétel.'`, a feltétel pedig
`visible.length === 0`. Az egyenleg továbbra is **az összes** tételből számolódik: a szűrő azt változtatja, amit látsz, nem azt, amid van.

:::check Ellenőrzés
Vegyél fel néhány tételt különböző kategóriákban. Az „Étel” csak az ételes sorokat mutatja, a „Mind” mindent, az egyenleg pedig
nem változik a szűrő váltásakor.
:::

### Megtakarítási cél

A cél a pénztárca állapotában él (`goal`), ezért akció kell hozzá. Adj egy ágat a reducerhez:

```js file=src/walletReducer.js
case 'setGoal':
  return { ...state, goal: action.goal }
```

Majd az `App`-ban: a százalék az egyenleg osztva a céllal, kerekítve és 0 és 100 között tartva (a `Math.min` és a `Math.max`
egy tartományba szorít egy számot). Egy szám mező állítja a célt, egy sáv mutatja a haladást százalékos szélességgel:

```jsx file=src/App.jsx
// …az App-ban: ezt a sort a régi `const { entries } = wallet` helyére tedd
const { entries, goal } = wallet
// …ezt pedig a `const balance` sor alá
const percent = goal > 0 ? Math.min(100, Math.max(0, Math.round((balance / goal) * 100))) : 0

// …a JSX-ben, az egyenleg alatt:
<section className="wallet__card wallet__goal">
  <div className="wallet__goal-head">
    <span>Megtakarítási cél</span>
    <input
      className="wallet__input wallet__goal-input"
      type="number"
      min="1"
      value={goal}
      onChange={(event) => dispatch({ type: 'setGoal', goal: Number(event.target.value) })}
      aria-label="Megtakarítási cél"
    />
  </div>
  <div className="wallet__bar">
    <div className="wallet__bar-fill" style={{ width: `${percent}%` }} />
  </div>
  <span className="wallet__category">{percent}% megvan</span>
</section>
```

A `style={{ width: … }}` egy objektumot kap (a külső kapcsos zárójel a JSX-é, a belső az objektumé). A CSS animálja a szélességet,
így a sáv szépen csúszik, amikor az egyenleg változik.

:::check Ellenőrzés
100-as céllal fizess be 25-öt: a sáv negyedig megtelik, és „25% megvan”-ot ír. Állítsd a célt 50-re: 50%-ra ugrik. Vegyél ki
mindent: a sáv üres, nem negatív.
:::

### Mentés a böngészőben

Zárd be a lapot, és a malacpersely üres. Két kis változtatás megőrzi. Először: a kezdőállapotot a [[localStorage]]-ból olvassuk,
amikor a pénztárca létrejön: a `useReducer` harmadik argumentuma egy függvény, ami a kezdőállapotot elkészíti (csak egyszer
fut, az elején). Másodszor: egy [[useEffect]] visszaírja a pénztárcát, valahányszor változik. (Az effekt olyan kód, ami a komponens kirajzolása után fut, és újra, ha a felsorolt értékek változnak)

```jsx file=src/App.jsx
import { useEffect, useReducer, useState } from 'react'

// …az App fölött:
const load = () => JSON.parse(localStorage.getItem('wallet') ?? 'null') ?? initialWallet

// …az App-ban, a régi useReducer sor helyett:
const [wallet, dispatch] = useReducer(walletReducer, null, load)

useEffect(() => {
  localStorage.setItem('wallet', JSON.stringify(wallet))
}, [wallet])
```

A `useReducer(walletReducer, null, load)` azt jelenti: „a kezdő argumentum `null`, az igazi kezdőállapotot a `load(null)` adja”. A
`?? 'null'` az első látogatást kezeli, amikor még nincs mentve semmi: a `JSON.parse('null')` `null`, a második `??` pedig az
`initialWallet`-re esik vissza.

:::check Ellenőrzés
Vegyél fel tételeket, állíts be célt, frissítsd az oldalt: minden megvan. A fejlesztői eszközökben (++F12++) az **Application** →
**Local Storage** alatt a `wallet` bejegyzés szövegként tartalmazza az állapotot. A középhaladó szint kész: commitold.
:::

## Haladó szint {level=3}

### Havi összegek

A grafikonhoz olyan alakú adat kell, amilyet a könyvtár szeret: havonta egy sor, `{ month: '2026-03', in: 45, out: 20 }`. Egy
`reduce` készíti el: az összeg egy objektum, hónaponként egy kulccsal, és minden tétel a saját hónapjához adja az összegét. Hozd
létre a `src/components/MonthChart.jsx` fájlt, először csak a számolással:

```jsx file=src/components/MonthChart.jsx
// Havonta egy sor: { month: '2026-03', in: 45, out: 20 }
const byMonth = (entries) => {
  const months = entries.reduce((sum, entry) => {
    const key = entry.date.slice(0, 7)
    const month = sum[key] ?? { month: key, in: 0, out: 0 }
    return { ...sum, [key]: { ...month, [entry.type]: month[entry.type] + entry.amount } }
  }, {})
  return Object.values(months).sort((a, b) => a.month.localeCompare(b.month))
}
```

A `slice(0, 7)` a dátumból a `2026-03` részt tartja meg. Az `[entry.type]` **számolt kulcs**: az `entry.type` értéke adja a
tulajdonság nevét, így a befizetés az `in`-hez, a kivétel az `out`-hoz ad hozzá. Az `Object.values` az objektumból a sorok
tömbjét csinálja, a `sort` pedig sorba rakja a hónapokat (ha számít a tömb, előbb másold le; itt újonnan készült).

### Oszlopdiagram Recharts-szal

A **Recharts** grafikon-komponensek könyvtára: a grafikont JSX-ben írod le (`<BarChart>`, `<Bar>`, `<XAxis>`), ő pedig kirajzolja az
SVG-t. A `ResponsiveContainer` a szülőjét kitöltővé teszi, ezért a szülőnek magasság kell (a `wallet__chart`-nak van). Fejezd be a
`MonthChart.jsx`-et:

```jsx file=src/components/MonthChart.jsx
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

// …a fenti byMonth…

const MonthChart = ({ entries }) => {
  return (
    <section className="wallet__card">
      <h2 className="wallet__balance-label">Havi bontás</h2>
      <div className="wallet__chart">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={byMonth(entries)}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="in" name="Befizetések" fill="#017b6b" radius={[6, 6, 0, 0]} />
            <Bar dataKey="out" name="Kivételek" fill="#f70677" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}

export default MonthChart
```

A `data` a sorok tömbje, a `dataKey` megmondja, a sor melyik tulajdonságát mutatja a grafikon egy része (az x tengely a `month`-ot,
minden `Bar` egy számot), a `Tooltip` pedig a rámutatáskor megjelenő kis dobozt adja. Mutasd az `App`-ban a lista alatt, ha van mit:

```jsx file=src/App.jsx
import MonthChart from './components/MonthChart.jsx'

// …a JSX-ben, a lista alatt:
{entries.length > 0 && <MonthChart entries={entries} />}
```

:::check Ellenőrzés
Vegyél fel egy befizetést és egy kivételt: egy oszloppár jelenik meg erre a hónapra. Vidd rá az egeret a számokért. Méretezd át az
ablakot: a grafikon követi.
:::

### Minta adatok

Egy hónap unalmas grafikon. A `src/sample.js` öt hónapnyi tételt tartalmaz. Egy új akció egyszerre sokat ad hozzá; mindegyiknek új
`id`-t ad, így a gomb kétszeri megnyomása nem hoz létre két azonos `key`-ű sort:

```js file=src/walletReducer.js
case 'addMany':
  return { ...state, entries: [...state.entries, ...action.entries.map((entry) => ({ ...entry, id: crypto.randomUUID() }))] }
```

```jsx file=src/App.jsx
import { sampleEntries } from './sample.js'

// …a JSX-ben, a <main> végén:
<div className="wallet__tools">
  <button type="button" className="wallet__button wallet__button--ghost" onClick={() => dispatch({ type: 'addMany', entries: sampleEntries })}>
    Minta adatok
  </button>
</div>
```

:::check Ellenőrzés
Kattints a „Minta adatok”-ra: öt hónapnyi oszlop jelenik meg, az egyenleg, a célsáv és a lista pedig ugyanabból a tétellistából
frissül. Az oldal minden száma egyetlen listából jön.
:::

### Exportálás CSV-be

A **CSV** a legegyszerűbb táblázatformátum: soronként egy sor, az értékek vesszővel elválasztva. A táblázatkezelők megnyitják.
Hozd létre a `src/csv.js` fájlt: az egyik függvény szöveggé alakítja a tételeket, a másik fájlként adja a szöveget a böngészőnek.
A böngésző egy `Blob`-ot (adatdarabot) tud menteni egy ideiglenes hivatkozáson át, `download` névvel:

```js file=src/csv.js
// A tételeket CSV-szöveggé alakítja: tételenként egy sor.
export const toCsv = (entries) => {
  const rows = entries.map((e) => [e.date.slice(0, 10), e.type, e.amount, e.category, `"${e.note.replaceAll('"', '""')}"`])
  return ['date,type,amount,category,note', ...rows.map((row) => row.join(','))].join('\n')
}

// A szöveget fájlként adja át a böngészőnek mentésre.
export const download = (name, text) => {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv' }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  URL.revokeObjectURL(url)
}
```

A megjegyzés idézőjelben van, mert tartalmazhat vesszőt, a benne lévő idézőjel pedig megduplázódik (`""`): ez a CSV szabálya.
Tedd a gombot a minta gomb mellé az `App`-ban:

```jsx file=src/App.jsx
import { download, toCsv } from './csv.js'

// …a „wallet__tools” divben:
<button type="button" className="wallet__button wallet__button--ghost" onClick={() => download('piggy-bank.csv', toCsv(entries))}>
  Exportálás CSV-be
</button>
```

:::check Ellenőrzés
Kattints az „Exportálás CSV-be” gombra: a böngésző elmenti a `piggy-bank.csv` fájlt. Nyisd meg szövegszerkesztőben vagy
táblázatkezelőben: tételenként egy sor. Vegyél fel tételt vesszős megjegyzéssel („Pizza, nagy”): egy cellában marad. A lecke kész:
commitold.
:::

:::try Próbáld ki
Adj hozzá egy „Többet veszel ki, mint amennyi van” figyelmeztetést: írj ki üzenetet, ha egy kivétel negatívra vinné az egyenleget,
és az űrlap utasítsa el. Vagy adj hozzá egy második grafikont, egy kördiagramot a kategóriánkénti költésről (`PieChart`, `Pie` és
`Cell` a Rechartsból, az adatot egy `byMonth`-hoz hasonló `reduce` készíti).
:::

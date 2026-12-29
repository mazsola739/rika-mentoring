# Mit építünk?

Egy követő mindenhez, amiért havonta vagy évente fizetsz: a videószolgáltatás, a zene, a felhőtárhely. Megmutatja, mennyibe kerül
egy-egy, **mikor újul meg legközelebb**, és mennyit költesz összesen, havonta vagy évente. Az új tudnivalók: a **dátumokkal**
számolás (a következő fizetési nap megkeresése), a lista összesítése és rendezése, és hogy a böngészőtől **értesítést** kérjünk.
Egy grafikon és egy „melyiket mondjam le?” tipp zárja.

:::levels
- Előfizetések listája névvel és havi díjjal, az összeggel. | kb. 1,5 óra
- Havi és éves díj, a következő megújulás dátuma, kategóriák, kis logók, mentés. | kb. 2 óra
- „Hamarosan megújul” sáv, böngészőértesítések, költési grafikon, lemondási tippek. | kb. 1,5 óra
:::

**Jó, ha előtte ismered** (ajánlott, de nem kötelező): komponensek, állapot, listák, űrlapok, `reduce`, `localStorage`.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 28-subscriptions/start https://github.com/mazsola739/rika-mentoring.git subscriptions
cd subscriptions
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `subscriptions` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldal a „Subscription Tracker” címet mutatja. A `src/App.css` kész (osztályok: `subs`, `subs__form`, `subs__item`, …). A
feladatban három kis fájl is van: a `src/money.js` (a `money(9.99)` `€9.99`-et ad), a `src/sample.js` (kitalált nevű
előfizetések) és a `src/useLocalStorage.js` (kész hook: olyan, mint a `useState`, de az érték megmarad a böngészőben). A `recharts` benne van a `package.json`-ban.
:::

### Az előfizetés egy objektum

Egy előfizetés `{ id, name, price }`, ahol a `price` a havi díj. A lista egy [[tömb|array]] az `App` [[állapotában|state]],
a hozzáadó űrlap pedig külön komponens. (Az állapot olyan adat, amire a komponens emlékszik, a `useState` hozza létre; ha változik, a React újrarajzol. A komponenseket itt nyílfüggvényként írjuk, `const SubForm = (…) => { … }`, ami ugyanazt teszi, mint a `function SubForm(…) { … }`; az `onAdd` egy **prop**, függvény, amit a szülő ad át.) Hozd létre a `src/components/SubForm.jsx` fájlt:

```jsx file=src/components/SubForm.jsx
import { useState } from 'react'

const SubForm = ({ onAdd }) => {
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')

  const submit = (event) => {
    event.preventDefault()
    const value = Number(price)
    if (name.trim() === '' || !(value > 0)) return
    onAdd({ name: name.trim(), price: value })
    setName('')
    setPrice('')
  }

  return (
    <form className="subs__form" onSubmit={submit}>
      <input className="subs__input" value={name} onChange={(event) => setName(event.target.value)} placeholder="Név" aria-label="Név" />
      <input
        className="subs__input"
        type="number"
        min="0"
        step="0.01"
        value={price}
        onChange={(event) => setPrice(event.target.value)}
        placeholder="Díj"
        aria-label="Díj"
      />
      <button type="submit" className="subs__button">
        Hozzáad
      </button>
    </form>
  )
}

export default SubForm
```

Az űrlap a két mezőjét magánál tartja; a kész előfizetés az `onAdd`-on át megy fel. A szám mező szöveget ad, ezért a
`Number(price)` számot csinál belőle, az üres nevet és a nullánál nem nagyobb díjat pedig figyelmen kívül hagyjuk.

### A lista és az összeg

Az `App`-ban: az előfizetések listája, egy függvény, ami hozzáad (egy `crypto.randomUUID()`-ból kapott egyedi `id`-vel, ami `key`-ként is szolgál, hogy a React megkülönböztesse a sorokat), egy, ami töröl (`filter`), és az összeg, egy `reduce` a listán:

```jsx file=src/App.jsx
import { useState } from 'react'
import './App.css'
import SubForm from './components/SubForm.jsx'
import { money } from './money.js'

const App = () => {
  const [subs, setSubs] = useState([])

  const addSub = (sub) => setSubs([...subs, { id: crypto.randomUUID(), ...sub }])
  const removeSub = (id) => setSubs(subs.filter((sub) => sub.id !== id))
  const total = subs.reduce((sum, sub) => sum + sub.price, 0)

  return (
    <main className="subs">
      <h1 className="subs__title">Előfizetéskövető</h1>

      <section className="subs__summary">
        <span className="subs__summary-label">Havi költség összesen</span>
        <span className="subs__summary-value">{money(total)}</span>
      </section>

      <SubForm onAdd={addSub} />

      {subs.length === 0 ? (
        <p className="subs__empty">Még nincs előfizetésed. Adj hozzá egyet!</p>
      ) : (
        <ul className="subs__list">
          {subs.map((sub) => (
            <li key={sub.id} className="subs__item">
              <span className="subs__info">
                <strong>{sub.name}</strong>
              </span>
              <span className="subs__price">{money(sub.price)}</span>
              <button type="button" className="subs__icon" aria-label={`Törlés: ${sub.name}`} onClick={() => removeSub(sub.id)}>
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}

export default App
```

Az összeg **nem** külön állapot: a `subs`-ból számoljuk ki minden rajzoláskor, így sosem lehet elavult.

:::check Ellenőrzés
Add hozzá a „StreamBox”-ot 9,99-ért és a „TuneBird”-et 4,99-ért: mindkettő megjelenik, az összeg €14.98. Törölj egyet: az összeg
csökken. Az üres név vagy díj nem ad hozzá semmit. A kezdő szint kész: commitold.
:::

:::mistake Gyakori hiba
Az összeget saját `useState`-ben tárolni, és kézzel frissíteni az `addSub`-ban és a `removeSub`-ban. Addig működik, amíg egy helyen
el nem felejted, és akkor az összeg hazudik. Ha egy érték kiszámolható az állapotból, számold ki.
:::

## Közép szint {level=2}

### Havi vagy éves díj

Sok szolgáltatás évente egyszer számláz. Az előfizetésnek mostantól van `cycle` mezője (`'month'` vagy `'year'`), egy kis függvény
pedig megadja a **havi** díjat, bármi is a számlázás. Tedd az `App` fölé:

```jsx file=src/App.jsx
// Mennyibe kerül az előfizetés egy hónapra, bárhogy fizeted.
const monthly = (sub) => (sub.cycle === 'year' ? sub.price / 12 : sub.price)
```

Az összeg ezt használja, a nézetváltó (havi vagy éves) pedig szoroz 12-vel. A sor mutatott díja is követi a nézetet:

```jsx file=src/App.jsx
// …az App-ban (a `total` sor a régit váltja le):
const [view, setView] = useState('month')
const total = subs.reduce((sum, sub) => sum + monthly(sub), 0) * (view === 'year' ? 12 : 1)
const shown = (sub) => (view === 'year' ? monthly(sub) * 12 : monthly(sub))

// …a JSX-ben, az összegző alatt:
<div className="subs__toggle" role="group">
  {['month', 'year'].map((name) => (
    <button
      key={name}
      type="button"
      className={view === name ? 'subs__choice is-active' : 'subs__choice'}
      aria-pressed={view === name}
      onClick={() => setView(name)}
    >
      {name === 'month' ? 'Havi nézet' : 'Éves nézet'}
    </button>
  ))}
</div>
```

Az összegzőben használd ezt: `view === 'year' ? 'Éves költség összesen' : 'Havi költség összesen'`, a sorokban pedig
`money(shown(sub))` mellé `{view === 'year' ? 'évente' : 'havonta'}`.

### Dátumok: a következő megújulás

Mikor újul meg legközelebb? Tudod az első fizetés napját (`start`, például `'2026-01-31'`). A következő fizetés ez a nap plusz 1 hónap
(vagy 12), plusz még 1, amíg a dátum mai vagy későbbi nem lesz. A dátumokkal ennél van egy csapda: január 31. plusz egy hónap nem
„február 31.”. Hozd létre a `src/dates.js` fájlt:

```js file=src/dates.js
// Hónapot ad egy dátumhoz, és a napot a hónapon belül tartja (jan. 31. + 1 hónap → feb. 28.).
const addMonths = (date, count) => {
  const target = new Date(date.getFullYear(), date.getMonth() + count, 1)
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate()
  target.setDate(Math.min(date.getDate(), lastDay))
  return target
}

const midnight = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())

// Az első fizetési nap, ami ma van vagy későbbi.
export const nextRenewal = (start, cycle, today = new Date()) => {
  const first = new Date(`${start}T00:00:00`)
  const step = cycle === 'year' ? 12 : 1
  let next = first
  for (let i = step; next < midnight(today); i += step) next = addMonths(first, i)
  return next
}

export const daysUntil = (date, today = new Date()) => Math.round((date - midnight(today)) / 86400000)
export const isoDay = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
```

Néhány dolgot érdemes lassan elolvasni. A `new Date(év, hónap, 0)` az **előző hónap utolsó napja**, így találja meg az `lastDay`
a cél-hónap hosszát (a `0`-s nap azt jelenti: „az 1. előtti”). A `Z` nélküli `new Date('2026-01-31T00:00:00')` **helyi** éjfél, és ezt
érti az ember az „az a nap” alatt. A ciklus mindig a `first`-ből indul, nem a `next`-hez ad, így egy január 31-i előfizetés
február 28-ra esik, de márciusban visszatér a 31-éhez. Két dátum különbsége ezredmásodperc, egy napban 86 400 000 van, így a
`daysUntil` egy osztás. Az `isoDay` az `éééé-hh-nn` szöveget adja, amit egy dátummező vár.

Az `App`-ban minden előfizetés megkapja a következő dátumát és a hátralévő napokat, a listát pedig e szerint **rendezzük** (a
`sort` összehasonlító függvénnyel: a negatív eredmény az `a`-t teszi előre). A `.map` új tömböt készít, így a rendezés biztonságos:

```jsx file=src/App.jsx
import { daysUntil, nextRenewal } from './dates.js'

// …az App-ban:
const rows = subs
  .map((sub) => {
    const next = nextRenewal(sub.start, sub.cycle)
    return { ...sub, next, days: daysUntil(next) }
  })
  .sort((a, b) => a.next - b.next)
const dateFormat = new Intl.DateTimeFormat('hu-HU', { day: 'numeric', month: 'short' })
```

A lista mostantól a `rows`-t járja be, a név alatt pedig `{dateFormat.format(row.next)} · {row.days} nap múlva` látszik (és „ma
újul meg”, ha `row.days === 0`). Az `Intl.DateTimeFormat` egy nyelv módján írja ki a dátumot (`'hu-HU'`: „márc. 14.”), így sosem
építesz kézzel hónapneveket.

### A teljes űrlap, kategóriákkal és logókkal

Az űrlapnak kell a három új mező: a számlázás (egy `<select>`), a kategória és az első fizetés dátuma. Cseréld a `SubForm` tetejét
és az űrlapot:

```jsx file=src/components/SubForm.jsx
import { isoDay } from '../dates.js'

export const CATEGORIES = ['Videó', 'Zene', 'Játék', 'Tárhely', 'Egyéb']

// …a SubForm-ban, a többi állapot mellett:
const [cycle, setCycle] = useState('month')
const [category, setCategory] = useState(CATEGORIES[0])
const [start, setStart] = useState(isoDay(new Date()))

// …a submitban:
onAdd({ name: name.trim(), price: value, cycle, category, start })

// …az űrlapban, a gomb előtt:
<select className="subs__select" value={cycle} onChange={(event) => setCycle(event.target.value)} aria-label="Számlázás">
  <option value="month">havi díj</option>
  <option value="year">éves díj</option>
</select>
<select className="subs__select" value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Kategória">
  {CATEGORIES.map((name) => (
    <option key={name} value={name}>
      {name}
    </option>
  ))}
</select>
<input className="subs__input" type="date" value={start} onChange={(event) => setStart(event.target.value)} aria-label="Első fizetés napja" />
```

Egy logó képfájlok nélkül: egy színes négyzet az első betűvel, beágyazott [[SVG]]-ként. A szín a névből jön: a karakterkódok
összege modulo 360 egy árnyalatot ad, így minden név mindig a saját színét kapja. Hozd létre a `src/components/Logo.jsx` fájlt:

```jsx file=src/components/Logo.jsx
const Logo = ({ name }) => {
  const hue = [...name].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % 360

  return (
    <svg className="subs__logo" viewBox="0 0 40 40" role="img" aria-label={name}>
      <rect width="40" height="40" rx="10" fill={`hsl(${hue} 55% 40%)`} />
      <text x="20" y="21" fill="#fff" fontSize="20" fontWeight="700" textAnchor="middle" dominantBaseline="middle">
        {name.charAt(0).toUpperCase()}
      </text>
    </svg>
  )
}

export default Logo
```

A sorba tedd előre a `<Logo name={row.name} />`-ot, a dátum elé pedig a kategóriát:
`{row.category} · {dateFormat.format(row.next)} …`. A három napon belüli megújulás megkapja a `subs__soon` osztályt (rózsaszín):
`className={row.days <= 3 ? 'subs__meta subs__soon' : 'subs__meta'}`.

:::check Ellenőrzés
Add hozzá a „CloudNest”-et éves 29,99-es díjjal, az első fizetés ma: a havi nézet €2.50-et mutat havonta, az éves €29.99-et. Add
hozzá a „FitLoop”-ot, havi 8, az első fizetés 10 napja: a következő megújulása kb. 20 nap múlva van. A lista a legközelebbi
megújulás szerint rendezett, és minden sornak van színes logója.
:::

### Mentés és példák kipróbálásra

Cseréld az előfizetések `useState([])`-jét a mentő hookra, hogy a lista túlélje a frissítést:

```jsx file=src/App.jsx
import { useLocalStorage } from './useLocalStorage.js'
import { sampleSubscriptions } from './sample.js'

// …az App-ban, a useState([]) helyett:
const [subs, setSubs] = useLocalStorage('subs', [])

const addExamples = () => setSubs([...subs, ...sampleSubscriptions.map((sub) => ({ id: crypto.randomUUID(), ...sub }))])

// …a JSX-ben, a lista alatt:
<button type="button" className="subs__button subs__button--ghost" onClick={addExamples}>
  Példák betöltése
</button>
```

A `sample.js` példái angol kategórianevekkel jönnek (`Video`, `Music`, …): a feladat fájljai angolok. Ha a magyar kategórialistát
használod, írd át őket, vagy tartsd az angol listát.

### Az App.jsx egyben

Így néz ki a `src/App.jsx` a szint végén, a fenti részekkel a helyükön (a lista most a `rows`-t járja be, soronként a logóval, a dátummal és a törlés gombbal):

```jsx file=src/App.jsx
import { useState } from 'react'
import './App.css'
import Logo from './components/Logo.jsx'
import SubForm from './components/SubForm.jsx'
import { daysUntil, nextRenewal } from './dates.js'
import { money } from './money.js'
import { sampleSubscriptions } from './sample.js'
import { useLocalStorage } from './useLocalStorage.js'

// Mennyibe kerül az előfizetés egy hónapra, bárhogy fizeted.
const monthly = (sub) => (sub.cycle === 'year' ? sub.price / 12 : sub.price)

const App = () => {
  const [subs, setSubs] = useLocalStorage('subs', [])
  const [view, setView] = useState('month')

  const addSub = (sub) => setSubs([...subs, { id: crypto.randomUUID(), ...sub }])
  const removeSub = (id) => setSubs(subs.filter((sub) => sub.id !== id))
  const addExamples = () => setSubs([...subs, ...sampleSubscriptions.map((sub) => ({ id: crypto.randomUUID(), ...sub }))])
  const total = subs.reduce((sum, sub) => sum + monthly(sub), 0) * (view === 'year' ? 12 : 1)
  const shown = (sub) => (view === 'year' ? monthly(sub) * 12 : monthly(sub))

  const rows = subs
    .map((sub) => {
      const next = nextRenewal(sub.start, sub.cycle)
      return { ...sub, next, days: daysUntil(next) }
    })
    .sort((a, b) => a.next - b.next)
  const dateFormat = new Intl.DateTimeFormat('hu-HU', { day: 'numeric', month: 'short' })

  return (
    <main className="subs">
      <h1 className="subs__title">Előfizetéskövető</h1>

      <section className="subs__summary">
        <span className="subs__summary-label">{view === 'year' ? 'Éves költség összesen' : 'Havi költség összesen'}</span>
        <span className="subs__summary-value">{money(total)}</span>
      </section>

      <div className="subs__toggle" role="group">
        {['month', 'year'].map((name) => (
          <button
            key={name}
            type="button"
            className={view === name ? 'subs__choice is-active' : 'subs__choice'}
            aria-pressed={view === name}
            onClick={() => setView(name)}
          >
            {name === 'month' ? 'Havi nézet' : 'Éves nézet'}
          </button>
        ))}
      </div>

      <SubForm onAdd={addSub} />

      {rows.length === 0 ? (
        <p className="subs__empty">Még nincs előfizetésed. Adj hozzá egyet!</p>
      ) : (
        <ul className="subs__list">
          {rows.map((row) => (
            <li key={row.id} className="subs__item">
              <Logo name={row.name} />
              <span className="subs__info">
                <strong>{row.name}</strong>
                <span className={row.days <= 3 ? 'subs__meta subs__soon' : 'subs__meta'}>
                  {row.category} · {dateFormat.format(row.next)} · {row.days === 0 ? 'ma újul meg' : `${row.days} nap múlva`}
                </span>
              </span>
              <span className="subs__price">
                {money(shown(row))} {view === 'year' ? 'évente' : 'havonta'}
              </span>
              <button type="button" className="subs__icon" aria-label={`Törlés: ${row.name}`} onClick={() => removeSub(row.id)}>
                ×
              </button>
            </li>
          ))}
        </ul>
      )}

      <button type="button" className="subs__button subs__button--ghost" onClick={addExamples}>
        Példák betöltése
      </button>
    </main>
  )
}

export default App
```

:::check Ellenőrzés
Kattints a „Példák betöltése” gombra: hat szolgáltatás jelenik meg a következő megújulásuk szerint rendezve, az összegek frissülnek.
Frissítsd az oldalt: minden megvan. A középső szint kész: commitold.
:::

## Haladó szint {level=3}

### Hamarosan megújul

Válogasd ki azokat a sorokat, amelyek három napon belül megújulnak, és írd ki a lista tetején. Ezek a `rows`-ból **származtatottak**:

```jsx file=src/App.jsx
// …az App-ban, a `rows` sorai alatt:
const soon = rows.filter((row) => row.days <= 3)

// …a JSX-ben, az űrlap fölött:
{soon.length > 0 && (
  <p className="subs__banner">
    <strong>Hamarosan megújul:</strong> {soon.map((row) => `${row.name} (${row.days === 0 ? 'ma' : `${row.days} nap múlva`})`).join(', ')}
  </p>
)}
```

A `map` szöveggé alakítja a sorokat, a `join(', ')` pedig vesszővel összeragasztja őket. A sáv magától megjelenik és eltűnik.

### Böngészőértesítés

A böngésző tud kis üzenetet mutatni az operációs rendszer felületén, de csak a felhasználó **engedélyével**, és csak kattintásra
kérdezhet. A `Notification.requestPermission()` kérdez, a `new Notification(cím, { body })` pedig mutat egyet. Néhány böngészőben
nincs `Notification`, ezért előbb ellenőrzünk. (A `useEffect` olyan kód, ami a komponens kirajzolása után fut, és újra, ha a felsorolt értékek változnak.)

```jsx file=src/App.jsx
import { useEffect, useState } from 'react'

// …az App-ban:
const [remind, setRemind] = useState(false)
const [unsupported, setUnsupported] = useState(false)

const askForReminders = async () => {
  if (!('Notification' in window)) return setUnsupported(true)
  if ((await Notification.requestPermission()) === 'granted') setRemind(true)
}

useEffect(() => {
  if (!remind) return
  const text = soon.map((row) => `${row.name} ${row.days === 0 ? 'ma' : `${row.days} nap múlva`} megújul`).join('\n')
  if (text) new Notification('Hamarosan megújul', { body: text })
}, [remind])

// …a JSX-ben, a példák gombja mellett:
<button type="button" className="subs__button subs__button--ghost" onClick={askForReminders} disabled={remind}>
  {remind ? 'Az értesítések bekapcsolva' : 'Értesítést kérek'}
</button>
{unsupported && <p className="subs__empty">Ez a böngésző nem tud értesítéseket mutatni.</p>}
```

Az értesítést egy effekt mutatja, rögtön az engedély megadása után. Egy bezárt oldal senkit sem értesíthet: ahhoz egy üzeneteket
küldő szerver kellene, ami túlmutat ezen a leckén. A lecke ezen részén a böngésző kérdést tehet fel, ezért jó, hogy csak egy
kattintás után kérdez.

:::check Ellenőrzés
Adj hozzá egy ma megújuló előfizetést (első fizetés: ma). A sáv megjelenik. Kattints az „Értesítést kérek” gombra, engedélyezd az
értesítéseket a böngésző kérdésére: megjelenik egy értesítés a névvel. Ha elutasítod, a gomb egyszerűen változatlan marad.
:::

### Költési grafikon

Egy fánk (kör) diagram a havi költésről kategóriánként. Az adatot egy `reduce` készíti: egy objektumot, kategóriánként egy összeggel, majd kulcsonként
egy szelet. A grafikon elemei a Recharts könyvtárból jönnek: a grafikont JSX-ben írod le, ő pedig kirajzolja. Hozd létre a `src/components/SpendingChart.jsx` fájlt:

```jsx file=src/components/SpendingChart.jsx
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'

const COLORS = ['#013e8e', '#017b6b', '#f70677', '#fd7701', '#9a03b7']

const SpendingChart = ({ subs, monthly }) => {
  const totals = subs.reduce((sum, sub) => ({ ...sum, [sub.category]: (sum[sub.category] ?? 0) + monthly(sub) }), {})
  const data = Object.keys(totals).map((name) => ({ name, value: Number(totals[name].toFixed(2)) }))

  return (
    <section className="subs__card">
      <h2 className="subs__heading">Havi költés kategóriánként</h2>
      <div className="subs__chart">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85} label>
              {data.map((slice, index) => (
                <Cell key={slice.name} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}

export default SpendingChart
```

A `monthly` propként érkezik: ugyanaz a kis függvény, amit az `App` használ, így egyetlen definíció van arra, mennyibe kerül egy
hónapra. A `Cell` minden szeletnek saját színt ad; az `index % COLORS.length` az első színnel kezdi újra, ha több a szelet, mint a
szín. Importáld az `App.jsx`-ben (`import SpendingChart from './components/SpendingChart.jsx'`), és mutasd, ha van előfizetés: `{subs.length > 0 && <SpendingChart subs={subs} monthly={monthly} />}`.

### Melyiket mondjam le?

Egy egyszerű, őszinte tipp: a két legdrágább előfizetés, és hogy mennyit spórolna egy-egy lemondása egy év alatt. Először másolj, aztán
rendezz (a `sort` megváltoztatja a tömböt, amin meghívják), majd a `slice`-szal vegyél kettőt:

```jsx file=src/App.jsx
// …az App-ban, a `return` fölött:
const expensive = [...subs].sort((a, b) => monthly(b) - monthly(a)).slice(0, 2)

// …a JSX-ben, a végén:
{expensive.length > 1 && (
  <section className="subs__card">
    <h2 className="subs__heading">Melyiket mondjam le?</h2>
    <ul className="subs__tips">
      {expensive.map((sub) => (
        <li key={sub.id}>
          {sub.name}: lemondással évi {money(monthly(sub) * 12)} spórolható
        </li>
      ))}
    </ul>
  </section>
)}
```

:::check Ellenőrzés
A példák betöltése után a grafikon szeleteket mutat a kategóriákra, a tipp pedig megnevezi a két legdrágábbat az éves költségükkel (az
évi 60-as „NewsLeaf” havonta olcsóbb, mint a havi 12-es „PixelPlay”, és a lista tudja ezt). A lecke kész: commitold.
:::

:::try Próbáld ki
Hagyd, hogy a felhasználó **szüneteltessen** egy előfizetést: a listában marad, de nem számít bele az összegekbe. Vagy adj hozzá egy
pénznemváltót fix árfolyammal (szorozz meg minden díjat az árfolyammal; egy konstans is elég).
:::

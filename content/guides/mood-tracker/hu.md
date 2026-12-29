# Mit építünk?

Egy hangulatnapló: minden nap választasz egy arcot, írsz egy sort a napról, a hónap pedig megtelik színekkel: egy naptár, ahol egy
pillantás elég a jó és a rossz hetek felismeréséhez. A végén egy grafikon és néhány egyszerű szám mutatja, mi mivel jár együtt: jobb
a kedved alvás után, sport után? Az új tudnivalók: a **dátumokkal dolgozás** (egy naptárrács felépítése a semmiből), az adatok tárolása
dátum szerinti kulcsú objektumban, és az **összegzés** átlagokká és grafikonná.

:::levels
- A mai hangulat kiválasztása egy arccal és egy rövid jegyzet. | kb. 1,5 óra
- Színkódolt havi naptár lapozással, mentéssel, és bármelyik nap szerkeszthető kattintásra. | kb. 2 óra
- 30 napos grafikon, alvás és sport, egyszerű összefüggések és heti összefoglaló. | kb. 2 óra
:::

**Jó, ha előtte ismered** (ajánlott, de nem kötelező): komponensek, állapot, listák, űrlapok, dátumok, `localStorage`.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 30-mood-tracker/start https://github.com/mazsola739/rika-mentoring.git mood-tracker
cd mood-tracker
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `mood-tracker` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldal a „Mood Tracker” címet mutatja. A `src/App.css` kész (osztályok: `mood`, `mood__faces`, `mood__calendar`, …). A feladatban ott van a
`src/moods.js` (az öt hangulat: érték, emoji, szín és név), a `src/sample.js` (egy kitalált hónap, a haladó szinthez) és a
`src/useLocalStorage.js`. A `recharts` benne van a `package.json`-ban. A hangulatok nevei angolok, nyugodtan fordítsd le őket.
:::

### Az adat: dátum szerinti kulcsú objektum

Az összes bejegyzés **egyetlen objektumban** él, a kulcs pedig a nap szövegként: `{ '2026-03-14': { mood: 4, note: 'Szép séta' }, … }`.
Egy nap megkeresése így csak az `entries[key]`, listában keresgélés nélkül. Kell egy függvény, ami a mai kulcsot adja. Hozd létre a
`src/calendar.js` fájlt:

```js file=src/calendar.js
// „2026-03-14” egy évből, egy hónapból (0–11) és egy napból.
export const dayKey = (year, month, day) => `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`

export const todayKey = () => new Date().toLocaleDateString('sv-SE')
```

A `dayKey` később a naptárhoz kell (a JavaScript a hónapokat 0-tól számolja, a január a `0`, ezért adunk hozzá 1-et). A
`padStart(2, '0')` két karakterre tölt fel egy számot: a `3` `03` lesz. A svéd dátumformátum véletlenül év-hónap-nap, így a
`toLocaleDateString('sv-SE')` ugyanilyen szöveget ad a mai napra.

### A hangulat kiválasztása

Egy komponens szerkeszt egy napot. **Nincs saját állapota**: megkapja a nap bejegyzését és egy függvényt, és minden változás egy
teljes új bejegyzésként megy fel. A `date`, az `entry` és az `onChange` a **propjai**, amiket a szülő ad át. Nyílfüggvényként írjuk: a `const DayEditor = (…) => { … }` ugyanazt teszi, mint a `function DayEditor(…) { … }`. Hozd létre a `src/components/DayEditor.jsx` fájlt:

```jsx file=src/components/DayEditor.jsx
import { moods } from '../moods.js'

const DayEditor = ({ date, entry, onChange }) => {
  const set = (changes) => onChange({ mood: null, note: '', ...entry, ...changes })

  return (
    <section className="mood__card">
      <h2 className="mood__heading">{date} · Milyen a hangulatod?</h2>
      <div className="mood__faces" role="group" aria-label="Milyen a hangulatod?">
        {moods.map((mood) => (
          <button
            key={mood.value}
            type="button"
            className={entry?.mood === mood.value ? 'mood__face is-active' : 'mood__face'}
            aria-pressed={entry?.mood === mood.value}
            aria-label={mood.name}
            title={mood.name}
            onClick={() => set({ mood: mood.value })}
          >
            {mood.emoji}
          </button>
        ))}
      </div>
      {entry?.mood && (
        <textarea
          className="mood__input mood__textarea"
          value={entry.note}
          onChange={(event) => set({ note: event.target.value })}
          placeholder="Rövid jegyzet a napról"
          aria-label="Rövid jegyzet a napról"
        />
      )}
    </section>
  )
}

export default DayEditor
```

A `set` rétegekből építi az új bejegyzést: először az alapértékek (`mood: null, note: ''`), aztán minden, amije a napnak már volt
(`...entry`; ha nincs, az `undefined` szétterítése nem ad hozzá semmit), végül a változás. A későbbi réteg nyer, így egyetlen függvény kezeli
az „első kattintást” és a „későbbi szerkesztést” is. Az `entry?.mood` **opcionális láncolás**: `undefined`-ot ad hiba helyett, ha az `entry`
hiányzik. A jegyzetmező csak akkor jelenik meg, ha van kiválasztott hangulat. Az `App`-ban a bejegyzések **állapotban** vannak (`useState`: adat, amire a komponens emlékszik, és a változás újrarajzolja):

```jsx file=src/App.jsx
import { useState } from 'react'
import './App.css'
import DayEditor from './components/DayEditor.jsx'
import { todayKey } from './calendar.js'

const App = () => {
  const [entries, setEntries] = useState({})
  const date = todayKey()

  return (
    <main className="mood">
      <h1 className="mood__title">Hangulatnapló</h1>
      <DayEditor date={date} entry={entries[date]} onChange={(entry) => setEntries({ ...entries, [date]: entry })} />
    </main>
  )
}

export default App
```

A `{ ...entries, [date]: entry }` lemásolja az összes napot, és egyet beállít; a szögletes zárójeles `[date]` a `date` **értékét** teszi
kulccsá.

:::check Ellenőrzés
A cím a mai dátumot mutatja. Kattints egy arcra: a kerete lilára vált, és megjelenik a jegyzetmező. Írj jegyzetet, és válts arcot: a jegyzet
megmarad. Egy frissítés mindent elfelejt (a mentés a következő). A kezdő szint kész: commitold.
:::

## Közép szint {level=2}

### Naptárrács a semmiből

A naptár hét oszlopos rács. Hogy a hónap 1-je melyik cellába esik, attól függ, melyik hétköznapra, ezért előre teszünk **üres cellákat**,
aztán jönnek a napok. Add hozzá a `src/calendar.js` fájlhoz:

```js file=src/calendar.js
// Egy hónap cellái, hétfővel kezdve: üres cellák (null) az 1-je előtt, aztán az 1, 2, 3 … napok.
export const monthGrid = (year, month) => {
  const offset = (new Date(year, month, 1).getDay() + 6) % 7
  const days = new Date(year, month + 1, 0).getDate()
  return [...Array(offset).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)]
}
```

Soronként: a `getDay()` vasárnapra 0, hétfőre 1, … szombatra 6. Mi hétfőt akarunk elsőnek, ezért a `(nap + 6) % 7` a hétfőt 0-ra, a vasárnapot
6-ra képezi: ennyi üres cella jön az 1-je előtt. A `new Date(year, month + 1, 0)` a hónap utolsó napja, így a `getDate()` a napok
száma. Az `Array(offset).fill(null)` annyi üres cellát csinál, az `Array.from({ length: days }, (_, i) => i + 1)` pedig
`[1, 2, …, days]`-t. A spread összefűzi a két listát.

### A havi nézet

A naptár-komponens mutatja a címet nyilakkal, a hétköznapok nevét, és minden naphoz egy gombot, a hangulata színével. Hozd létre a
`src/components/MonthCalendar.jsx` fájlt:

```jsx file=src/components/MonthCalendar.jsx
import { dayKey, monthGrid, todayKey } from '../calendar.js'
import { moods } from '../moods.js'

const WEEKDAYS = ['H', 'K', 'Sze', 'Cs', 'P', 'Szo', 'V']

const MonthCalendar = ({ entries, month, selected, onSelect, onMove }) => {
  const { year, index } = month
  const title = new Intl.DateTimeFormat('hu-HU', { month: 'long', year: 'numeric' }).format(new Date(year, index, 1))

  return (
    <section className="mood__card">
      <div className="mood__nav">
        <button type="button" className="mood__button mood__button--ghost" aria-label="Előző hónap" onClick={() => onMove(-1)}>
          ‹
        </button>
        <span className="mood__month">{title}</span>
        <button type="button" className="mood__button mood__button--ghost" aria-label="Következő hónap" onClick={() => onMove(1)}>
          ›
        </button>
      </div>
      <div className="mood__calendar">
        {WEEKDAYS.map((name) => (
          <span key={name} className="mood__weekday">
            {name}
          </span>
        ))}
        {monthGrid(year, index).map((day, i) => {
          if (day === null) return <span key={`empty-${i}`} className="mood__empty-day" />
          const key = dayKey(year, index, day)
          const mood = moods.find((item) => item.value === entries[key]?.mood)
          const classes = ['mood__day', mood && 'is-logged', key === selected && 'is-selected', key === todayKey() && 'is-today'].filter(Boolean).join(' ')
          return (
            <button key={key} type="button" className={classes} style={mood && { background: mood.color }} aria-pressed={key === selected} onClick={() => onSelect(key)}>
              {day}
            </button>
          )
        })}
      </div>
    </section>
  )
}

export default MonthCalendar
```

A `classes` sor osztálylistát épít: egy tömb, amiben `false` vagy `undefined` áll azokra az osztályokra, amelyek nem érvényesek, a
`filter(Boolean)` ezeket eldobja, a `join(' ')` pedig szöveget csinál. A hónap egy `{ year, index }` objektum, mert egy szám (`0`–`11`) önmagában nem tudja az évet. Az üres
celláknak is kell kulcs (`empty-0`), mert nincs napjuk, ami megnevezné őket.

Az `App`-ban a hónap és a kiválasztott nap állapot; a hónapváltás egy `Date`-en át megy, ami magától kezeli a túlcsordulást (2026
12. hónapja 2027 januárja):

```jsx file=src/App.jsx
import MonthCalendar from './components/MonthCalendar.jsx'

// …az App-ban:
const [selected, setSelected] = useState(todayKey())
const now = new Date()
const [month, setMonth] = useState({ year: now.getFullYear(), index: now.getMonth() })

const moveMonth = (step) => {
  const next = new Date(month.year, month.index + step, 1)
  setMonth({ year: next.getFullYear(), index: next.getMonth() })
}

// …a szerkesztő most a kiválasztott napot szerkeszti, a naptár pedig alatta van:
<DayEditor date={selected} entry={entries[selected]} onChange={(entry) => setEntries({ ...entries, [selected]: entry })} />
<MonthCalendar entries={entries} month={month} selected={selected} onSelect={setSelected} onMove={moveMonth} />
```

Töröld a régi `const date = todayKey()` sort, mert a `selected` helyettesíti.

:::check Ellenőrzés
A naptár az aktuális hónapot mutatja, a mai nap aláhúzva. Kattints egy napra: sötét keretet kap, a fölötte lévő szerkesztő pedig azt a napot
mutatja. Válassz hangulatot: a nap a hangulat színére vált. A nyilak hónapot váltanak, és az 1-je mindig a megfelelő hétköznap alá esik
(hasonlítsd egy igazi naptárhoz).
:::

### Mentés

Egysoros változtatás: cseréld a bejegyzések `useState({})`-jét a kész `useLocalStorage` hookra, ami úgy működik, mint a `useState`, de az értéket a böngészőben is megőrzi.

```jsx file=src/App.jsx
import { useLocalStorage } from './useLocalStorage.js'

// …az App-ban, a useState({}) helyett:
const [entries, setEntries] = useLocalStorage('moods', {})
```

:::check Ellenőrzés
Töltsd ki néhány napot, frissíts: a színek ott vannak a naptáron. A dátum szerinti kulcsú objektum sima JSON-ként mentődik. A középső szint
kész: commitold.
:::

:::mistake Gyakori hiba
`new Date(year, month, day)` írása 1 és 12 közötti hónappal. A JavaScript a hónapokat **0**-tól számolja, így a `new Date(2026, 3, 1)` **április** 1-je.
Használd a valódi hónapszámot mínusz 1-gyel, vagy tartsd a 0-tól induló indexet, ahogy mi.
:::

## Haladó szint {level=3}

### Alvás és sport

Hogy kiderüljön, mi jár együtt a jó hangulattal, a bejegyzésnek két újabb adat kell: az alvás órái és hogy sportoltál-e. Add hozzá a
`DayEditor`-hoz: az alapértékeket és két vezérlőt a jegyzet alatt.

```jsx file=src/components/DayEditor.jsx
// …az alapértékek a set-ben:
const set = (changes) => onChange({ mood: null, note: '', sleep: 7, exercise: false, ...entry, ...changes })

// …a JSX-ben ez váltja le a teljes {entry?.mood && (…)} részt:
{entry?.mood && (
  <div className="mood__row">
    <textarea
      className="mood__input mood__textarea"
      value={entry.note}
      onChange={(event) => set({ note: event.target.value })}
      placeholder="Rövid jegyzet a napról"
      aria-label="Rövid jegyzet a napról"
    />
    <label>
      Alvás (óra){' '}
      <input className="mood__input mood__small" type="number" min="0" max="16" value={entry.sleep ?? 7} onChange={(event) => set({ sleep: Number(event.target.value) })} />
    </label>
    <label>
      <input type="checkbox" checked={entry.exercise ?? false} onChange={(event) => set({ exercise: event.target.checked })} /> Sportoltam
    </label>
  </div>
)}
```

A két vezérlő a jegyzetmezővel együtt a feltételen **belül** van, mert hangulat nélkül nincs `entry`, és az `entry.sleep` hibát dobna. A `??` alapértéket ad azoknak a korábban mentett napoknak, amelyeknél még nincs alvás és sport. A `{' '}` egy JSX-szövegként írt szóköz, hogy a sortörés ne ragassza össze a címkét és a mezőt.

### Minta adatok

Egy hónapnyi bejegyzés értelmessé teszi a következő részeket. A `src/sample.js` `makeSample()` függvénye az utolsó 30 napra egy-egy bejegyzést ad
(több alvás és sport jobb hangulatot ad, kis ingadozással). Egy gomb beolvasztja a valódi bejegyzések alá (`{ ...makeSample(), ...entries }`: a
valódiak nyernek), egy másik pedig mindent töröl:

```jsx file=src/App.jsx
import { makeSample } from './sample.js'

// …a JSX-ben, a <main> végén:
<div className="mood__tools">
  <button type="button" className="mood__button mood__button--ghost" onClick={() => setEntries({ ...makeSample(), ...entries })}>
    Minta adatok
  </button>
  <button type="button" className="mood__button mood__button--ghost" onClick={() => setEntries({})}>
    Mindent töröl
  </button>
</div>
```

### 30 napos grafikon

A grafikonhoz naponta egy sor kell, **a bejegyzés nélküli napokat is beleértve** (azok lyukak lesznek). A `lastDays` a mai naptól megy
visszafelé. Hozd létre a `src/stats.js` fájlt:

```js file=src/stats.js
export const average = (numbers) => (numbers.length === 0 ? null : numbers.reduce((sum, n) => sum + n, 0) / numbers.length)

// Naponta egy sor az utolsó `count` napra; a bejegyzés nélküli napok hangulata null (lyuk a vonalban).
export const lastDays = (entries, count) =>
  Array.from({ length: count }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - (count - 1 - i))
    const key = date.toLocaleDateString('sv-SE')
    return { key, label: key.slice(5), mood: entries[key]?.mood ?? null }
  })
```

Az `average` üres listára `null`-t ad, mert „a semmi átlaga” nem 0. A grafikon a Recharts könyvtár `LineChart`-ja: a grafikont JSX-ben írod le, ő pedig kirajzolja. A `connectNulls` átrajzolja a vonalat a lyukakon, a `domain={[1, 5]}` pedig a függőleges tengelyt a hangulatskálára
rögzíti. Hozd létre a `src/components/Insights.jsx` fájlt, a grafikonnal kezdve:

```jsx file=src/components/Insights.jsx
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { lastDays } from '../stats.js'

const Insights = ({ entries }) => {
  return (
    <section className="mood__card">
      <h2 className="mood__heading">Az elmúlt 30 nap</h2>
      <div className="mood__chart">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={lastDays(entries, 30)}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="label" interval={4} />
            <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} />
            <Tooltip />
            <Line type="monotone" dataKey="mood" stroke="#9a03b7" strokeWidth={2} connectNulls />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}

export default Insights
```

Importáld az `App`-ban (`import Insights from './components/Insights.jsx'`), és tedd a naptár alá: `<Insights entries={entries} />`.

### Mi jár együtt mivel, és heti összefoglaló

Most jönnek a számok. Hasonlítsd össze az átlagos hangulatot sportos és sport nélküli napokon, valamint 7 vagy több óra alvás után és kevesebb
után. Csak a hangulattal rendelkező bejegyzések számítanak. Légy őszinte a szövegben: kevés nappal a számok nem mondanak semmit, ezért hét
naplózott nap alatt több adatot kérünk:

```jsx file=src/components/Insights.jsx
import { average, lastDays } from '../stats.js'

const fixed = (value) => (value === null ? '–' : value.toFixed(1))

// …az Insights-ban, a return előtt:
const logged = Object.values(entries).filter((entry) => entry.mood)
const moodsOf = (test) => logged.filter(test).map((entry) => entry.mood)
const week = lastDays(entries, 7).filter((day) => day.mood !== null)

// …a JSX-ben, a grafikon szekciója után (tedd mindkét szekciót egy fragmentbe, <> … </>):
<section className="mood__card">
  <h2 className="mood__heading">Az elmúlt 7 nap</h2>
  <p>
    {week.length} nap naplózva, az átlag {fixed(average(week.map((day) => day.mood)))}.
  </p>
  <h2 className="mood__heading">Mi függ össze mivel?</h2>
  {logged.length < 7 ? (
    <p>Még kevés az adat: naplózz több napot, vagy próbáld ki a minta adatokat.</p>
  ) : (
    <ul className="mood__facts">
      <li>
        Sportos napokon az átlag {fixed(average(moodsOf((entry) => entry.exercise)))}, sport nélkül{' '}
        {fixed(average(moodsOf((entry) => !entry.exercise)))}.
      </li>
      <li>
        7+ óra alvás után az átlag {fixed(average(moodsOf((entry) => entry.sleep >= 7)))}, kevesebb után{' '}
        {fixed(average(moodsOf((entry) => entry.sleep < 7)))}.
      </li>
    </ul>
  )}
</section>
```

A `moodsOf` egy **tesztfüggvényt** kap, és azoknak a bejegyzéseknek a hangulatát adja, amelyek átmennek rajta: függvény argumentumként, mint maga a
`filter`.

:::check Ellenőrzés
Kattints a „Minta adatok” gombra: a naptár megtelik színekkel, a vonaldiagram az utolsó 30 napot mutatja, és megjelennek az összefüggések (a minta
úgy készült, hogy a sport és az alvás segít, ezért minden pár első száma magasabb). Vegyél fel egy saját napot: az felülírja a mintát azon a
napon. A „Mindent töröl” mindent kiürít. Az összefüggés nem bizonyíték: a sportos és jó hangulatú napok egyszerűen lehetnek jó napok. A
lecke kész: commitold.
:::

:::try Próbáld ki
Adj hozzá napi emlékeztetőt: egy értesítést a választott időpontra, (egy kattintás után kérj engedélyt a `Notification.requestPermission()`-nel, és egy effektből indíts
`new Notification(…)`-t). Vagy színezd az alvást: egy második vonal a grafikonon az alvás óráira, saját tengellyel.
:::

# Mit építünk?

Egy kis stúdió időpontfoglaló oldala: kiválasztasz egy szolgáltatást, egy napot egy **naptárban**, és egy szabad időpontot; a már foglalt (vagy a szolgáltatáshoz túl rövid) időpontok szürkék; megadod a neved és az e-mail-címed, és megkapod a visszaigazolást. Van egy „Kezelő” fül is, ahol a tulajdonos beállítja a **nyitvatartást**, és lemondja a foglalásokat. A nagy ötletek: a **dátumok és idők** (és miért ravaszak), az **átfedés** vizsgálata, ami megtalálja a foglalási ütközéseket, és hogy a végső ellenőrzésnek a „háttérrendszerben” kell történnie, nem az oldalban.

Az adatok kitaláltak (a stúdió, az emberek, a körülötted lévő foglalások), a böngésződben készülnek, és minden a `localStorage`-be mentődik. A dátumsegédeket magunk írjuk: ehhez az apphoz pár kis függvény elég, és így látod, mit végezne el helyetted egy olyan könyvtár, mint a date-fns.

:::levels
- Szolgáltatások listája, fix időpontlista, űrlap és visszaigazolás. | kb. 1,5 óra
- Valódi naptár, időpontok a nyitvatartásból, a szolgáltatás hosszából és a többi foglalásból. | kb. 3 óra
- Mentett lista ütközésvizsgálattal a „háttérrendszerben”, tulajdonosi fül nyitvatartással és lemondással. | kb. 2 óra
:::

**Jó, ha ismered** (ajánlott, de nem feltétel): állapot, listák, űrlapok, `Intl` és aszinkron függvények.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 47-booking/start https://github.com/mazsola739/rika-mentoring.git booking
cd booking
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `booking` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldalon a „Moonlight Studio” felirat látszik. A `src/App.css` kész (osztálynevek: `bk`, `bk__service`, `bk__day`, `bk__slot`, …). Két adatfájl érkezik vele: a `src/services.js` (négy szolgáltatás percekben megadott hosszal és árral) és a `src/seed.js` (a `makeBookings()` a következő két hétre készít néhány foglalást, hogy a naptár ne legyen üres; a közép szinten használjuk). A minták angolul vannak, nyugodtan lefordíthatod.
:::

### Szolgáltatás választása

A kódban a függvényeket [[arrow function|nyílfüggvényként]] írjuk: a `const Name = () => { … }` ugyanazt csinálja, mint a `function Name() { … }`, és ha a törzs egyetlen kifejezés, azt `return` nélkül adja vissza.

Minden szolgáltatáshoz egy gomb. A kiválasztott `aria-pressed`, amit a CSS zöld kerettel mutat. `src/components/ServicePicker.jsx`:

```jsx file=src/components/ServicePicker.jsx
import { SERVICES } from '../services.js'

const ServicePicker = ({ value, onChange }) => (
  <div className="bk__services">
    {SERVICES.map((service) => (
      <button key={service.id} type="button" className="bk__service" aria-pressed={value === service.id} onClick={() => onChange(service.id)}>
        <strong>{service.name}</strong>
        <span className="bk__muted">
          {service.minutes} perc · €{service.price}
        </span>
      </button>
    ))}
  </div>
)

export default ServicePicker
```

A komponens nem őrzi a választást: a `value` és az `onChange` a szülőtől jön, akinek szintén tudnia kell róla (az időpontok a szolgáltatástól függnek). Az így leadott értékek neve [[props]], az általuk irányított komponens pedig *vezérelt*, mint egy beviteli mező, ami a kapott értéket mutatja, és minden változást jelez.

### Fix időpontlista

Az idők számok: **éjfél óta eltelt percek** (a 9:00 az 540, a 9:30 az 570). A számokat könnyű összehasonlítani és összeadni, pont ezt csinálja egy foglalórendszer egész nap. Egy kis függvény szöveggé alakítja őket. `src/dates.js`:

```js file=src/dates.js
const pad = (number) => String(number).padStart(2, '0')

// Éjfél óta eltelt percek -> "09:30"
export const formatTime = (minutes) => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`
```

A `padStart(2, '0')` kétjegyűre tölti fel a számot nullákkal, így a 9-ből „09” lesz. Aztán a gombrács, `src/components/SlotGrid.jsx`. Egy időpont `{ start, end, free }`; egy foglalt időpont letiltott gomb:

```jsx file=src/components/SlotGrid.jsx
import { formatTime } from '../dates.js'

const SlotGrid = ({ slots, value, onChange }) => {
  if (!slots.some((slot) => slot.free)) return <p className="bk__muted">Ezen a napon nincs szabad időpont.</p>

  return (
    <div className="bk__slots">
      {slots.map((slot) => (
        <button key={slot.start} type="button" className="bk__slot" disabled={!slot.free} aria-pressed={value === slot.start} onClick={() => onChange(slot.start)}>
          {formatTime(slot.start)}
        </button>
      ))}
    </div>
  )
}

export default SlotGrid
```

### Az űrlap és a visszaigazolás

A `src/components/BookingForm.jsx` nevet és e-mailt kér, ellenőrzi őket, és átadja az `onSubmit`-nak. Az oldal dönti el, mi a foglalás:

```jsx file=src/components/BookingForm.jsx
import { useState } from 'react'

// Nevet és e-mailt kér, aztán meghívja az `onSubmit`-ot (lehet aszinkron). Az oldal dönti el, mit jelent a foglalás.
const BookingForm = ({ summary, onSubmit }) => {
  const [form, setForm] = useState({ name: '', email: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const change = (name) => (event) => setForm({ ...form, [name]: event.target.value })

  const submit = async (event) => {
    event.preventDefault()
    if (!form.name.trim()) return setError('Add meg a nevedet.')
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError('Adj meg egy e-mail-címet.')
    setBusy(true)
    setError('')
    try {
      await onSubmit({ name: form.name.trim(), email: form.email.trim() })
    } catch (failure) {
      setError(failure.message)
      setBusy(false)
    }
  }

  return (
    <form className="bk__form" onSubmit={submit} noValidate>
      <strong>{summary}</strong>
      <label className="bk__field">
        Név
        <input className="bk__input" value={form.name} onChange={change('name')} autoComplete="name" />
      </label>
      <label className="bk__field">
        E-mail
        <input className="bk__input" type="email" value={form.email} onChange={change('email')} autoComplete="email" />
      </label>
      {error && (
        <p className="bk__error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="bk__button" disabled={busy}>
        {busy ? 'Foglalás folyamatban…' : 'Foglalás'}
      </button>
    </form>
  )
}

export default BookingForm
```

A `useState` megőriz egy értéket, és ha változik, újrarajzolja a komponenst. Figyeld meg, hogy a `busy` csak hibánál kapcsol ki: siker esetén az űrlapot a visszaigazolás váltja fel. Minden az `App.jsx`-ben áll össze. Az időpontok egyelőre fix lista; minden negyedik előre le van foglalva, hogy lásd a letiltott stílust:

```jsx file=src/App.jsx
import { useState } from 'react'
import './App.css'
import BookingForm from './components/BookingForm.jsx'
import ServicePicker from './components/ServicePicker.jsx'
import SlotGrid from './components/SlotGrid.jsx'
import { formatTime } from './dates.js'
import { SERVICES } from './services.js'

// Tizenkét fél órás időpont 9:00-tól. Minden negyedik színlelve foglalt.
const FIXED_SLOTS = Array.from({ length: 12 }, (_, index) => ({ start: 540 + index * 30, end: 570 + index * 30, free: index % 4 !== 3 }))

const App = () => {
  const [serviceId, setServiceId] = useState('')
  const [start, setStart] = useState(null)
  const [done, setDone] = useState(null)

  const service = SERVICES.find((item) => item.id === serviceId)
  const slot = FIXED_SLOTS.find((item) => item.start === start)

  if (done) {
    return (
      <main className="bk">
        <div className="bk__confirm">
          <h2>A foglalásod megvan!</h2>
          <p>
            <strong>{done.service}</strong>
            <br />
            {formatTime(done.start)}-tól {formatTime(done.end)}-ig, köszönjük, {done.name}.
          </p>
          <button type="button" className="bk__button" onClick={() => setDone(null)}>
            Új foglalás
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="bk">
      <h1 className="bk__title">Holdfény Stúdió</h1>
      <section className="bk__section">
        <h2>1. Válassz szolgáltatást</h2>
        <ServicePicker value={serviceId} onChange={setServiceId} />
      </section>
      {service && (
        <section className="bk__section">
          <h2>2. Válassz időpontot</h2>
          <SlotGrid slots={FIXED_SLOTS} value={start} onChange={setStart} />
        </section>
      )}
      {service && slot && (
        <section className="bk__section">
          <h2>3. Add meg az adataidat</h2>
          <BookingForm summary={`${service.name} · ${formatTime(slot.start)}`} onSubmit={(person) => setDone({ service: service.name, start: slot.start, end: slot.start + service.minutes, ...person })} />
        </section>
      )}
    </main>
  )
}

export default App
```

Az oldal lépésről lépésre nő: minden szakasz csak akkor jelenik meg, ha az előzőt kiválasztottad (`service &&`, `slot &&`). A befejezés ideje a kezdés plusz a szolgáltatás hossza.

:::check Ellenőrzés
Válassz egy szolgáltatást: megjelennek az időpontok, minden negyedik szürke és áthúzott. Válassz időpontot: megjelenik az űrlap. Nyomd meg a „Foglalás” gombot üres névvel: üzenet. Töltsd ki: visszaigazolás a szolgáltatással és az időkkel; az „Új foglalás” visszavisz. A kezdő szint kész: commitolj.
:::

## Közép szint {level=2}

### A dátumok ravaszak

Egy foglalórendszerben a dátum **szöveg meg szabályok**. A napot **dátumkulcsként** tartjuk: a `2026-12-06` szöveg a látogató saját időzónájában. Az ilyen szöveg egy sima `<`-rel helyesen rendezhető és összehasonlítható (ezért áll elöl az év), és nincs benne a `Date` objektum éjfélre állított időzóna-meglepetése. Add hozzá a `src/dates.js`-hez:

```js file=src/dates.js
export const dateKey = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

export const parseKey = (key) => {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, month - 1, day) // a 0. hónap a január, ezért kivonunk 1-et
}

// Egy havi naptár cellái, a hetek hétfőn kezdődnek. Az 1-je előtti és az utolsó nap utáni üres cellák null értékek.
export const monthGrid = (year, month) => {
  const offset = (new Date(year, month, 1).getDay() + 6) % 7 // a JavaScriptben a vasárnap 0, mi hétfővel akarunk kezdeni
  const days = new Date(year, month + 1, 0).getDate() // a következő hónap 0. napja az e havi utolsó nap
  const cells = [...Array(offset).fill(null), ...Array.from({ length: days }, (_, index) => new Date(year, month, index + 1))]
  while (cells.length % 7 !== 0) cells.push(null)
  return cells
}
```

Két híres csapda van benne. A hónapok **0**-tól számolnak (a január `0`), és a `getDay()` a hetet a **vasárnap = 0** értéktől számolja. A `monthGrid` mindkettőt kikerüli: a `(getDay() + 6) % 7` a vasárnapos kezdést hétfőssé alakítja, a „következő hónap 0. napja” pedig ügyes mód az e havi utolsó nap megszerzésére. Az eredmény cellák listája, mindegyik `Date` vagy `null` egy üres cellára, hetes sorokban.

### A naptár

A `src/components/Calendar.jsx` egy hónapot rajzol, gombokkal a hónapok közti lépkedéshez. Nem dönti el, mely napok elérhetők: megkérdezi az `isOpen(key)`-t.

```jsx file=src/components/Calendar.jsx
import { dateKey, monthGrid } from '../dates.js'

// Egy havi rács. Az `isOpen(key)` megmondja, hogy egy nap kiválasztható-e; a `month` a mutatott oldal { year, month } értéke.
const Calendar = ({ month, onMonth, value, onChange, isOpen }) => {
  const today = dateKey(new Date())
  const first = new Date(month.year, month.month, 1)
  const step = (by) => {
    const next = new Date(month.year, month.month + by, 1) // a JavaScript a 12. hónapot átgörgeti a következő év januárjába
    onMonth({ year: next.getFullYear(), month: next.getMonth() })
  }
  // A 2024-01-01 hétfő volt: hét nap belőle megadja a hétköznapok neveit, hétfővel kezdve.
  const weekdays = Array.from({ length: 7 }, (_, index) => new Intl.DateTimeFormat('hu-HU', { weekday: 'short' }).format(new Date(2024, 0, 1 + index)))

  return (
    <div className="bk__calendar">
      <div className="bk__calendar-head">
        <button type="button" className="bk__button bk__button--ghost bk__button--small" aria-label="Előző hónap" onClick={() => step(-1)}>
          ‹
        </button>
        <span aria-live="polite">{new Intl.DateTimeFormat('hu-HU', { month: 'long', year: 'numeric' }).format(first)}</span>
        <button type="button" className="bk__button bk__button--ghost bk__button--small" aria-label="Következő hónap" onClick={() => step(1)}>
          ›
        </button>
      </div>
      <div className="bk__grid">
        {weekdays.map((name) => (
          <span key={name} className="bk__weekday">
            {name}
          </span>
        ))}
        {monthGrid(month.year, month.month).map((day, index) => {
          if (!day) return <span key={index} />
          const key = dateKey(day)
          const classes = ['bk__day', key === today && 'is-today', key === value && 'is-selected'].filter(Boolean).join(' ')
          return (
            <button key={key} type="button" className={classes} disabled={!isOpen(key)} aria-pressed={key === value} onClick={() => onChange(key)}>
              {day.getDate()}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default Calendar
```

Az `Intl.DateTimeFormat` a hétköznapok és hónapok nevét a megfelelő nyelven írja ki, így nincs szükség névlistára. Az üres celláknak nincs tartós azonosítójuk, ezért a `key`-ük a sorszám, ami itt rendben van: sosem rendeződnek át.

### Szabad időpontok: nyitvatartás, hossz és átfedés

Ez a lecke szíve. Egy nap időpontjai három dologtól függenek: az adott hétköznap **nyitvatartásától**, a **szolgáltatás hosszától** (egy 90 perces szolgáltatásnak zárás előtt véget kell érnie) és a **meglévő foglalásoktól**. Két időtartam **átfed**, ha mindegyik előbb kezdődik, mint ahogy a másik véget ér. Rajzold le: ha az A pont akkor ér véget, amikor a B kezdődik, nem fednek át (az `A.end` nem nagyobb, mint a `B.start`), így az egymás utáni foglalások rendben vannak. `src/slots.js`:

```js file=src/slots.js
import { dateKey, parseKey } from './dates.js'

export const STEP = 30 // egy időpont félóránként kezdődhet

// Nyitvatartás hétköznaponként (0 = vasárnap), éjfél óta eltelt percekben: [nyitás, zárás], vagy null, ha zárva van.
export const DEFAULT_HOURS = { 0: null, 1: [540, 1020], 2: [540, 1020], 3: [540, 1020], 4: [540, 1020], 5: [540, 1020], 6: [600, 840] }

// Két időtartam átfed, ha mindegyik előbb kezdődik, mint ahogy a másik véget ér.
export const isOverlap = (a, b) => a.start < b.end && b.start < a.end

// Egy nap minden lehetséges időpontja egy szolgáltatásra, mindegyik szabadnak vagy foglaltnak jelölve.
export const slotsFor = ({ date, service, bookings, hours, now = new Date() }) => {
  const open = hours[parseKey(date).getDay()]
  if (!open) return []
  const nowMinutes = now.getHours() * 60 + now.getMinutes()
  const taken = bookings.filter((booking) => booking.date === date)
  const slots = []
  for (let start = open[0]; start + service.minutes <= open[1]; start += STEP) {
    const slot = { start, end: start + service.minutes }
    const past = date < dateKey(now) || (date === dateKey(now) && start <= nowMinutes)
    slots.push({ ...slot, free: !past && !taken.some((booking) => isOverlap(slot, booking)) })
  }
  return slots
}
```

Olvasd a ciklust: a nyitástól indulunk, és 30 percenként lépünk, amíg a szolgáltatás **még belefér zárás előtt** (`start + service.minutes <= open[1]`). Minden jelölt `free`, ha nem a múltban van, és nem fed át a nap egyik foglalásával sem. Egy zárt napnak (`null`) nincs időpontja. A függvény a `now`-t paraméterként kapja, alapértékkel: bármilyen kitalált „most”-tal könnyű tesztelni. Az órák objektumát kívülről kapja, nem importálja, mert a tulajdonos később meg fogja változtatni.

:::mistake Gyakori hiba
Csak a kezdések összehasonlítása (`booking.start === slot.start`). Egy 10:00-kor kezdődő egyórás masszázs egy 10:30-as hajvágást is blokkol, és ez az összehasonlítás ezt elmulasztaná. Mindig **tartományokat** hasonlíts össze.
:::

### Minden együtt

Vidd át az egész folyamatot az `App`-ból a `src/components/Booking.jsx` fájlba. Ez birtokolja a választásokat (szolgáltatás, hónap, nap, időpont), és minden rajzoláskor **kiszámolja** az időpontokat. A foglalások és az órák egyelőre a szülőtől jönnek:

```jsx file=src/components/Booking.jsx
import { useState } from 'react'
import BookingForm from './BookingForm.jsx'
import Calendar from './Calendar.jsx'
import ServicePicker from './ServicePicker.jsx'
import SlotGrid from './SlotGrid.jsx'
import { dateKey, formatTime, parseKey } from '../dates.js'
import { SERVICES } from '../services.js'
import { slotsFor } from '../slots.js'

const Booking = ({ bookings, setBookings, hours }) => {
  const today = new Date()
  const [serviceId, setServiceId] = useState('')
  const [month, setMonth] = useState({ year: today.getFullYear(), month: today.getMonth() })
  const [date, setDate] = useState('')
  const [start, setStart] = useState(null)
  const [done, setDone] = useState(null)

  const service = SERVICES.find((item) => item.id === serviceId)
  const slotsOf = (key) => slotsFor({ date: key, service, bookings, hours })
  const slots = date && service ? slotsOf(date) : []
  const slot = slots.find((item) => item.start === start)
  const dayText = (key) => new Intl.DateTimeFormat('hu-HU', { dateStyle: 'full' }).format(parseKey(key))

  const pickService = (id) => {
    setServiceId(id)
    setStart(null) // a régi időpont lehet, hogy nem fér bele az új szolgáltatásba
  }

  const book = (person) => {
    const booking = { id: crypto.randomUUID(), date, start: slot.start, end: slot.end, serviceId, ...person }
    setBookings([...bookings, booking])
    setDone(booking)
  }

  const reset = () => {
    setDone(null)
    setServiceId('')
    setDate('')
    setStart(null)
  }

  if (done) {
    return (
      <div className="bk__confirm">
        <h2>A foglalásod megvan!</h2>
        <p>
          <strong>{SERVICES.find((item) => item.id === done.serviceId).name}</strong>
          <br />
          {dayText(done.date)}, {formatTime(done.start)}-tól {formatTime(done.end)}-ig
        </p>
        <button type="button" className="bk__button" onClick={reset}>
          Új foglalás
        </button>
      </div>
    )
  }

  return (
    <>
      <section className="bk__section">
        <h2>1. Válassz szolgáltatást</h2>
        <ServicePicker value={serviceId} onChange={pickService} />
      </section>
      {service && (
        <section className="bk__section">
          <h2>2. Válassz napot</h2>
          <Calendar month={month} onMonth={setMonth} value={date} onChange={setDate} isOpen={(key) => key >= dateKey(today) && slotsOf(key).some((item) => item.free)} />
        </section>
      )}
      {service && date && (
        <section className="bk__section">
          <h2>3. Válassz időpontot</h2>
          <SlotGrid slots={slots} value={start} onChange={setStart} />
        </section>
      )}
      {slot && (
        <section className="bk__section">
          <h2>4. Add meg az adataidat</h2>
          <BookingForm summary={`${service.name} · ${dayText(date)} · ${formatTime(slot.start)}–${formatTime(slot.end)}`} onSubmit={book} />
        </section>
      )}
    </>
  )
}

export default Booking
```

Egy nap csak akkor kattintható, ha nem a múltban van **és** van legalább egy szabad időpontja (`isOpen`). Így egy teljesen foglalt nap, egy vasárnap és a tegnap mind szürke, külön kód nélkül: mind abból következik, hogy „nincs szabad időpont”. Egy másik szolgáltatás választása változtathatja, mely napok szabadok, ezért a naptár minden rajzoláskor újra megkérdezi. Az `App.jsx` a címre, a foglalásokra és az órákra zsugorodik:

```jsx file=src/App.jsx
import { useState } from 'react'
import './App.css'
import Booking from './components/Booking.jsx'
import { makeBookings } from './seed.js'
import { DEFAULT_HOURS } from './slots.js'

const App = () => {
  const [bookings, setBookings] = useState(makeBookings)

  return (
    <main className="bk">
      <h1 className="bk__title">Holdfény Stúdió</h1>
      <Booking bookings={bookings} setBookings={setBookings} hours={DEFAULT_HOURS} />
    </main>
  )
}

export default App
```

:::check Ellenőrzés
Válaszd a „Relaxing massage” szolgáltatást: a naptár a hónapot mutatja, a múlt napok, a vasárnapok és a teljesen foglalt napok szürkék. Válassz egy napot: megjelennek az időpontok; némelyik áthúzott (a kitalált foglalások lefoglalták). Válts a „Colour and style” (90 perc) szolgáltatásra: kevesebb időpont, és egyik sem ér véget zárás (17:00; a szombat 14:00-kor zár) után. Foglalj egy időpontot: a visszaigazolás mutatja a napot, és ha ugyanarra a napra újra foglalsz, az az időpont és az átfedők eltűnnek. A közép szint kész: commitolj. (A foglalások egyelőre a memóriában élnek: egy újratöltés elfelejti a tieidet.)
:::

## Haladó szint {level=3}

### Mentett lista és háttérrendszeri ellenőrzés

Az oldal elrejti a foglalt időpontokat, de az oldal **nem a hatóság**: egy második böngészőfül egy pillanattal ezelőtt lefoglalhatta ugyanazt az időpontot, egy ügyes látogató pedig közvetlenül hívhatja a foglaló függvényt. A végső ellenőrzés a háttérrendszeré. Ezt színjátékkal utánozzuk: a `src/bookingApi.js` a listát a `localStorage`-ben tartja, vár egy kicsit, mint a hálózat, és **a foglalás pillanatában ellenőrzi az ütközést**, frissen beolvasva a listát:

```js file=src/bookingApi.js
import { isOverlap, DEFAULT_HOURS } from './slots.js'
import { makeBookings } from './seed.js'

// Színjáték háttérrendszer: az „adatbázis” a localStorage. A fontos ellenőrzések itt vannak, nem az oldalban.
const BOOKINGS_KEY = 'booking-list'
const HOURS_KEY = 'booking-hours'

const read = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key))
  } catch {
    return null
  }
}

const wait = () => new Promise((resolve) => setTimeout(resolve, 400 + Math.random() * 300))

export const loadBookings = () => {
  const saved = read(BOOKINGS_KEY)
  if (saved) return saved
  const seeded = makeBookings()
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(seeded))
  return seeded
}

export const loadHours = () => read(HOURS_KEY) ?? DEFAULT_HOURS
export const saveHours = (hours) => localStorage.setItem(HOURS_KEY, JSON.stringify(hours))

// A foglalás pillanatában újra beolvassa a listát: egy másik fül az oldal kirajzolása óta lefoglalhatta az időpontot.
export const createBooking = async (data) => {
  await wait()
  const list = loadBookings()
  if (list.some((booking) => booking.date === data.date && isOverlap(booking, data))) throw new Error('conflict')
  const booking = { id: crypto.randomUUID(), ...data }
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify([...list, booking]))
  return booking
}

export const cancelBooking = (id) => {
  const list = loadBookings().filter((booking) => booking.id !== id)
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(list))
  return list
}
```

Ugyanaz az `isOverlap` függvény fut itt és az oldalban: egy szabály, egyszer megírva. A `loadBookings` a kitalált foglalásokat az első alkalommal készíti el, és elmenti, hogy maradjanak. Az `App`-ban ebből indulj (`useState(loadBookings)`, a teljes fájl lent), a `Booking`-ban pedig a `book` függvény most megvárja a háttérrendszert, és kezeli azt az esetet, amikor „valaki gyorsabb volt”:

```jsx file=src/components/Booking.jsx
import { createBooking, loadBookings } from '../bookingApi.js'

// …a Booking-ban:
const [notice, setNotice] = useState('')

const book = async (person) => {
  try {
    const booking = await createBooking({ date, start: slot.start, end: slot.end, serviceId, ...person })
    setBookings([...bookings, booking])
    setDone(booking)
  } catch (failure) {
    if (failure.message !== 'conflict') throw failure // a többi hibát az űrlap mutatja
    // Valaki más gyorsabb volt: megmutatjuk, mit foglalt, és másik időpontot kérünk.
    setBookings(loadBookings())
    setStart(null)
    setNotice('Ezt az időpontot közben valaki lefoglalta. Válassz másikat.')
  }
}

// …a „3. Válassz időpontot” szakaszban, a rács fölött, és töröld az üzenetet, ha új időpontot választanak:
{notice && (
  <p className="bk__error" role="alert">
    {notice}
  </p>
)}
<SlotGrid slots={slots} value={start} onChange={(value) => { setStart(value); setNotice('') }} />
```

Az `App.jsx` most a mentett listából indul (a `makeBookings` helyett a `loadBookings`):

```jsx file=src/App.jsx
import { useState } from 'react'
import './App.css'
import { loadBookings } from './bookingApi.js'
import Booking from './components/Booking.jsx'
import { DEFAULT_HOURS } from './slots.js'

const App = () => {
  const [bookings, setBookings] = useState(loadBookings)

  return (
    <main className="bk">
      <h1 className="bk__title">Holdfény Stúdió</h1>
      <Booking bookings={bookings} setBookings={setBookings} hours={DEFAULT_HOURS} />
    </main>
  )
}

export default App
```

Azt a hibát, ami nem ütközés, szándékosan újra eldobjuk: az űrlap elkapja, és a gombja alatt megjeleníti az üzenetet.

:::check Ellenőrzés
Foglalj valamit, és töltsd újra az oldalt: a foglalásod megvan, és az időpontja szürke. Most a kétfüles teszt: nyisd meg az oldalt **két fülön**, mindkettőben válaszd ugyanazt a szolgáltatást, napot és időpontot, és az elsőben nyomd meg a „Foglalás” gombot. A másodikban (ami még szabadnak mutatja az időpontot) is nyomd meg: a rövid várakozás után azt írja, hogy „Ezt az időpontot közben valaki lefoglalta”, és a rács frissül, az időpont foglalt.
:::

### A tulajdonos füle: nyitvatartás és lemondás

A nyitvatartás az `App` állapota lesz, minden változásnál mentve, egy második füllel, ami szerkeszti. Az új `App.jsx` (a cím alatt két fülgomb, az `aria-pressed` mondja meg, melyik aktív, alatta a kiválasztott fül):

A `useEffect` a képernyő kirajzolása után futtat kódot, és újra, ha a listájában lévő érték változik: itt elmenti a nyitvatartást, valahányszor a `hours` változik.

```jsx file=src/App.jsx
import { useEffect, useState } from 'react'
import './App.css'
import { loadBookings, loadHours, saveHours } from './bookingApi.js'
import Admin from './components/Admin.jsx'
import Booking from './components/Booking.jsx'

const App = () => {
  const [tab, setTab] = useState('book')
  const [bookings, setBookings] = useState(loadBookings)
  const [hours, setHours] = useState(loadHours)

  useEffect(() => {
    saveHours(hours)
  }, [hours])

  return (
    <main className="bk">
      <h1 className="bk__title">Holdfény Stúdió</h1>
      <div className="bk__tabs">
        <button type="button" className="bk__tab" aria-pressed={tab === 'book'} onClick={() => setTab('book')}>
          Foglalás
        </button>
        <button type="button" className="bk__tab" aria-pressed={tab === 'manage'} onClick={() => setTab('manage')}>
          Kezelő
        </button>
      </div>
      {tab === 'book' ? (
        <Booking bookings={bookings} setBookings={setBookings} hours={hours} />
      ) : (
        <Admin bookings={bookings} setBookings={setBookings} hours={hours} setHours={setHours} />
      )}
    </main>
  )
}

export default App
```

A `src/components/Admin.jsx` felsorolja a hétköznapokat (hétfővel kezdve) egy nyitva/zárva jelölőnégyzettel és két időmezővel, alatta pedig az összes foglalást lemondás gombbal:

```jsx file=src/components/Admin.jsx
import { cancelBooking } from '../bookingApi.js'
import { formatTime, parseTime } from '../dates.js'
import { SERVICES } from '../services.js'

const DAYS = [1, 2, 3, 4, 5, 6, 0] // hétfővel kezdve

const Admin = ({ bookings, setBookings, hours, setHours }) => {
  const dayName = (day) => new Intl.DateTimeFormat('hu-HU', { weekday: 'long' }).format(new Date(2024, 0, 7 + day)) // a 2024-01-07 vasárnap volt
  const sorted = [...bookings].sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start)

  const setOpen = (day, isOpen) => setHours({ ...hours, [day]: isOpen ? [540, 1020] : null })
  const setTime = (day, index, text) => {
    const range = [...hours[day]]
    range[index] = parseTime(text)
    if (range[0] < range[1]) setHours({ ...hours, [day]: range }) // sosem zárunk nyitás előtt
  }

  return (
    <>
      <p className="bk__muted">Ehhez a laphoz nem kell belépés. Egy valódi foglalórendszerben csak a tulajdonos látná (ehhez belépés és igazi szerver kell).</p>
      <section className="bk__section">
        <h2>Nyitvatartás</h2>
        <ul className="bk__hours">
          {DAYS.map((day) => (
            <li key={day}>
              <span>{dayName(day)}</span>
              <label>
                <input type="checkbox" checked={Boolean(hours[day])} onChange={(event) => setOpen(day, event.target.checked)} /> Nyitva
              </label>
              {hours[day] ? (
                <span className="bk__times">
                  <input className="bk__input" type="time" step="1800" value={formatTime(hours[day][0])} onChange={(event) => setTime(day, 0, event.target.value)} aria-label={`${dayName(day)} nyitás`} />
                  –
                  <input className="bk__input" type="time" step="1800" value={formatTime(hours[day][1])} onChange={(event) => setTime(day, 1, event.target.value)} aria-label={`${dayName(day)} zárás`} />
                </span>
              ) : (
                <span className="bk__muted">Zárva</span>
              )}
            </li>
          ))}
        </ul>
      </section>
      <section className="bk__section">
        <h2>Foglalások</h2>
        {sorted.length === 0 && <p className="bk__muted">Nincs foglalás.</p>}
        <ul className="bk__list">
          {sorted.map((booking) => (
            <li key={booking.id} className="bk__item">
              <span>
                <strong>{booking.date}</strong> {formatTime(booking.start)}–{formatTime(booking.end)} · {SERVICES.find((item) => item.id === booking.serviceId).name} · {booking.name}
              </span>
              <button type="button" className="bk__button bk__button--ghost bk__button--small" onClick={() => setBookings(cancelBooking(booking.id))}>
                Lemondás
              </button>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}

export default Admin
```

Add hozzá a `dates.js`-hez a `formatTime` párját:

```js file=src/dates.js
// "09:30" -> éjfél óta eltelt percek
export const parseTime = (text) => {
  const [hours, minutes] = text.split(':').map(Number)
  return hours * 60 + minutes
}
```

A nyitvatartás sima adat (`{ 1: [540, 1020], 0: null, … }`), így a tulajdonos változtatása új logika nélkül folyik át a `slotsFor`-on a naptárba: ez a haszna annak, hogy számolunk a tárolás helyett. A korábban kötött foglalások maradnak, még ha most kívül is esnek a nyitvatartáson: a nyitvatartás módosítása sosem töröl csendben egy vásárlói foglalást.

:::check Ellenőrzés
A „Kezelő” fülön vedd ki a pipát szerdánál a „Nyitva”-ból, és válts a „Foglalás”-ra: minden szerda szürke. Állítsd a szombatot 10:00–12:00-ra, és válaszd a „Colour and style” (90 perc) szolgáltatást: a szombat ekkor csak a 10:00 és 10:30 kezdést kínálja. Mondj le egy foglalást a listában: visszaváltva az az időpont újra szabad. Töltsd újra: az órák és a lista úgy vannak, ahogy hagytad. A lecke kész: commitolj.
:::

:::mistake Gyakori hiba
Egy foglalást helyi időből készült `Date`-ként tárolni, és egy másik időzónájú szervernek küldeni: a budapesti 10:00 máshol 09:00 vagy 01:00 lesz, és a vendégek egy órát tévednek. Mi ezt úgy kerültük el, hogy a napot szövegként, az időt percekben tartottuk, a *stúdió* idejében. Egy valódi rendszer tárolja, melyik időzónában van a stúdió, és csak megjelenítéskor vált át.
:::

:::try Próbáld ki
Adj hozzá 15 perces „puffert” minden foglalás után (takarítási idő), az átfedés-vizsgálatban megnyújtva az `end`-et. Vagy egy **heti nézetet**, ami hét nap szabad időpontját mutatja egyszerre, a `dateKey` és egy napszám segítségével. Egy valódi stúdió előző napi emlékeztetőt is küldene e-mailben, ehhez egy levelet küldő szerver kell: az itt épített foglalási adat pontosan az, amit az a szerver olvasna.
:::

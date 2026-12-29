# Mit építünk?

Egy tábla az álláskereséshez. Minden jelentkezés egy kártya a céggel, a pozícióval és a dátummal; a kártyák négy oszlopban ülnek (Jelentkeztem, Interjú, Ajánlat, Elutasítva), és ahogy a folyamat halad, **húzod** őket egyik oszlopból a másikba. Kereshetsz, elrejtheted az elutasítottakat, megadhatsz interjúdátumot és emlékeztetőt kapsz, és láthatod, hány cég válaszolt valójában, önéletrajz-verziónként is. Az adatok a böngésződben maradnak.

:::levels
- Jelentkezések listája, amihez hozzáadhatsz, a státuszát átállíthatod, és törölheted. | kb. 1,5 óra
- Státuszoszlopok húzással (dnd-kit), keresés és szűrő. | kb. 2 óra
- Interjú-emlékeztetők, statisztika és önéletrajz-verziók. | kb. 1,5 óra
:::

**Jó, ha ismered (ajánlott, de nem kötelező):** komponensek, állapot, `useEffect`, mentés `localStorage`-ba, objektumokból álló tömbök kezelése. Mindegyiket röviden elmagyarázzuk, ahol előkerül.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 37-job-tracker/start https://github.com/mazsola739/rika-mentoring.git job-tracker
cd job-tracker
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `job-tracker` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldal a „Job Application Tracker” címet mutatja. A `src/App.css` kész (osztályok: `jobs`, `jobs__form`, `jobs__board`, `jobs__column`, `jobs__job`, …). A `src/seed.js` öt kitalált jelentkezést tartalmaz, a `src/useLocalStorage.js` pedig egy kész hook, ami úgy működik, mint a `useState`, de a böngészőben is elmenti az értéket. Az `npm install` letöltötte az `@dnd-kit/core`-t is, a következő szint húzós könyvtárát.
:::

### Egy jelentkezés adat

Nyisd meg a `src/seed.js` fájlt. Egy jelentkezés egy [[objektum|object]]:

```js
{ id: 1, company: 'Lumen Works', role: 'Frontend Developer', applied: '2026-11-20', status: 'interview', interview: '2026-12-06', cv: 'v2' }
```

A `status` négy szó egyike, a `STATUSES`-ben felsorolva: `applied`, `interview`, `offer`, `rejected`. Az `applied` és az `interview` mező `ÉÉÉÉ-HH-NN` alakú dátum: ez a szövegforma sima szövegként is jól rendeződik, és egy `<input type="date">` pontosan ilyet ad. Az üres `interview` azt jelenti: „még nincs interjú”. A `cv` az elküldött önéletrajz verziója. A seed dátumait a mai naptól számoljuk, így a haladó szint emlékeztetőinek mindig van mit mutatniuk.

### A lista és az űrlap

Az egész álláskeresés **egyetlen tömb** egyetlen állapotban. Minden más (oszlopok, számlálók, statisztika) ebből számolódik, sosem tároljuk másodszor. Kezdd egy kis űrlap-komponenssel, a `src/components/AddForm.jsx`-szel, ami a két szövegmezőt kezeli, és a kész értékeket egy propon át adja fel:

```jsx file=src/components/AddForm.jsx
import { useState } from 'react'

const AddForm = ({ onAdd }) => {
  const [company, setCompany] = useState('')
  const [role, setRole] = useState('')

  const submit = (event) => {
    event.preventDefault()
    if (!company.trim() || !role.trim()) return
    onAdd(company.trim(), role.trim())
    setCompany('')
    setRole('')
  }

  return (
    <form className="jobs__form" onSubmit={submit}>
      <input className="jobs__input" value={company} onChange={(event) => setCompany(event.target.value)} placeholder="Cég" aria-label="Cég" />
      <input className="jobs__input" value={role} onChange={(event) => setRole(event.target.value)} placeholder="Pozíció" aria-label="Pozíció" />
      <button type="submit" className="jobs__button">
        Hozzáadás
      </button>
    </form>
  )
}

export default AddForm
```

A `const AddForm = ({ onAdd }) => …` nyílfüggvényként írt komponens, az `onAdd` pedig egy [[prop|props]], a szülőtől kapott érték (itt egy függvény). Mindkét mező [[vezérelt beviteli mező|controlled input]]: az értékét [[állapotból|state]] veszi (`useState`, a React megjegyzi), az `onChange` pedig visszaírja. A `submit` megállítja az oldal újratöltését, üres űrlapnál nem csinál semmit, és kiüríti a mezőket. A `src/App.jsx`-ben tartsd a jelentkezéseket a mentő hookban, a seeddel mint kezdőértékkel, és írd meg azt a három **létrehozás, módosítás, törlés** függvényt, ami minden adatos appnak kell:

```jsx file=src/App.jsx
import './App.css'
import AddForm from './components/AddForm.jsx'
import { SEED, STATUSES } from './seed.js'
import { useLocalStorage } from './useLocalStorage.js'

const today = () => new Date().toLocaleDateString('en-CA') // ÉÉÉÉ-HH-NN, helyi idő

const App = () => {
  const [apps, setApps] = useLocalStorage('job-apps', SEED)

  const add = (company, role) => setApps([{ id: Date.now(), company, role, applied: today(), status: 'applied', interview: '', cv: 'v1' }, ...apps])
  const update = (id, changes) => setApps(apps.map((app) => (app.id === id ? { ...app, ...changes } : app)))
  const remove = (id) => setApps(apps.filter((app) => app.id !== id))

  return (
    <main className="jobs">
      <h1 className="jobs__title">Jelentkezéskövető</h1>
      <AddForm onAdd={add} />
      <ul className="jobs__list">
        {apps.map((app) => (
          <li key={app.id} className="jobs__item">
            <span>
              <strong>{app.company}</strong> · {app.role} · {app.applied}
            </span>
            <select className="jobs__input" value={app.status} onChange={(event) => update(app.id, { status: event.target.value })} aria-label={`Státusz: ${app.company}`}>
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
            <button type="button" className="jobs__icon" aria-label={`Törlés: ${app.company}`} onClick={() => remove(app.id)}>
              ×
            </button>
          </li>
        ))}
      </ul>
    </main>
  )
}

export default App
```

Az `update` a fontos: végigmegy a listán, és az egy, egyező `id`-jú kártyából a régi objektumból és a `changes`-ből (`{ ...app, ...changes }`) csinál egy **új objektumot**; a többi kártya marad. Az állapotot sosem írjuk át helyben. A `Date.now()` egy szám, ami ezredmásodpercenként nő: egy személyes eszköz `id`-jának éppen elég. A listában a `map` minden jelentkezésből egy `<li>`-t készít, a `key` pedig megmondja a Reactnek, melyik melyik.

:::check Ellenőrzés
Öt jelentkezés látszik. Adj hozzá egyet: legfelül jelenik meg, és frissítés után is megvan (`localStorage`). Állíts át egy státuszt a legördülőben, és törölj egyet a kereszttel. Üres mezőkkel nem jön létre semmi. A kezdő szint kész: commitold.
:::

:::mistake Gyakori hiba
Az `app.status = 'offer'` leírása, majd a `setApps(apps)` hívása. A tömb ugyanaz az objektum, mint addig, így a React nem lát változást, és nem rajzol újra. Mindig új tömböt (`map`, `filter`, `[x, ...apps]`) és új objektumokat építs.
:::

## Közép szint {level=2}

### Oszlopok

Egy tábla ugyanaz a tömb **négy kupacba rakva**: nincs új állapot, csak `filter` hívások. Készítsd el a `src/components/Card.jsx`-et egy jelentkezésnek (egyelőre húzás nélkül), és a `src/components/Column.jsx`-et, ami címet, számlálót és a kártyáit mutatja:

```jsx file=src/components/Column.jsx
import Card from './Card.jsx'

const Column = ({ status, apps, onUpdate, onRemove }) => (
  <section className="jobs__column" aria-label={status}>
    <h2 className="jobs__column-title">
      {status} <span className="jobs__count">{apps.length}</span>
    </h2>
    <ul className="jobs__jobs">
      {apps.map((app) => (
        <Card key={app.id} app={app} onUpdate={onUpdate} onRemove={onRemove} />
      ))}
    </ul>
    {apps.length === 0 && <p className="jobs__empty">Nincs itt jelentkezés.</p>}
  </section>
)

export default Column
```

```jsx file=src/components/Card.jsx
import { STATUSES } from '../seed.js'

const Card = ({ app, onUpdate, onRemove }) => (
  <li className="jobs__job">
    <div className="jobs__job-top">
      <span />
      <div>
        <strong>{app.company}</strong>
        <div className="jobs__role">{app.role}</div>
      </div>
      <button type="button" className="jobs__icon" aria-label={`Törlés: ${app.company}`} onClick={() => onRemove(app.id)}>
        ×
      </button>
    </div>
    <div className="jobs__meta">Jelentkezés: {app.applied}</div>
    <label className="jobs__field">
      Státusz
      <select className="jobs__input" value={app.status} onChange={(event) => onUpdate(app.id, { status: event.target.value })}>
        {STATUSES.map((status) => (
          <option key={status} value={status}>
            {status}
          </option>
        ))}
      </select>
    </label>
  </li>
)

export default Card
```

Az `App`-ban a listát cseréld négy oszlopra, státuszonként egyre:

```jsx file=src/App.jsx
import Column from './components/Column.jsx'

// …a JSX-ben, az <ul> helyett:
<div className="jobs__board">
  {STATUSES.map((status) => (
    <Column key={status} status={status} apps={apps.filter((app) => app.status === status)} onUpdate={update} onRemove={remove} />
  ))}
</div>
```

A kártyák státusz-legördülője szándékosan marad: ez a módja, hogy egy kártyát **billentyűzettel** mozgass, és annak is, aki nem tud egeret használni. A húzás csak plusz, sosem az egyetlen út.

### Húzás dnd-kittel

A böngészőben a húzást nehéz jól megcsinálni (egér, ujj, görgetés, célterületek), ezért egy könyvtárat használunk, a **dnd-kitet**. Csak három darab kell belőle:

- `DndContext`: körbeveszi mindent, ami részt vesz, és szól, amikor egy húzás véget ér.
- `useDraggable`: egy elemet húzhatóvá tesz (a kártyánkat).
- `useDroppable`: egy elemet olyan hellyé tesz, ahová le lehet ejteni (az oszlopunkat).

Mindegyik kap egy `id`-t. A kártya id-ja a jelentkezés id-ja, az oszlopé a státusza. Először a kártya: a `useDraggable` visszaadja a `listeners`-t (a pointer eseményeket, amiket a **fogantyúra** teszünk), a `setNodeRef`-et (megmondja a könyvtárnak, melyik elem a kártya) és a `transform`-ot (mennyire húzták el eddig a kártyát, amit CSS `translate`-ként alkalmazunk):

```jsx file=src/components/Card.jsx
import { useDraggable } from '@dnd-kit/core'
import { STATUSES } from '../seed.js'

const Card = ({ app, onUpdate, onRemove }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: app.id })
  const style = transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` } : undefined

  return (
    <li ref={setNodeRef} style={style} className={isDragging ? 'jobs__job is-dragging' : 'jobs__job'}>
      <div className="jobs__job-top">
        <button type="button" className="jobs__handle" aria-label="Húzd egy másik oszlopba" {...listeners} {...attributes}>
          ⠿
        </button>
        <div>
          <strong>{app.company}</strong>
          <div className="jobs__role">{app.role}</div>
        </div>
        <button type="button" className="jobs__icon" aria-label={`Törlés: ${app.company}`} onClick={() => onRemove(app.id)}>
          ×
        </button>
      </div>
      <div className="jobs__meta">Jelentkezés: {app.applied}</div>
      <label className="jobs__field">
        Státusz
        <select className="jobs__input" value={app.status} onChange={(event) => onUpdate(app.id, { status: event.target.value })}>
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </label>
    </li>
  )
}

export default Card
```

Csak a kis fogantyú-gomb indít húzást, így a legördülő és a törlés gomb a megszokott módon működik. (A `.jobs__handle` CSS-ében a `touch-action: none` teszi lehetővé, hogy egy ujj húzzon a görgetés helyett.) Most az oszlopból célterület lesz:

```jsx file=src/components/Column.jsx
import { useDroppable } from '@dnd-kit/core'
import Card from './Card.jsx'

const Column = ({ status, apps, onUpdate, onRemove }) => {
  const { setNodeRef, isOver } = useDroppable({ id: status })

  return (
    <section ref={setNodeRef} className={isOver ? 'jobs__column is-over' : 'jobs__column'} aria-label={status}>
      <h2 className="jobs__column-title">
        {status} <span className="jobs__count">{apps.length}</span>
      </h2>
      <ul className="jobs__jobs">
        {apps.map((app) => (
          <Card key={app.id} app={app} onUpdate={onUpdate} onRemove={onRemove} />
        ))}
      </ul>
      {apps.length === 0 && <p className="jobs__empty">Nincs itt jelentkezés.</p>}
    </section>
  )
}

export default Column
```

Az utolsó darab a tábla: egy `Board` komponens, ami a `DndContext`-be csomagolja az oszlopokat, és eldönti, mit **jelent** egy elengedés. Add át neki a jelentkezéseket és az `onUpdate`-et, és vidd át az oszlopciklust az `App`-ból a `src/components/Board.jsx`-be:

```jsx file=src/components/Board.jsx
import { DndContext, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { STATUSES } from '../seed.js'
import Column from './Column.jsx'

const Board = ({ apps, onUpdate, onRemove }) => {
  // Először egy kis távolság, hogy egy sima kattintás a fogantyún ne számítson húzásnak.
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }))

  // Az `active.id` az elengedett kártya, az `over.id` az oszlop, amire ejtették (vagy semmi).
  const onDragEnd = ({ active, over }) => {
    if (over) onUpdate(active.id, { status: over.id })
  }

  return (
    <DndContext sensors={sensors} onDragEnd={onDragEnd}>
      <div className="jobs__board">
        {STATUSES.map((status) => (
          <Column key={status} status={status} apps={apps.filter((app) => app.status === status)} onUpdate={onUpdate} onRemove={onRemove} />
        ))}
      </div>
    </DndContext>
  )
}

export default Board
```

Nézd, milyen kicsi az „elengedés” logikája: ugyanaz az `update` függvény a kezdő szintről, az oszlop id-jával mint új státusszal. A könyvtár a pixeleket mozgatja; **az állapotod dönti el, hol lakik a kártya**. Az `App`-ban importáld (`import Board from './components/Board.jsx'`, a `Column` importja törölhető), és a négy oszlop helyett használd a `<Board apps={apps} onUpdate={update} onRemove={remove} />`-t.

:::check Ellenőrzés
Fogd meg egy kártya pontozott fogantyúját, és húzd egy másik oszlop fölé: az oszlop kivilágosodik; engedd el, és a kártya az új oszlopban van, a számlálók változnak, és frissítés után is így marad. Ha oszlopon kívül engeded el, visszaugrik. A legördülő is mozgat kártyát. A törlés gombra vagy a legördülőre kattintás nem indít húzást.
:::

:::mistake Gyakori hiba
A `{...listeners}` az egész kártyára tétele. Ekkor minden kattintás a legördülőn vagy a törlés gombon egy húzás kezdete, és a kezelőszervek elromlottnak tűnnek. Add a húzást egy fogantyúnak, és tarts egy billentyűzetbarát alternatívát (a legördülőt).
:::

### Keresés és szűrő

A tábla azt mutatja, ami **látszik**: a keresőszövegre illeszkedő jelentkezéseket. A szöveget tartsd állapotban, a szűrt listát pedig minden rajzoláskor számold ki, sosem mentsd:

```jsx file=src/App.jsx
import { useState } from 'react'

// …az App-ban:
const [query, setQuery] = useState('')
const [hideRejected, setHideRejected] = useState(false)

const text = query.trim().toLowerCase()
const visible = apps.filter((app) => `${app.company} ${app.role}`.toLowerCase().includes(text))

// …a JSX-ben, a tábla fölött:
<div className="jobs__form">
  <input className="jobs__input" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Keresés cégre vagy pozícióra" aria-label="Keresés cégre vagy pozícióra" />
  <label className="jobs__check">
    <input type="checkbox" checked={hideRejected} onChange={(event) => setHideRejected(event.target.checked)} /> Elutasítottak elrejtése
  </label>
</div>
<Board apps={visible} hideRejected={hideRejected} onUpdate={update} onRemove={remove} />
```

Az `includes('')` minden szövegre igaz, így az üres keresés mindent mutat. A `Board`-ban vedd át az új propot, és hagyd ki az elutasított oszlopot: `const columns = hideRejected ? STATUSES.filter((status) => status !== 'rejected') : STATUSES`, majd a `columns`-on menj végig. Egy elrejtett oszlop célterületnek sem jó, ami helyes viselkedés.

:::check Ellenőrzés
Írd be: „lab”: csak az Orchard Labs marad, a számlálók követik. Töröld: mind az öt visszajön. Az „Elutasítottak elrejtése” eltünteti a negyedik oszlopot, és visszahozza. A közép szint kész: commitold.
:::

## Haladó szint {level=3}

### Interjúdátumok és emlékeztetők

Adj a kártyához egy interjúdátum-mezőt és egy kis emlékeztetőt, amikor az interjú közel van. A dátumsegédeket tedd a `src/dates.js`-be:

```js file=src/dates.js
// A mai nap ÉÉÉÉ-HH-NN alakban, helyi időben, és a mai naptól egy dátumig hátralévő napok száma.
export const today = () => new Date().toLocaleDateString('en-CA')

export const daysUntil = (iso) => Math.round((new Date(iso) - new Date(today())) / 86400000)
```

Mindkét dátumot ugyanarra az éjfélre olvassuk be, így a különbség egész számú nap (a 86 400 000 egy nap ezredmásodperce; a `Math.round` a nyári időszámítás óráit védi ki). Az `App`-ban a helyi másolat helyett használd a `today`-t (`import { today } from './dates.js'`). A kártyában:

```jsx file=src/components/Card.jsx
import { daysUntil } from '../dates.js'

// …a Card-ban:
const left = app.interview ? daysUntil(app.interview) : null

// …a JSX-ben, a „Jelentkezés” sor alatt:
{left !== null && left >= 0 && <div className="jobs__reminder">Interjú: {left === 0 ? 'ma' : left === 1 ? 'holnap' : `${left} nap múlva`}</div>}
<label className="jobs__field">
  Interjú
  <input className="jobs__input" type="date" value={app.interview} onChange={(event) => onUpdate(app.id, { interview: event.target.value })} />
</label>
```

Egy múltbeli interjúnál nincs emlékeztető (`left >= 0`). Ugyanez az adat táplál egy közelgő interjúk listát is. Ez ismét egy **származtatott** lista: szűrés, rendezés, mutatás. Készítsd el a `src/components/Upcoming.jsx`-et:

```jsx file=src/components/Upcoming.jsx
import { daysUntil } from '../dates.js'

const Upcoming = ({ apps }) => {
  const coming = apps
    .filter((app) => app.interview && daysUntil(app.interview) >= 0)
    .sort((a, b) => a.interview.localeCompare(b.interview))

  return (
    <section className="jobs__card">
      <h2 className="jobs__heading">Közelgő interjúk</h2>
      {coming.length === 0 ? (
        <p className="jobs__meta">Nincs közelgő interjú.</p>
      ) : (
        <ul className="jobs__list">
          {coming.map((app) => (
            <li key={app.id} className="jobs__item">
              <span>
                {app.company} · {app.interview}
              </span>
              <strong>{daysUntil(app.interview)} nap</strong>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default Upcoming
```

A dátumok `localeCompare`-ral rendeződnek, mert az `ÉÉÉÉ-HH-NN` szöveg dátumsorrendben rendeződik. Az `App`-ban importáld (`import Upcoming from './components/Upcoming.jsx'`), és mutasd a tábla alatt: `<Upcoming apps={apps} />` (az összes jelentkezést, nem csak a láthatókat).

### Önéletrajz-verziók és statisztika

Minden kártyának van `cv` mezője. Adj a kártyához egy selectet (`v1`, `v2`, `v3`, ugyanúgy, mint a státusz selectet, `onUpdate(app.id, { cv: event.target.value })`-val). Aztán az érdekes kérdés: **melyik verzió kap több választ?** Egy jelentkezés akkor számít megválaszoltnak, ha a státusza bármi más, mint `applied`. A számolást tedd a `src/stats.js`-be, egy sima függvénybe, React nélkül:

```js file=src/stats.js
// Hány jelentkezés kapott választ (bármi, ami nem „applied”), összesen és önéletrajz-verziónként.
export const stats = (apps) => {
  const answered = (list) => list.filter((app) => app.status !== 'applied').length
  const rate = (list) => (list.length ? Math.round((answered(list) / list.length) * 100) : 0)
  const versions = [...new Set(apps.map((app) => app.cv))].sort()
  return {
    total: apps.length,
    rate: rate(apps),
    offers: apps.filter((app) => app.status === 'offer').length,
    byCv: versions.map((cv) => {
      const list = apps.filter((app) => app.cv === cv)
      return { cv, total: list.length, rate: rate(list) }
    }),
  }
}
```

A `new Set(...)` kidobja az ismétlődéseket, a `[...]` spread pedig visszaalakítja tömbbé. A `list.length ? ... : 0` védi ki a nullával osztást. Egy komponens, ami megmutatja, a `src/components/Stats.jsx`:

```jsx file=src/components/Stats.jsx
import { stats } from '../stats.js'

const Stats = ({ apps }) => {
  const s = stats(apps)

  return (
    <section className="jobs__card">
      <h2 className="jobs__heading">Statisztika</h2>
      <div className="jobs__numbers">
        <div>
          <strong>{s.total}</strong>
          <span>Jelentkezés</span>
        </div>
        <div>
          <strong>{s.rate}%</strong>
          <span>Válaszarány</span>
        </div>
        <div>
          <strong>{s.offers}</strong>
          <span>Ajánlat</span>
        </div>
      </div>
      <h3 className="jobs__subheading">Válaszarány önéletrajz szerint</h3>
      <ul className="jobs__list">
        {s.byCv.map((row) => (
          <li key={row.cv} className="jobs__item">
            <span>
              {row.cv} ({row.total})
            </span>
            <strong>{row.rate}%</strong>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default Stats
```

Az `App`-ban importáld (`import Stats from './components/Stats.jsx'`), és tedd az `<Upcoming />` mellé: a feladat CSS-ében van egy `jobs__side` burkoló, ami egymás mellé teszi őket. A statisztika a kártyák húzásával együtt változik, külön kód nélkül: ugyanabból a tömbből számolódik.

```jsx file=src/App.jsx
<div className="jobs__side">
  <Upcoming apps={apps} />
  <Stats apps={apps} />
</div>
```

:::check Ellenőrzés
Állíts be egy holnapi interjúdátumot: a kártyán sárga „holnap” emlékeztető jelenik meg, a közelgő lista pedig kap egy sort. A seeddel a válaszarány 60% (öt közül három válaszolt). Húzd a „Paper Kite Studio” kártyát az Interjúba, és 80% lesz. Válts önéletrajzot egy kártyán, és a verziónkénti sorok követik. A lecke kész: commitold.
:::

:::try Próbáld ki
Adj minden kártyához egy jegyzetmezőt (egy `textarea`), vagy egy „követtem” pipát, ami hét nap csend után megbök (`daysUntil` negatív számmal). Egy igazi követő szerverre is mentene, és be is léptetne, hogy másik eszközről is használhasd: ahhoz háttérszerver és fiókok kellenek, ezért itt kihagyjuk.
:::

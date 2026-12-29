# Mit építünk?

Egy felhasználókezelő táblázat, amilyet az admin felületeken látsz: több ezer ember, fejléc, amire kattintva **rendezel**, keresőmező és szűrők, **lapozás**, kijelölhető sorok, a táblázatban átállítható állapot, **CSV-export**, és egy „Mind” nézet, ami több ezer sornál is gyors marad. A rendezést, szűrést és lapozást **kézzel** írjuk meg, kis tiszta függvényekként, hogy lásd, mit végez el helyetted később egy táblázatkönyvtár. A nagy ötlet: az állapotban csak a *választások* vannak (melyik oszlop szerint rendezünk, mit keresünk, hanyadik oldal), a látható sorokat pedig ezekből **számoljuk ki**.

:::levels
- Felhasználók táblázatban, fejléccel és állapotjelvénnyel. | kb. 1 óra
- Rendezés, keresés, két szűrő, lapozás. | kb. 2 óra
- Állapot szerkesztése a táblázatban, sorok kijelölése, CSV-export, virtuális lista több ezer sorhoz. | kb. 2,5 óra
:::

**Jó, ha ismered** (ajánlott, de nem feltétel): állapot, listák kulccsal és vezérelt beviteli mezők.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 43-data-table/start https://github.com/mazsola739/rika-mentoring.git data-table
cd data-table
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `data-table` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldalon a „Users” cím és egy megjegyzés látszik. A `src/App.css` kész (osztálynevek: `dt`, `dt__table`, `dt__sort`, …). A `src/users.js` 3000 kitalált felhasználót készít, minden betöltésnél ugyanazokat: mindegyiknek van `id`-ja, `name`, `email`, `role` (`admin`, `editor`, `viewer`), `status` (`active`, `invited`, `suspended`) és `joined` dátuma. A minták angolul vannak, nyugodtan lefordíthatod.
:::

### Táblázat egy tömbből

A kódban a függvényeket [[arrow function|nyílfüggvényként]] írjuk: a `const Name = () => { … }` ugyanazt csinálja, mint a `function Name() { … }`, és ha a törzs egyetlen kifejezés, azt `return` nélkül adja vissza. Egy komponens [[props]]-ként kapja a bemeneteit, itt ez a `rows`.

A táblázat álruhás lista: egy [[array]] minden eleméhez egy `<tr>`. Készítsd el a `src/components/Table.jsx` fájlt:

```jsx file=src/components/Table.jsx
const COLUMNS = ['name', 'email', 'role', 'status', 'joined']
const LABELS = { name: 'Név', email: 'E-mail', role: 'Szerep', status: 'Állapot', joined: 'Csatlakozott' }
const WORDS = { admin: 'Admin', editor: 'Szerkesztő', viewer: 'Olvasó', active: 'Aktív', invited: 'Meghívott', suspended: 'Felfüggesztett' }

const Table = ({ rows }) => (
  <div className="dt__scroll">
    <table className="dt__table">
      <thead>
        <tr>
          {COLUMNS.map((key) => (
            <th key={key}>{LABELS[key]}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((user) => (
          <tr key={user.id} className="dt__row">
            <td>{user.name}</td>
            <td>{user.email}</td>
            <td>{WORDS[user.role]}</td>
            <td>
              <span className={`dt__badge dt__badge--${user.status}`}>{WORDS[user.status]}</span>
            </td>
            <td>{user.joined}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)

export default Table
```

A fejléccellák is a `COLUMNS` listából jönnek, így új oszlopot egy helyen veszel fel. A `key={user.id}` a tartós azonosító, nem a sorszám: a sorokat később rendezzük és szűrjük, és a Reactnek tudnia kell, melyik sor melyik. A `WORDS` a tárolt értékeket (`'admin'`) emberi szavakká alakítja.

Használd a `src/App.jsx`-ben. Egyelőre csak 8 sor:

```jsx file=src/App.jsx
import './App.css'
import Table from './components/Table.jsx'
import { USERS } from './users.js'

const App = () => {
  return (
    <main className="dt">
      <h1 className="dt__title">Felhasználók</h1>
      <Table rows={USERS.slice(0, 8)} />
    </main>
  )
}

export default App
```

:::check Ellenőrzés
Egy táblázat öt oszloppal és nyolc felhasználóval, mindegyiknél színes állapotjelvény. A fejléc a helyén marad. A kezdő szint kész: commitolj.
:::

:::mistake Gyakori hiba
A tömbindex használata `key`-ként (`rows.map((user, i) => <tr key={i}>`). Addig működik, amíg a sorrend nem változik: utána a React a régi sor állapotát a rossz embernél hagyja. Használd az azonosítót.
:::

## Közép szint {level=2}

### Rendezés

A rendezés egy **tiszta függvény**: megkapja a felhasználókat és a választást, új, rendezett listát ad vissza, és mást nem változtat. Készítsd el a `src/tableLogic.js` fájlt:

```js file=src/tableLogic.js
// Tiszta függvények: ugyanabból a bemenetből mindig ugyanaz jön ki, ezért könnyű olvasni és tesztelni őket.

// A `numeric: true` a "User 2"-t a "User 10" elé teszi. Az eredeti tömböt lemásoljuk, sosem módosítjuk.
export const sortUsers = (users, { key, dir }) => {
  const sign = dir === 'desc' ? -1 : 1
  return [...users].sort((a, b) => String(a[key]).localeCompare(String(b[key]), 'en', { numeric: true }) * sign)
}
```

A `sort` azt a tömböt módosítja, amelyen meghívják, ez pedig megszegné a React szabályát, hogy az [[state]]-et sosem módosítjuk helyben, ezért egy **másolatot** rendezünk (a `[...users]` a [[spread]] szintaxis). Az összehasonlítás negatív számot, nullát vagy pozitív számot ad; a `sign`-nal szorozva csökkenő sorrendben megfordul.

A *választás* az állapot: melyik oszlop és melyik irány. A `useState` őriz egy ilyen értéket, és ha változik, a React újrarajzolja a komponenst. Az `App`-ban:

```jsx file=src/App.jsx
import { useState } from 'react'
import { sortUsers } from './tableLogic.js'

// …az App-ban:
const [sort, setSort] = useState({ key: 'name', dir: 'asc' })

// Ugyanaz az oszlop újra: irányváltás. Új oszlop: növekvő sorrenddel indul.
const sortBy = (key) => setSort(sort.key === key && sort.dir === 'asc' ? { key, dir: 'desc' } : { key, dir: 'asc' })

const rows = sortUsers(USERS, sort).slice(0, 8)

// …és a JSX-ben: <Table rows={rows} sort={sort} onSort={sortBy} />
```

A `Table`-ben minden fejléc igazi gomb lesz (kattintható és billentyűvel is használható), az `aria-sort` pedig a képernyőolvasónak mondja meg a sorrendet:

```jsx file=src/components/Table.jsx
const Table = ({ rows, sort, onSort }) => (
  // …a fejlécben:
  <th key={key} aria-sort={sort.key === key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}>
    <button type="button" className="dt__sort" onClick={() => onSort(key)}>
      {LABELS[key]}
      {sort.key === key && (sort.dir === 'asc' ? ' ▲' : ' ▼')}
    </button>
  </th>
)
```

:::check Ellenőrzés
A sorok név szerint rendezve indulnak. Kattints a „Csatlakozott”-ra: a legkorábbi dátumok jönnek először, ▲-val. Kattints rá még egyszer: a legkésőbbiek elöl, ▼-val. A „Szerep” a szerep szövege szerint rendez. Tabbal lépj egy fejlécre és nyomj ++Enter++-t: egér nélkül is megy.
:::

### Keresés és szűrők

Még egy tiszta függvény, az első mellé. Egy felhasználó csak akkor marad, ha **minden** feltétel igaz; az üres feltétel azt jelenti: „nincs korlát”:

```js file=src/tableLogic.js
export const filterUsers = (users, { query, role, status }) => {
  const q = query.trim().toLowerCase()
  return users.filter(
    (user) =>
      (!q || user.name.toLowerCase().includes(q) || user.email.includes(q)) &&
      (!role || user.role === role) &&
      (!status || user.status === status),
  )
}
```

Az e-mailek eleve kisbetűsek, ezért csak a névnél kell a `toLowerCase()`. Az `App`-ban a három választás egy [[object]]-ben él együtt, a táblázat pedig a szűrés, majd a rendezés eredményét mutatja. A `useMemo` (egy [[hook]], ami megjegyzi a kiszámolt értéket, amíg a bemenetei nem változnak) megőrzi az eredményt, így egy lapozás vagy egy sor kipipálása nem rendezi újra a 3000 sort. A régi `const rows = …` sort töröld (a `filtered` veszi át a helyét, a táblázatnak egyelőre `rows={filtered.slice(0, 8)}`-at adsz):

```jsx file=src/App.jsx
import { useMemo, useState } from 'react'
import { filterUsers, sortUsers } from './tableLogic.js'
import Toolbar from './components/Toolbar.jsx'

// …az App-ban:
const [filters, setFilters] = useState({ query: '', role: '', status: '' })

// Csak a választások az állapot. A látható sorokat minden rajzoláskor ezekből számoljuk.
const filtered = useMemo(() => sortUsers(filterUsers(USERS, filters), sort), [filters, sort])

const changeFilter = (name, value) => setFilters({ ...filters, [name]: value })

// …és a JSX-ben: <Toolbar filters={filters} onFilter={changeFilter} /> a táblázat fölött
```

A `filtered`-et soha ne tedd állapotba: az egy második másolat lenne, amit kézzel kell szinkronban tartani. Most a `src/components/Toolbar.jsx`: egy keresőmező és két választólista, mind *vezérelt* (a state-ben lévő értéket mutatja, és minden változást jelez) (a szerepek és állapotok a `users.js`-ből jönnek):

```jsx file=src/components/Toolbar.jsx
import { ROLES, STATUSES } from '../users.js'

const WORDS = { admin: 'Admin', editor: 'Szerkesztő', viewer: 'Olvasó', active: 'Aktív', invited: 'Meghívott', suspended: 'Felfüggesztett' }

const Toolbar = ({ filters, onFilter }) => (
  <div className="dt__bar">
    <input className="dt__input" type="search" value={filters.query} onChange={(event) => onFilter('query', event.target.value)} placeholder="Keresés névre vagy e-mailre" aria-label="Keresés névre vagy e-mailre" />
    <select className="dt__select" value={filters.role} onChange={(event) => onFilter('role', event.target.value)} aria-label="Szerep">
      <option value="">Minden szerep</option>
      {ROLES.map((role) => (
        <option key={role} value={role}>
          {WORDS[role]}
        </option>
      ))}
    </select>
    <select className="dt__select" value={filters.status} onChange={(event) => onFilter('status', event.target.value)} aria-label="Állapot">
      <option value="">Minden állapot</option>
      {STATUSES.map((status) => (
        <option key={status} value={status}>
          {WORDS[status]}
        </option>
      ))}
    </select>
  </div>
)

export default Toolbar
```

Ugyanez a `WORDS` most két fájlban van. Vidd át a `users.js`-be `export`-tal, és importáld mindkét helyen: egyetlen igazság forrása.

Végül az üres állapot. Ha egy felhasználó sem felel meg, a sor nélküli táblázat elromlottnak látszik, ezért mondd ki:

```jsx file=src/App.jsx
{filtered.length === 0 ? <p className="dt__empty">Nincs a szűrésnek megfelelő felhasználó.</p> : <Table rows={filtered.slice(0, 8)} sort={sort} onSort={sortBy} />}
```

:::check Ellenőrzés
Írd a keresőbe: „ar”: a lista azokra a nevekre és e-mailekre szűkül, amelyek tartalmazzák. Válaszd a „Szerkesztő” és „Aktív” értéket: csak ők maradnak. Keress rá: „zzz”: megjelenik az üzenet. Töröld ki mindent: visszajön a teljes lista, még mindig rendezve.
:::

:::mistake Gyakori hiba
A szűrt lista átmásolása állapotba `useEffect`-tel („ha változik a szűrő, `setRows(...)`”). Ez egy extra, rossz képkockát rajzol, és kicsúszhat a szinkronból. Amit ki lehet számolni az állapotból, azt számold ki.
:::

### Lapozás

3000 sort egyszerre mutatni sok, ezért a rendezett listát oldalakra vágjuk. A matek két kis segéd: hány oldal van, és melyik szelet tartozik egy oldalhoz. Add hozzá a `src/tableLogic.js`-hez:

```js file=src/tableLogic.js
export const pageCount = (total, size) => Math.max(1, Math.ceil(total / size))
```

A `Math.ceil` felfelé kerekít (25 sor 10-es oldalakon 3 oldal), a `Math.max(1, …)` pedig akkor is meghagy egy oldalt, ha semmi sem talál. Az oldalszám és az oldalméret az állapot, a szeletet az `App` számolja (az új `changeFilter` a régi helyére kerül):

```jsx file=src/App.jsx
import { pageCount } from './tableLogic.js'
import Pager from './components/Pager.jsx'

// …az App-ban:
const [page, setPage] = useState(1)
const [size, setSize] = useState(10)

const pages = pageCount(filtered.length, size)
const current = Math.min(page, pages) // egy szűrő után kevesebb oldal maradhat, mint eddig
const rows = filtered.slice((current - 1) * size, current * size)

// Új szűrő újra az 1. oldalról indul.
const changeFilter = (name, value) => {
  setFilters({ ...filters, [name]: value })
  setPage(1)
}

// …és a JSX-ben: <Table rows={rows} … /> és alatta a lapozó
```

A `Math.min(page, pages)` biztonsági háló: ha a 9. oldalon voltál, és a szűrő 3 oldalt hagy, a 3. oldalon landolsz, nem egy üres képernyőn. Most a `src/components/Pager.jsx`:

```jsx file=src/components/Pager.jsx
const SIZES = [10, 25, 50]

const Pager = ({ page, pages, size, onPage, onSize }) => (
  <div className="dt__pager">
    <label>
      Sor oldalanként{' '}
      <select className="dt__select" value={size} onChange={(event) => onSize(Number(event.target.value))}>
        {SIZES.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
    <button type="button" className="dt__button dt__button--ghost" disabled={page <= 1} onClick={() => onPage(page - 1)}>
      Előző
    </button>
    <span>
      Oldal {page} / {pages}
    </span>
    <button type="button" className="dt__button dt__button--ghost" disabled={page >= pages} onClick={() => onPage(page + 1)}>
      Következő
    </button>
  </div>
)

export default Pager
```

Rajzold ki egy láblécben a táblázat alatt, a találatok számával együtt:

```jsx file=src/App.jsx
<div className="dt__foot">
  <span>{filtered.length} találat</span>
  <Pager page={current} pages={pages} size={size} onPage={setPage} onSize={setSize} />
</div>
```

Egy `<select>` értéke mindig szöveg, ezért a `Number(...)` számmá alakítja, mielőtt az állapotba kerül.

:::check Ellenőrzés
Tíz sor, „Oldal 1 / 300”. A „Következő” továbblép, az „Előző” az 1. oldalon le van tiltva. Válts 50 sorra. Menj a 3. oldalra, majd írj a keresőbe: újra az 1. oldalon vagy, és az oldalszám összezsugorodik. A közép szint kész: commitolj.
:::

## Haladó szint {level=3}

### Állapot szerkesztése a táblázatban

Az állapot cellája választólista lesz. A felhasználók már nem állandók, ezért az `App`-ban állapotba kerülnek (`const [users, setUsers] = useState(USERS)`), a `filtered` pedig a `users`-ből számolódik:

```jsx file=src/App.jsx
const [users, setUsers] = useState(USERS)

const filtered = useMemo(() => sortUsers(filterUsers(users, filters), sort), [users, filters, sort])

// Egy felhasználó változik, a többi ugyanaz az objektum marad: a map új listát ad.
const setStatus = (id, status) => setUsers(users.map((user) => (user.id === id ? { ...user, status } : user)))
```

A `Table`-ben a jelvényt cseréld egy választólistára, ami a jelvény színeit viseli (a `Table` propjai közé vedd fel az `onStatus`-t, az `App`-ban pedig add át: `onStatus={setStatus}`; importáld a `STATUSES`-t és a `WORDS`-t, mint az eszköztárban):

```jsx file=src/components/Table.jsx
<td>
  <select className={`dt__select dt__badge--${user.status}`} value={user.status} onChange={(event) => onStatus(user.id, event.target.value)} aria-label={`Állapot: ${user.name}`}>
    {STATUSES.map((status) => (
      <option key={status} value={status}>
        {WORDS[status]}
      </option>
    ))}
  </select>
</td>
```

Az `aria-label` tartalmazza a nevet: a képernyőolvasót használó hallja, *kinek* az állapotát módosítja.

:::check Ellenőrzés
Állíts át egy állapotot a táblázatban: a szín változik. Szűrj a „Felfüggesztett”-re, és állíts vissza egy felhasználót „Aktív”-ra: a felhasználó azonnal eltűnik a listából, mert a szűrés újra számolódik.
:::

### Sorok kijelölése

A kijelölés azonosítók halmaza. Erre tökéletes a `Set`: nincs benne ismétlődés, és a `has` gyors. A Reactnek minden változásnál **új** kell:

```jsx file=src/App.jsx
const [selected, setSelected] = useState(() => new Set())

const toggle = (id) => {
  const next = new Set(selected)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  setSelected(next)
}

// A fejléc jelölőnégyzete minden szűrésnek megfelelő sort kijelöl (vagy töröl), nem csak a látható oldalt.
const allSelected = filtered.length > 0 && filtered.every((user) => selected.has(user.id))
const toggleAll = () => setSelected(allSelected ? new Set() : new Set(filtered.map((user) => user.id)))

const suspendSelected = () => setUsers(users.map((user) => (selected.has(user.id) ? { ...user, status: 'suspended' } : user)))
```

Az `App`-ban a táblázat mostantól ezt is megkapja: `selected={selected} allSelected={allSelected} onToggle={toggle} onToggleAll={toggleAll}` (és vedd fel ezeket a `Table` propjai közé), az eszköztár pedig ezt: `selectedCount={selected.size} onSuspend={suspendSelected}`. A `useState(() => new Set())` függvényt ad át, így az üres `Set` csak egyszer készül el. A `Table`-ben egy jelölőnégyzet-oszlop kerül az elejére: a fejlécben az „összes kijelölése” négyzet, minden sorban pedig egy cella `checked={selected.has(user.id)}` és `onChange={() => onToggle(user.id)}` értékkel. A sor `is-selected` osztályt kap, ha ki van jelölve:

```jsx file=src/components/Table.jsx
<th>
  <input type="checkbox" checked={allSelected} onChange={onToggleAll} aria-label="Összes találat kijelölése" />
</th>

// …és minden sorban, a név előtt:
<tr key={user.id} className={selected.has(user.id) ? 'dt__row is-selected' : 'dt__row'}>
  <td>
    <input type="checkbox" checked={selected.has(user.id)} onChange={() => onToggle(user.id)} aria-label={`Kijelölés: ${user.name}`} />
  </td>
```

Az eszköztár kap egy „Kijelöltek felfüggesztése” gombot, ami le van tiltva, amíg semmi sincs kijelölve (`disabled={selectedCount === 0}`), a lábléc pedig a találatok száma mellett kiírja: `{selected.size} kijelölve`. A `Toolbar` propjai közé vedd fel a `selectedCount`-ot és az `onSuspend`-et, a gomb pedig az utolsó `</select>` után jön:

```jsx file=src/components/Toolbar.jsx
<button type="button" className="dt__button dt__button--ghost" disabled={selectedCount === 0} onClick={onSuspend}>
  Kijelöltek felfüggesztése
</button>
```

:::check Ellenőrzés
Pipálj ki két sort: zöldek lesznek, és a lábléc azt írja: „2 kijelölve”. Lapozz tovább, majd vissza: a pipák megvannak, mert a kijelölés azonosítókat tárol, nem sorokat. Pipáld a fejléc négyzetét: minden találat kijelölődik. Nyomd meg a „Kijelöltek felfüggesztése” gombot: az összes állapota megváltozik.
:::

### Exportálás CSV-be

A CSV az a sima szöveg, amit minden táblázatkezelő megnyit: soronként egy sor, a cellák vesszővel elválasztva. Készítsd el a `src/csv.js` fájlt:

```js file=src/csv.js
const COLUMNS = ['id', 'name', 'email', 'role', 'status', 'joined']

// A cellát mindig idézőjelbe tesszük, a benne lévő idézőjelet pedig duplázzuk: ez a CSV szabálya.
const cell = (value) => `"${String(value).replaceAll('"', '""')}"`

export const toCsv = (users) => [COLUMNS.join(','), ...users.map((user) => COLUMNS.map((column) => cell(user[column])).join(','))].join('\n')

// A memóriában lévő szövegből fájlt csinál, és egy rejtett hivatkozásra kattintva elmenti.
export const download = (filename, text) => {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
```

Az első sor az oszlopnevek, minden felhasználó egy sor. A `Blob` a memóriában tartott fájl, a `createObjectURL` pedig egy ideiglenes címet ad neki, amiről a hivatkozás letölthet. A címet közvetlenül utána szabadítsd fel a `revokeObjectURL`-lel. Az `App`-ban:

```jsx file=src/App.jsx
import { download, toCsv } from './csv.js'

// A kijelölést exportáljuk, vagy mindent, ami megfelel a szűrőknek, ha semmi sincs kijelölve.
const exportCsv = () => download('users.csv', toCsv(selected.size > 0 ? users.filter((user) => selected.has(user.id)) : filtered))
```

Az eszköztárnak add át: `onExport={exportCsv}`, vedd fel az `onExport`-ot a `Toolbar` propjai közé, és tedd be a gombot a másik mellé:

```jsx file=src/components/Toolbar.jsx
<button type="button" className="dt__button" onClick={onExport}>
  CSV exportálás
</button>
```

:::check Ellenőrzés
Szűrj a „Felfüggesztett”-re és nyomd meg a „CSV exportálás” gombot: letöltődik egy `users.csv`, csak ezekkel a felhasználókkal. Nyisd meg táblázatkezelőben: az oszlopok külön vannak. Jelölj ki három felhasználót és exportálj: három sor és a fejléc.
:::

### Több ezer sor: virtuális lista

A „mind egyszerre” 3000 `<tr>`-t tenne az oldalra, és nehézzé tenné a görgetést. A **virtuális lista** trükkje: csak a látható sorokat rajzoljuk ki, a görgetősávot pedig üres hellyel tartjuk őszintén fent és lent. Egyszerű, ha minden sor egyforma magas (44 px, a CSS-ben van). Vegyél fel a lapozóba egy `0` méretet, ami „mindet” jelent (`const SIZES = [10, 25, 50, 0]`, a `0` felirata „Mind (görgethető)”, és ilyenkor rejtsd el az Előző/Következő gombokat). A teljes `src/components/Pager.jsx`:

```jsx file=src/components/Pager.jsx
const SIZES = [10, 25, 50, 0] // a 0 azt jelenti: „minden sor”

const Pager = ({ page, pages, size, onPage, onSize }) => (
  <div className="dt__pager">
    <label>
      Sor oldalanként{' '}
      <select className="dt__select" value={size} onChange={(event) => onSize(Number(event.target.value))}>
        {SIZES.map((option) => (
          <option key={option} value={option}>
            {option === 0 ? 'Mind (görgethető)' : option}
          </option>
        ))}
      </select>
    </label>
    {size !== 0 && (
      <>
        <button type="button" className="dt__button dt__button--ghost" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          Előző
        </button>
        <span>
          Oldal {page} / {pages}
        </span>
        <button type="button" className="dt__button dt__button--ghost" disabled={page >= pages} onClick={() => onPage(page + 1)}>
          Következő
        </button>
      </>
    )}
  </div>
)

export default Pager
```

Az `App`-ban ilyenkor a sorok a teljes lista:

```jsx file=src/App.jsx
const pages = size === 0 ? 1 : pageCount(filtered.length, size)
const rows = size === 0 ? filtered : filtered.slice((current - 1) * size, current * size)

// …és add a táblázatnak a virtual={size === 0} értéket, meg egy kulcsot, ami módváltáskor újraindítja a görgetést:
<Table key={size === 0 ? 'all' : 'pages'} virtual={size === 0} … />
```


A `Table`-ben a görgetési pozíció állapot, és egy kis számolás ebből adja az első és az utolsó kirajzolandó sort. A `<tbody>`-ban egy térköz-sor, a látható sorok, majd még egy térköz-sor van. A teljes `src/components/Table.jsx`:

```jsx file=src/components/Table.jsx
import { useState } from 'react'
import { STATUSES, WORDS } from '../users.js'

const COLUMNS = ['name', 'email', 'role', 'status', 'joined']
const LABELS = { name: 'Név', email: 'E-mail', role: 'Szerep', status: 'Állapot', joined: 'Csatlakozott' }
const ROW = 44 // minden sor 44 px magas: ettől egyszerű a virtuális lista
const HEIGHT = 440

const Table = ({ rows, sort, onSort, selected, allSelected, onToggle, onToggleAll, onStatus, virtual }) => {
  const [top, setTop] = useState(0)

  const first = virtual ? Math.max(0, Math.floor(top / ROW) - 3) : 0
  const last = virtual ? first + Math.ceil(HEIGHT / ROW) + 6 : rows.length
  const visible = rows.slice(first, last)

  return (
    <div className="dt__scroll" style={virtual ? { height: HEIGHT } : undefined} onScroll={virtual ? (event) => setTop(event.currentTarget.scrollTop) : undefined}>
      <table className="dt__table">
        <thead>
          <tr>
            <th>
              <input type="checkbox" checked={allSelected} onChange={onToggleAll} aria-label="Összes találat kijelölése" />
            </th>
            {COLUMNS.map((key) => (
              <th key={key} aria-sort={sort.key === key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}>
                <button type="button" className="dt__sort" onClick={() => onSort(key)}>
                  {LABELS[key]}
                  {sort.key === key && (sort.dir === 'asc' ? ' ▲' : ' ▼')}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {first > 0 && (
            <tr aria-hidden="true" style={{ height: first * ROW }}>
              <td colSpan={6} />
            </tr>
          )}
          {visible.map((user) => (
            <tr key={user.id} className={selected.has(user.id) ? 'dt__row is-selected' : 'dt__row'}>
              <td>
                <input type="checkbox" checked={selected.has(user.id)} onChange={() => onToggle(user.id)} aria-label={`Kijelölés: ${user.name}`} />
              </td>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>{WORDS[user.role]}</td>
              <td>
                <select className={`dt__select dt__badge--${user.status}`} value={user.status} onChange={(event) => onStatus(user.id, event.target.value)} aria-label={`Állapot: ${user.name}`}>
                  {STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {WORDS[status]}
                    </option>
                  ))}
                </select>
              </td>
              <td>{user.joined}</td>
            </tr>
          ))}
          {last < rows.length && (
            <tr aria-hidden="true" style={{ height: (rows.length - last) * ROW }}>
              <td colSpan={6} />
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}

export default Table
```

A `scrollTop` azt mondja meg, mennyire van legörgetve a doboz. A sormagassággal osztva megkapjuk az első látható sort; 3 sorral korábban kezdünk és 6 sorral később fejezzük be, hogy gyors görgetésnél se látsszon üres rés. A két térköz-sor annyi magas, amennyi a *ki nem rajzolt* sorok magassága, így a görgetősáv olyan hosszú, mint 3000 valódi soré. A fejléc `position: sticky`, ez már a CSS-ben van, így felül marad.

:::check Ellenőrzés
Válaszd a „Mind (görgethető)” nézetet: egy 10 sor magas doboz hosszú görgetősávval. Húzd gyorsan a sáv aljára: a sorok mindig ott vannak. Nyisd meg a böngésző Elements paneljét: csak körülbelül 20 `<tr>` van, nem 3000. A keresés és a rendezés ebben a nézetben is működik, az „összes kijelölése” pedig minden találatot kipipál. A lecke kész: commitolj.
:::

:::mistake Gyakori hiba
A különböző magasságú sorok (tördelt szöveg, magasabb szerkesztőmező) elrontják a számolást: a térköz-sorok rosszak lesznek, és a lista ugrál. Tartsd fixen a sormagasságot (ezt a CSS-ben a `white-space: nowrap` biztosítja), vagy használj olyan könyvtárat, ami méri a sorokat.
:::

:::try Próbáld ki
Adj hozzá „Csatlakozott” időszak-szűrőt két dátummezővel (egy új feltétel a `filterUsers`-ben), vagy tedd stabilná a rendezést egy második oszloppal (előbb szerep, aztán név szerint). Egy valódi admin táblázat az oldalait szerverről is kérné (`?page=3&sort=name`): az itt megírt függvények pontosan azt csinálják, amit az a szerver, így a következő lépés az, hogy odaviszed őket.
:::

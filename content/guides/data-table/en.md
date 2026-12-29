# What we build

A user management table like the ones in admin panels: thousands of people, a header you click to **sort**, a search box and filters, **pages**, rows you can select, a status you change right in the table, a **CSV export**, and an "All" view that stays fast with thousands of rows. We write the sorting, filtering and paging **by hand**, as small pure functions, so you see exactly what a table library does for you later. The big idea: the state holds only the *choices* (the sort column, the search text, the page); the rows you see are **calculated** from them.

:::levels
- Users in a table, with a header and a status badge. | about 1 hour
- Sorting, search, two filters, pages. | about 2 hours
- Inline status editing, row selection, CSV export, a virtual list for thousands of rows. | about 2.5 hours
:::

**Helpful to know** (recommended, not required): state, lists with keys and controlled inputs.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 43-data-table/start https://github.com/mazsola739/rika-mentoring.git data-table
cd data-table
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `data-table` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows the title "Users" and a note. `src/App.css` is ready (class names `dt`, `dt__table`, `dt__sort`, …). `src/users.js` makes 3000 made-up users, the same ones on every load: each has an `id`, `name`, `email`, `role` (`admin`, `editor`, `viewer`), `status` (`active`, `invited`, `suspended`) and a `joined` date.
:::

### A table from an array

The code here writes functions as [[arrow function|arrow functions]]: `const Name = () => { … }` does the same as `function Name() { … }`, and a body that is a single expression is returned without `return`. A component gets its inputs as [[props]], here `rows`.

A table is a list in disguise: one `<tr>` for every item of an [[array]]. Make `src/components/Table.jsx`:

```jsx file=src/components/Table.jsx
const COLUMNS = ['name', 'email', 'role', 'status', 'joined']
const LABELS = { name: 'Name', email: 'Email', role: 'Role', status: 'Status', joined: 'Joined' }
const WORDS = { admin: 'Admin', editor: 'Editor', viewer: 'Viewer', active: 'Active', invited: 'Invited', suspended: 'Suspended' }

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

The header cells come from the `COLUMNS` list too, so a column is added in one place. `key={user.id}` is the stable id, not the index: later the rows will be sorted and filtered, and React must know which row is which. `WORDS` turns the stored values (`'admin'`) into words for people.

Use it in `src/App.jsx`. Only 8 rows for now:

```jsx file=src/App.jsx
import './App.css'
import Table from './components/Table.jsx'
import { USERS } from './users.js'

const App = () => {
  return (
    <main className="dt">
      <h1 className="dt__title">Users</h1>
      <Table rows={USERS.slice(0, 8)} />
    </main>
  )
}

export default App
```

:::check Check
A table with five columns and eight users, each with a colored status badge. The header stays where it is. The beginner level is done: commit.
:::

:::mistake Common mistake
Using the array index as the `key` (`rows.map((user, i) => <tr key={i}>`). It works until the order changes: then React keeps the old row's state for the wrong person. Use the id.
:::

## Intermediate level {level=2}

### Sorting

Sorting is a **pure function**: it gets the users and the choice and returns a new sorted list, and it changes nothing else. Make `src/tableLogic.js`:

```js file=src/tableLogic.js
// Pure functions: the same input always gives the same output, so they are easy to read and to test.

// `numeric: true` sorts "User 2" before "User 10". The original array is copied, never changed.
export const sortUsers = (users, { key, dir }) => {
  const sign = dir === 'desc' ? -1 : 1
  return [...users].sort((a, b) => String(a[key]).localeCompare(String(b[key]), 'en', { numeric: true }) * sign)
}
```

`sort` changes the array it is called on, which would break React's rule that [[state]] is never changed in place, so we sort a **copy** (`[...users]` is the [[spread]] syntax). The comparison returns a negative number, zero or a positive number; multiplying by `sign` flips the order for descending.

The *choice* is state: which column and which direction. `useState` keeps such a value, and React draws the component again when it changes. In `App`:

```jsx file=src/App.jsx
import { useState } from 'react'
import { sortUsers } from './tableLogic.js'

// …in App:
const [sort, setSort] = useState({ key: 'name', dir: 'asc' })

// Same column again: flip the direction. A new column: start ascending.
const sortBy = (key) => setSort(sort.key === key && sort.dir === 'asc' ? { key, dir: 'desc' } : { key, dir: 'asc' })

const rows = sortUsers(USERS, sort).slice(0, 8)

// …and in the JSX: <Table rows={rows} sort={sort} onSort={sortBy} />
```

In `Table` each header becomes a real button (it is clickable and keyboard-friendly), and `aria-sort` tells screen readers the order:

```jsx file=src/components/Table.jsx
const Table = ({ rows, sort, onSort }) => (
  // …in the header:
  <th key={key} aria-sort={sort.key === key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}>
    <button type="button" className="dt__sort" onClick={() => onSort(key)}>
      {LABELS[key]}
      {sort.key === key && (sort.dir === 'asc' ? ' ▲' : ' ▼')}
    </button>
  </th>
)
```

:::check Check
The rows start sorted by name. Click "Joined": the earliest dates come first, with ▲. Click it again: the latest first, with ▼. Click "Role": it sorts by the role text. Tab to a header and press ++Enter++: it works without the mouse.
:::

### Search and filters

Another pure function, next to the first one. A user is kept only if **every** condition is true; an empty condition means "no limit":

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

The emails are already lower case, so only the name needs `toLowerCase()`. In `App` the three choices live together in one [[object]], and the table shows the result of filtering and then sorting. `useMemo` (a [[hook]] that remembers a calculated value until its inputs change) keeps the result, so turning a page or ticking a row does not sort 3000 rows again. Delete the old `const rows = …` line (`filtered` takes its place; for now pass the table `rows={filtered.slice(0, 8)}`):

```jsx file=src/App.jsx
import { useMemo, useState } from 'react'
import { filterUsers, sortUsers } from './tableLogic.js'
import Toolbar from './components/Toolbar.jsx'

// …in App:
const [filters, setFilters] = useState({ query: '', role: '', status: '' })

// Only the choices are state. The visible rows are calculated from them on every render.
const filtered = useMemo(() => sortUsers(filterUsers(USERS, filters), sort), [filters, sort])

const changeFilter = (name, value) => setFilters({ ...filters, [name]: value })

// …and in the JSX: <Toolbar filters={filters} onFilter={changeFilter} /> above the table
```

Never store `filtered` in state: it would be a second copy that must be kept in sync by hand. Now `src/components/Toolbar.jsx`, a search box and two selects, each *controlled* (it shows the value from state and reports every change) (the role and status values come from `users.js`):

```jsx file=src/components/Toolbar.jsx
import { ROLES, STATUSES } from '../users.js'

const WORDS = { admin: 'Admin', editor: 'Editor', viewer: 'Viewer', active: 'Active', invited: 'Invited', suspended: 'Suspended' }

const Toolbar = ({ filters, onFilter }) => (
  <div className="dt__bar">
    <input className="dt__input" type="search" value={filters.query} onChange={(event) => onFilter('query', event.target.value)} placeholder="Search by name or email" aria-label="Search by name or email" />
    <select className="dt__select" value={filters.role} onChange={(event) => onFilter('role', event.target.value)} aria-label="Role">
      <option value="">All roles</option>
      {ROLES.map((role) => (
        <option key={role} value={role}>
          {WORDS[role]}
        </option>
      ))}
    </select>
    <select className="dt__select" value={filters.status} onChange={(event) => onFilter('status', event.target.value)} aria-label="Status">
      <option value="">All statuses</option>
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

The same `WORDS` map is now in two files. Move it to `users.js` as an `export` and import it in both: one source of truth.

Finally the empty state. When no user matches, a table with no rows looks broken, so say it:

```jsx file=src/App.jsx
{filtered.length === 0 ? <p className="dt__empty">No user matches the filters.</p> : <Table rows={filtered.slice(0, 8)} sort={sort} onSort={sortBy} />}
```

:::check Check
Type "ar" in the search box: the list shrinks to names and emails containing it. Choose "Editor" and "Active": only those. Search for "zzz": the message appears. Clear everything: the full list is back, still sorted.
:::

:::mistake Common mistake
Copying the filtered list into state with `useEffect` ("when the filter changes, `setRows(...)`"). It draws one extra, wrong frame and can get out of sync. Whatever can be calculated from state should be calculated.
:::

### Pages

Showing 3000 rows at once is too much, so we cut the sorted list into pages. The maths is two small helpers: how many pages there are, and which slice belongs to a page. Add to `src/tableLogic.js`:

```js file=src/tableLogic.js
export const pageCount = (total, size) => Math.max(1, Math.ceil(total / size))
```

`Math.ceil` rounds up (25 rows in pages of 10 make 3 pages) and `Math.max(1, …)` keeps one page even when nothing matches. The page number and the page size are state, and `App` calculates the slice (the new `changeFilter` replaces the old one):

```jsx file=src/App.jsx
import { pageCount } from './tableLogic.js'
import Pager from './components/Pager.jsx'

// …in App:
const [page, setPage] = useState(1)
const [size, setSize] = useState(10)

const pages = pageCount(filtered.length, size)
const current = Math.min(page, pages) // a filter may leave fewer pages than before
const rows = filtered.slice((current - 1) * size, current * size)

// A new filter starts again at page 1.
const changeFilter = (name, value) => {
  setFilters({ ...filters, [name]: value })
  setPage(1)
}

// …and in the JSX: <Table rows={rows} … /> and below it the pager
```

`Math.min(page, pages)` is a safety net: if you were on page 9 and a filter leaves 3 pages, you land on page 3 instead of an empty screen. Now `src/components/Pager.jsx`:

```jsx file=src/components/Pager.jsx
const SIZES = [10, 25, 50]

const Pager = ({ page, pages, size, onPage, onSize }) => (
  <div className="dt__pager">
    <label>
      Rows per page{' '}
      <select className="dt__select" value={size} onChange={(event) => onSize(Number(event.target.value))}>
        {SIZES.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
    <button type="button" className="dt__button dt__button--ghost" disabled={page <= 1} onClick={() => onPage(page - 1)}>
      Previous
    </button>
    <span>
      Page {page} / {pages}
    </span>
    <button type="button" className="dt__button dt__button--ghost" disabled={page >= pages} onClick={() => onPage(page + 1)}>
      Next
    </button>
  </div>
)

export default Pager
```

Render it in a footer under the table, together with the number of matches:

```jsx file=src/App.jsx
<div className="dt__foot">
  <span>{filtered.length} matches</span>
  <Pager page={current} pages={pages} size={size} onPage={setPage} onSize={setSize} />
</div>
```

The value of a `<select>` is always text, so `Number(...)` turns it into a number before it goes into state.

:::check Check
Ten rows, "Page 1 / 300". "Next" moves on, "Previous" is disabled on page 1. Change to 50 rows. Go to page 3, then type a search: you are back at page 1 and the page count shrinks. The intermediate level is done: commit.
:::

## Advanced level {level=3}

### Editing a status in the table

The status cell becomes a select. The users are no longer a constant, so they move into state in `App` (`const [users, setUsers] = useState(USERS)`), and `filtered` is calculated from `users`:

```jsx file=src/App.jsx
const [users, setUsers] = useState(USERS)

const filtered = useMemo(() => sortUsers(filterUsers(users, filters), sort), [users, filters, sort])

// One user changes, the others are the same objects: map returns a new list.
const setStatus = (id, status) => setUsers(users.map((user) => (user.id === id ? { ...user, status } : user)))
```

In `Table`, replace the badge with a select that wears the badge colors (it gets `onStatus`; import `STATUSES` and `WORDS` as in the toolbar). Add `onStatus` to the props of `Table`, and pass it in `App`: `onStatus={setStatus}`:

```jsx file=src/components/Table.jsx
<td>
  <select className={`dt__select dt__badge--${user.status}`} value={user.status} onChange={(event) => onStatus(user.id, event.target.value)} aria-label={`Status: ${user.name}`}>
    {STATUSES.map((status) => (
      <option key={status} value={status}>
        {WORDS[status]}
      </option>
    ))}
  </select>
</td>
```

The `aria-label` includes the name: a screen reader user hears *which* user's status they are changing.

:::check Check
Change a status in the table: the color changes. Filter by "Suspended" and set one user back to "Active": the user disappears from that list at once, because the filter is calculated again.
:::

### Selecting rows

A selection is a set of ids. A `Set` is perfect: no duplicates and a fast `has`. React needs a **new** one on each change:

```jsx file=src/App.jsx
const [selected, setSelected] = useState(() => new Set())

const toggle = (id) => {
  const next = new Set(selected)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  setSelected(next)
}

// The header checkbox selects (or clears) every row that matches the filters, not only the visible page.
const allSelected = filtered.length > 0 && filtered.every((user) => selected.has(user.id))
const toggleAll = () => setSelected(allSelected ? new Set() : new Set(filtered.map((user) => user.id)))

const suspendSelected = () => setUsers(users.map((user) => (selected.has(user.id) ? { ...user, status: 'suspended' } : user)))
```

In `App` the table now also gets `selected={selected} allSelected={allSelected} onToggle={toggle} onToggleAll={toggleAll}` (add them to the props of `Table`), and the toolbar gets `selectedCount={selected.size} onSuspend={suspendSelected}`. `useState(() => new Set())` passes a function so the empty `Set` is made only once. In `Table`, a checkbox column goes first: a header cell with the "select all" checkbox, and in each row a cell with `checked={selected.has(user.id)}` and `onChange={() => onToggle(user.id)}`. The row gets the class `is-selected` when it is selected:

```jsx file=src/components/Table.jsx
<th>
  <input type="checkbox" checked={allSelected} onChange={onToggleAll} aria-label="Select all matches" />
</th>

// …and in each row, before the name:
<tr key={user.id} className={selected.has(user.id) ? 'dt__row is-selected' : 'dt__row'}>
  <td>
    <input type="checkbox" checked={selected.has(user.id)} onChange={() => onToggle(user.id)} aria-label={`Select: ${user.name}`} />
  </td>
```

The toolbar gets a "Suspend selected" button, disabled while nothing is selected (`disabled={selectedCount === 0}`), and the footer shows `{selected.size} selected` next to the number of matches. Add `selectedCount` and `onSuspend` to the props of `Toolbar`; the button goes after the last `</select>`:

```jsx file=src/components/Toolbar.jsx
<button type="button" className="dt__button dt__button--ghost" disabled={selectedCount === 0} onClick={onSuspend}>
  Suspend selected
</button>
```

:::check Check
Tick two rows: they turn green and the footer says "2 selected". Go to the next page and back: the ticks are still there, because the selection holds ids, not rows. Tick the header box: everything that matches is selected. Press "Suspend selected": all their statuses change.
:::

### Export to CSV

CSV is the plain text every spreadsheet opens: a line per row, cells separated by commas. Make `src/csv.js`:

```js file=src/csv.js
const COLUMNS = ['id', 'name', 'email', 'role', 'status', 'joined']

// A cell is always quoted, and a quote inside it is written twice: that is the CSV rule.
const cell = (value) => `"${String(value).replaceAll('"', '""')}"`

export const toCsv = (users) => [COLUMNS.join(','), ...users.map((user) => COLUMNS.map((column) => cell(user[column])).join(','))].join('\n')

// Makes a file from text in memory and clicks a hidden link to save it.
export const download = (filename, text) => {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
```

The first line is the column names; every user becomes one line. A `Blob` is a file kept in memory, and `createObjectURL` gives it a temporary address the link can download. Free the address right after with `revokeObjectURL`. In `App`:

```jsx file=src/App.jsx
import { download, toCsv } from './csv.js'

// Export the selection, or everything that matches the filters when nothing is selected.
const exportCsv = () => download('users.csv', toCsv(selected.size > 0 ? users.filter((user) => selected.has(user.id)) : filtered))
```

Pass the toolbar `onExport={exportCsv}`, add `onExport` to the props of `Toolbar`, and put the button next to the other one:

```jsx file=src/components/Toolbar.jsx
<button type="button" className="dt__button" onClick={onExport}>
  Export CSV
</button>
```

:::check Check
Filter for "Suspended" and press "Export CSV": a `users.csv` file downloads with only those users. Open it in a spreadsheet: the columns are separated. Tick three users and export: three lines plus the header.
:::

### Thousands of rows: a virtual list

"All rows at once" would put 3000 `<tr>` into the page and make scrolling heavy. The trick of a **virtual list**: draw only the rows that are visible, and keep the scrollbar honest with empty space above and below. It is easy when every row is the same height (44px, set in the CSS). Add a size of `0` meaning "all" to the pager (`const SIZES = [10, 25, 50, 0]`, the label for `0` is "All (scrolling)", and hide the Previous/Next buttons then). The whole `src/components/Pager.jsx`:

```jsx file=src/components/Pager.jsx
const SIZES = [10, 25, 50, 0] // 0 means "all rows"

const Pager = ({ page, pages, size, onPage, onSize }) => (
  <div className="dt__pager">
    <label>
      Rows per page{' '}
      <select className="dt__select" value={size} onChange={(event) => onSize(Number(event.target.value))}>
        {SIZES.map((option) => (
          <option key={option} value={option}>
            {option === 0 ? 'All (scrolling)' : option}
          </option>
        ))}
      </select>
    </label>
    {size !== 0 && (
      <>
        <button type="button" className="dt__button dt__button--ghost" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          Previous
        </button>
        <span>
          Page {page} / {pages}
        </span>
        <button type="button" className="dt__button dt__button--ghost" disabled={page >= pages} onClick={() => onPage(page + 1)}>
          Next
        </button>
      </>
    )}
  </div>
)

export default Pager
```

In `App` the rows for that case are the whole list:

```jsx file=src/App.jsx
const pages = size === 0 ? 1 : pageCount(filtered.length, size)
const rows = size === 0 ? filtered : filtered.slice((current - 1) * size, current * size)

// …and give the table virtual={size === 0}, plus a key that restarts its scroll position when the mode changes:
<Table key={size === 0 ? 'all' : 'pages'} virtual={size === 0} … />
```


In `Table` the scroll position is state, and a little maths turns it into the first and last row to draw. In the `<tbody>` there is a spacer row, the visible rows, then another spacer row. The whole `src/components/Table.jsx`:

```jsx file=src/components/Table.jsx
import { useState } from 'react'
import { STATUSES, WORDS } from '../users.js'

const COLUMNS = ['name', 'email', 'role', 'status', 'joined']
const LABELS = { name: 'Name', email: 'E-mail', role: 'Role', status: 'Status', joined: 'Joined' }
const ROW = 44 // every row is 44px tall: that is what makes the virtual list simple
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
              <input type="checkbox" checked={allSelected} onChange={onToggleAll} aria-label="Select all matches" />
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
                <input type="checkbox" checked={selected.has(user.id)} onChange={() => onToggle(user.id)} aria-label={`Select: ${user.name}`} />
              </td>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>{WORDS[user.role]}</td>
              <td>
                <select className={`dt__select dt__badge--${user.status}`} value={user.status} onChange={(event) => onStatus(user.id, event.target.value)} aria-label={`Status: ${user.name}`}>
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

`scrollTop` is how far the box is scrolled. Dividing by the row height gives the first visible row; we start 3 rows earlier and end 6 rows later so a fast scroll never shows a blank gap. The two spacers have the height of all the rows that are *not* drawn, so the scrollbar is as long as 3000 real rows. The header is `position: sticky`, already in the CSS, so it stays on top.

:::check Check
Pick "All (scrolling)": a box of 10 rows high with a long scrollbar. Drag the scrollbar to the bottom fast: the rows are always there. Open the browser's Elements panel: only about 20 `<tr>` exist, not 3000. Search and sort still work in this view, and "select all" ticks every match. The lesson is done: commit.
:::

:::mistake Common mistake
Rows of different heights (wrapped text, a taller edit field) break the maths: the spacers are then wrong and the list jumps. Keep one fixed row height (`white-space: nowrap` in the CSS does this), or use a library that measures rows.
:::

:::try Try it
Add a "Joined" range filter with two date inputs (a new condition in `filterUsers`), or make the sort stable on a second column (sort by role, then by name). A real admin table would also load its pages from a server (`?page=3&sort=name`): the functions you wrote here are exactly what that server does, so moving them there is the next step.
:::

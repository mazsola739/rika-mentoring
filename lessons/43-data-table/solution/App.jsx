import { useMemo, useState } from 'react'
import { useText } from '@shared/i18n.js'
import './app.css'
import Pager from './components/Pager.jsx'
import Table from './components/Table.jsx'
import Toolbar from './components/Toolbar.jsx'
import { download, toCsv } from './csv.js'
import { filterUsers, pageCount, sortUsers } from './tableLogic.js'
import { TEXT } from './text.js'
import { USERS } from './users.js'

const App = () => {
  const t = useText(TEXT)
  const [users, setUsers] = useState(USERS)
  const [filters, setFilters] = useState({ query: '', role: '', status: '' })
  const [sort, setSort] = useState({ key: 'name', dir: 'asc' })
  const [page, setPage] = useState(1)
  const [size, setSize] = useState(10) // 0 = all rows
  const [selected, setSelected] = useState(() => new Set())

  // Only the choices are state. The visible rows are calculated from them on every render.
  const filtered = useMemo(() => sortUsers(filterUsers(users, filters), sort), [users, filters, sort])
  const pages = size === 0 ? 1 : pageCount(filtered.length, size)
  const current = Math.min(page, pages)
  const rows = size === 0 ? filtered : filtered.slice((current - 1) * size, current * size)
  const allSelected = filtered.length > 0 && filtered.every((user) => selected.has(user.id))

  const changeFilter = (name, value) => {
    setFilters({ ...filters, [name]: value })
    setPage(1)
  }

  const sortBy = (key) => setSort(sort.key === key && sort.dir === 'asc' ? { key, dir: 'desc' } : { key, dir: 'asc' })

  const toggle = (id) => {
    const next = new Set(selected)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setSelected(next)
  }

  const toggleAll = () => setSelected(allSelected ? new Set() : new Set(filtered.map((user) => user.id)))

  const setStatus = (id, status) => setUsers(users.map((user) => (user.id === id ? { ...user, status } : user)))

  const suspendSelected = () => setUsers(users.map((user) => (selected.has(user.id) ? { ...user, status: 'suspended' } : user)))

  // Export the selection, or everything that matches the filters when nothing is selected.
  const exportCsv = () => download('users.csv', toCsv(selected.size > 0 ? users.filter((user) => selected.has(user.id)) : filtered))

  return (
    <main className="dt">
      <h1 className="dt__title">{t.title}</h1>
      <Toolbar t={t} filters={filters} onFilter={changeFilter} selectedCount={selected.size} onSuspend={suspendSelected} onExport={exportCsv} />
      {filtered.length === 0 ? (
        <p className="dt__empty">{t.empty}</p>
      ) : (
        <Table key={size === 0 ? 'all' : 'pages'} t={t} rows={rows} sort={sort} onSort={sortBy} selected={selected} allSelected={allSelected} onToggle={toggle} onToggleAll={toggleAll} onStatus={setStatus} virtual={size === 0} />
      )}
      <div className="dt__foot">
        <span>
          {filtered.length} {t.matches} · {selected.size} {t.selected}
        </span>
        <Pager t={t} page={current} pages={pages} size={size} onPage={setPage} onSize={setSize} />
      </div>
      <p className="dt__note">{t.note}</p>
    </main>
  )
}

export default App

import { useState } from 'react'
import { STATUSES } from '../users.js'

const COLUMNS = ['name', 'email', 'role', 'status', 'joined']
const ROW = 44 // every row is 44px tall: that is what makes the virtual list simple
const HEIGHT = 440

const Table = ({ t, rows, sort, onSort, selected, allSelected, onToggle, onToggleAll, onStatus, virtual }) => {
  const [top, setTop] = useState(0)

  // Virtual list: draw only the rows around the scroll position; two spacer rows keep the scrollbar honest.
  const first = virtual ? Math.max(0, Math.floor(top / ROW) - 3) : 0
  const last = virtual ? first + Math.ceil(HEIGHT / ROW) + 6 : rows.length
  const visible = rows.slice(first, last)

  return (
    <div className="dt__scroll" style={virtual ? { height: HEIGHT } : undefined} onScroll={virtual ? (event) => setTop(event.currentTarget.scrollTop) : undefined}>
      <table className="dt__table">
        <thead>
          <tr>
            <th>
              <input type="checkbox" checked={allSelected} onChange={onToggleAll} aria-label={t.selectAll} />
            </th>
            {COLUMNS.map((key) => (
              <th key={key} aria-sort={sort.key === key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}>
                <button type="button" className="dt__sort" onClick={() => onSort(key)}>
                  {t.columns[key]}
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
                <input type="checkbox" checked={selected.has(user.id)} onChange={() => onToggle(user.id)} aria-label={`${t.select}: ${user.name}`} />
              </td>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>{t.roles[user.role]}</td>
              <td>
                <select className={`dt__select dt__badge--${user.status}`} value={user.status} onChange={(event) => onStatus(user.id, event.target.value)} aria-label={`${t.columns.status}: ${user.name}`}>
                  {STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {t.statuses[status]}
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

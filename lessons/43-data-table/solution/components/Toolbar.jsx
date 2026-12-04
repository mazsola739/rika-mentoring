import { ROLES, STATUSES } from '../users.js'

const Toolbar = ({ t, filters, onFilter, selectedCount, onSuspend, onExport }) => (
  <div className="dt__bar">
    <input className="dt__input" type="search" value={filters.query} onChange={(event) => onFilter('query', event.target.value)} placeholder={t.search} aria-label={t.search} />
    <select className="dt__select" value={filters.role} onChange={(event) => onFilter('role', event.target.value)} aria-label={t.columns.role}>
      <option value="">{t.allRoles}</option>
      {ROLES.map((role) => (
        <option key={role} value={role}>
          {t.roles[role]}
        </option>
      ))}
    </select>
    <select className="dt__select" value={filters.status} onChange={(event) => onFilter('status', event.target.value)} aria-label={t.columns.status}>
      <option value="">{t.allStatuses}</option>
      {STATUSES.map((status) => (
        <option key={status} value={status}>
          {t.statuses[status]}
        </option>
      ))}
    </select>
    <button type="button" className="dt__button dt__button--ghost" disabled={selectedCount === 0} onClick={onSuspend}>
      {t.suspend}
    </button>
    <button type="button" className="dt__button" onClick={onExport}>
      {t.export}
    </button>
  </div>
)

export default Toolbar

import { useText } from '@shared/i18n.js'
import { NO_FILTERS } from './jobs.js'
import { TEXT } from './text.js'

// Search and filters. The filters are one object in App's state; every control changes one field of it.
const Filters = ({ filters, onChange }) => {
  const t = useText(TEXT)
  const set = (patch) => onChange({ ...filters, ...patch })
  const active = filters.query || filters.period !== 'any' || filters.upcoming

  return (
    <div className="jt-filters">
      <label className="field jt-filters__search">
        <span>{t.search}</span>
        <input
          className="input"
          type="search"
          value={filters.query}
          placeholder={t.searchPlaceholder}
          onChange={(e) => set({ query: e.target.value })}
        />
      </label>
      <label className="field">
        <span>{t.period}</span>
        <select className="input" value={filters.period} onChange={(e) => set({ period: e.target.value })}>
          {Object.entries(t.periods).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <div className="jt-filters__chips">
        <button
          type="button"
          className="chip"
          aria-pressed={filters.upcoming}
          onClick={() => set({ upcoming: !filters.upcoming })}
        >
          {t.upcoming}
        </button>
        {active && (
          <button type="button" className="jt-link" onClick={() => onChange(NO_FILTERS)}>
            {t.clear}
          </button>
        )}
      </div>
    </div>
  )
}

export default Filters

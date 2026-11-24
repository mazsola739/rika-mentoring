import { useState } from 'react'
import { CATEGORIES } from './categories.js'
import SubscriptionItem from './SubscriptionItem.jsx'

// Compare functions for Array.sort. `monthly` is the monthly cost in one currency, so prices compare fairly.
const SORTERS = {
  renewal: (a, b) => a.days - b.days || a.name.localeCompare(b.name),
  price: (a, b) => b.monthly - a.monthly,
  name: (a, b) => a.name.localeCompare(b.name),
}

const SubscriptionList = ({ subs, view, money, date, onEdit, onRemove, onReset, t }) => {
  const [sort, setSort] = useState('renewal')
  const [filter, setFilter] = useState('all')

  // Only the categories that are in use are offered in the filter.
  const present = CATEGORIES.filter((c) => subs.some((s) => s.category === c.key))
  // A filter that no longer matches anything (its last item was deleted) falls back to "all".
  const category = present.some((c) => c.key === filter) ? filter : 'all'
  // filter() makes a new array, so sort() never changes the list in the state.
  const visible = subs.filter((s) => category === 'all' || s.category === category).sort(SORTERS[sort])

  return (
    <section className="sb-card sb-list" aria-labelledby="sb-list-title">
      <div className="sb-list__head">
        <h3 id="sb-list-title">{t.list.title}</h3>
        <div className="sb-row">
          <label className="sb-inline-field">
            <span>{t.list.sort}</span>
            <select className="input" value={sort} onChange={(e) => setSort(e.target.value)}>
              {Object.keys(SORTERS).map((key) => (
                <option key={key} value={key}>
                  {t.list.sorts[key]}
                </option>
              ))}
            </select>
          </label>
          <label className="sb-inline-field">
            <span>{t.list.filter}</span>
            <select className="input" value={category} onChange={(e) => setFilter(e.target.value)}>
              <option value="all">{t.list.all}</option>
              {present.map((c) => (
                <option key={c.key} value={c.key}>
                  {t.categories[c.key]}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {visible.length ? (
        <ul className="sb-items">
          {visible.map((sub) => (
            <SubscriptionItem key={sub.id} sub={sub} view={view} money={money} date={date} onEdit={onEdit} onRemove={onRemove} t={t} />
          ))}
        </ul>
      ) : (
        <div className="sb-empty">
          <p>{subs.length ? t.list.emptyFilter : t.list.empty}</p>
          {!subs.length && (
            <button type="button" className="btn btn--ghost" onClick={onReset}>
              {t.reset}
            </button>
          )}
        </div>
      )}
    </section>
  )
}

export default SubscriptionList

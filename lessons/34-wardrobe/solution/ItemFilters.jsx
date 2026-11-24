import { useText } from '@shared/i18n.js'
import { TEXT } from './text.js'
import { CATEGORIES, EMPTY_FILTERS, OCCASIONS, SEASONS } from './data.js'
import ColorPicker from './ColorPicker.jsx'

// The wardrobe's filters: category, name, season, occasion and colour. All of them apply at once.
const ItemFilters = ({ filters, setFilters }) => {
  const t = useText(TEXT)
  const f = t.filters
  const set = (field, value) => setFilters((prev) => ({ ...prev, [field]: value }))
  const active = JSON.stringify(filters) !== JSON.stringify(EMPTY_FILTERS)

  return (
    <section className="wr-filters" aria-label={f.title}>
      <div className="wr-chipset__list" role="group" aria-label={f.category}>
        {['all', ...CATEGORIES].map((cat) => (
          <button key={cat} type="button" className="chip" aria-pressed={filters.category === cat} onClick={() => set('category', cat)}>
            {t.categoriesPlural[cat]}
          </button>
        ))}
      </div>

      <div className="wr-filters__row">
        <label className="field">
          <span>{f.search}</span>
          <input className="input" type="search" value={filters.query} onChange={(e) => set('query', e.target.value)} />
        </label>
        <label className="field">
          <span>{f.season}</span>
          <select className="input" value={filters.season} onChange={(e) => set('season', e.target.value)}>
            <option value="all">{f.any}</option>
            {SEASONS.filter((s) => s !== 'all').map((s) => (
              <option key={s} value={s}>
                {t.seasons[s]}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>{f.occasion}</span>
          <select className="input" value={filters.occasion} onChange={(e) => set('occasion', e.target.value)}>
            <option value="all">{f.any}</option>
            {OCCASIONS.map((o) => (
              <option key={o} value={o}>
                {t.occasions[o]}
              </option>
            ))}
          </select>
        </label>
      </div>

      <ColorPicker
        name="wr-filter-color"
        legend={f.color}
        anyLabel={f.anyColor}
        value={filters.color}
        onChange={(c) => set('color', c)}
      />

      {active && (
        <button type="button" className="wr-link wr-filters__clear" onClick={() => setFilters(EMPTY_FILTERS)}>
          {f.clear}
        </button>
      )}
    </section>
  )
}

export default ItemFilters

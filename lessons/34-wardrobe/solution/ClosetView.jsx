import { useState } from 'react'
import { useLang, useText } from '@shared/i18n.js'
import { TEXT } from './text.js'
import { EMPTY_FILTERS, matches } from './data.js'
import ItemCard from './ItemCard.jsx'
import ItemFilters from './ItemFilters.jsx'
import ItemForm from './ItemForm.jsx'
import CategoryIcon from './CategoryIcon.jsx'

const ClosetView = ({ items, stats, onAdd, onRemove, onLoadSamples }) => {
  const t = useText(TEXT)
  const lang = useLang()
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [formOpen, setFormOpen] = useState(false)
  const [announcement, setAnnouncement] = useState('')

  const empty = items.length === 0
  const showForm = formOpen || empty
  const visible = items.filter((item) => matches(item, filters, lang)).sort((a, b) => b.createdAt - a.createdAt)

  const add = (item) => {
    onAdd(item)
    setAnnouncement(t.form.added(item.name))
  }

  return (
    <div className="wr-closet">
      <div className="wr-bar">
        <p className="wr-count">{t.itemsCount(items.length)}</p>
        {!empty && (
          <button
            type="button"
            className={formOpen ? 'btn btn--ghost' : 'btn'}
            onClick={() => setFormOpen((o) => !o)}
            aria-expanded={formOpen}
          >
            {formOpen ? t.closeForm : `+ ${t.addItem}`}
          </button>
        )}
      </div>

      {empty && (
        <div className="wr-empty">
          <div className="wr-empty__art" aria-hidden="true">
            <CategoryIcon category="top" />
          </div>
          <div>
            <h3>{t.empty.title}</h3>
            <p>{t.empty.text}</p>
            <button type="button" className="btn btn--ghost" onClick={onLoadSamples}>
              {t.empty.samples}
            </button>
          </div>
        </div>
      )}

      {showForm && <ItemForm onAdd={add} onCancel={() => setFormOpen(false)} canCancel={!empty} />}
      <p className="visually-hidden" aria-live="polite">
        {announcement}
      </p>

      {!empty && (
        <>
          <ItemFilters filters={filters} setFilters={setFilters} />
          <p className="wr-showing" aria-live="polite">
            {t.filters.showing(visible.length, items.length)}
          </p>
          {visible.length ? (
            <ul className="wr-grid">
              {visible.map((item) => (
                <ItemCard key={item.id} item={item} worn={stats[item.id]} onRemove={onRemove} />
              ))}
            </ul>
          ) : (
            <div className="wr-nomatch">
              <p>{t.empty.noMatch}</p>
              <button type="button" className="btn btn--ghost" onClick={() => setFilters(EMPTY_FILTERS)}>
                {t.filters.clear}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default ClosetView

import { useEffect, useState } from 'react'
import { useLang, useText } from '@shared/i18n.js'
import { ALL_CATEGORIES, CATEGORIES, iconOf } from './categories.js'
import { decimalsOf } from './currencies.js'
import { monthKeyOf, todayISO } from './dates.js'
import { byNewest, signedAmount, totalsOf } from './totals.js'
import { downloadCsv } from './csv.js'
import useFormatters from './useFormatters.js'
import { TEXT, tx } from './text.js'

// The list starts short; "Show all" opens the rest.
const FIRST_ROWS = 8

const TransactionList = ({ wallet, transactions, dispatch }) => {
  const t = useText(TEXT)
  const lang = useLang()
  const fmt = useFormatters()
  const { currency } = wallet
  const [type, setType] = useState('all')
  const [category, setCategory] = useState('all')
  const [month, setMonth] = useState('all')
  const [lastDeleted, setLastDeleted] = useState(null)
  const [showAll, setShowAll] = useState(false)

  // The undo offer disappears after a few seconds; the cleanup cancels the old timer.
  useEffect(() => {
    if (!lastDeleted) return
    const timer = setTimeout(() => setLastDeleted(null), 8000)
    return () => clearTimeout(timer)
  }, [lastDeleted])

  const months = [...new Set(transactions.map((x) => monthKeyOf(x.date)))].sort().reverse()
  const categoryOptions = type === 'all' ? ALL_CATEGORIES : CATEGORIES[type]

  // Filtering is derived data: no copy of the list is ever kept in state.
  const visible = transactions
    .filter((x) => type === 'all' || x.type === type)
    .filter((x) => category === 'all' || x.category === category)
    .filter((x) => month === 'all' || monthKeyOf(x.date) === month)
    .sort(byNewest)
  const totals = totalsOf(visible)
  const shown = showAll ? visible : visible.slice(0, FIRST_ROWS)
  const filtered = type !== 'all' || category !== 'all' || month !== 'all'

  const changeType = (next) => {
    setType(next)
    if (next !== 'all' && !CATEGORIES[next].some((c) => c.key === category)) setCategory('all')
  }

  const clearFilters = () => {
    setType('all')
    setCategory('all')
    setMonth('all')
  }

  const remove = (item) => {
    dispatch({ type: 'transactionRemoved', id: item.id })
    setLastDeleted(item)
  }

  const undo = () => {
    dispatch({ type: 'transactionAdded', transaction: lastDeleted })
    setLastDeleted(null)
  }

  const exportCsv = () => {
    const c = t.csv
    const header = [c.date, c.type, c.category, c.note, c.amount, c.currency]
    const rows = visible.map((x) => [
      x.date,
      t.types[x.type],
      t.categories[x.category],
      tx(x.note, lang),
      (signedAmount(x) / 100).toFixed(decimalsOf(currency)),
      currency,
    ])
    downloadCsv(`piggy-bank-${currency.toLowerCase()}-${todayISO()}.csv`, [header, ...rows])
  }

  const l = t.list

  return (
    <section className="pb-card pb-list" aria-labelledby="pb-list-title">
      <div className="pb-list__head">
        <h3 id="pb-list-title">{l.title}</h3>
        <button type="button" className="btn btn--ghost" onClick={exportCsv} disabled={!visible.length} title={l.exportHint}>
          <span aria-hidden="true">⤓</span> {l.export}
        </button>
      </div>

      <div className="pb-filters" role="group" aria-label={l.filters}>
        <div className="pb-chips" role="group" aria-label={l.type}>
          {['all', 'deposit', 'withdrawal'].map((key) => (
            <button key={key} type="button" className="chip" aria-pressed={type === key} onClick={() => changeType(key)}>
              {t.typesPlural[key]}
            </button>
          ))}
        </div>
        <div className="pb-filters__selects">
          <label className="field">
            <span>{l.category}</span>
            <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="all">{l.allCategories}</option>
              {categoryOptions.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.icon} {t.categories[c.key]}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>{l.month}</span>
            <select className="input" value={month} onChange={(e) => setMonth(e.target.value)}>
              <option value="all">{l.allMonths}</option>
              {months.map((key) => (
                <option key={key} value={key}>
                  {fmt.monthLong(key)}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <p className="pb-list__summary" aria-live="polite">
        {l.summary(visible.length, fmt.money(totals.income, currency), fmt.money(totals.expense, currency))}
      </p>

      {lastDeleted && (
        <div className="pb-undo" role="status">
          <span>{l.deleted}</span>
          <button type="button" className="pb-link" onClick={undo}>
            {l.undo}
          </button>
        </div>
      )}

      {visible.length === 0 ? (
        <div className="pb-empty">
          <p>{transactions.length ? l.empty : l.emptyAll}</p>
          {filtered && (
            <button type="button" className="btn btn--ghost" onClick={clearFilters}>
              {l.clearFilters}
            </button>
          )}
        </div>
      ) : (
        <ul className="pb-items">
          {shown.map((x) => {
            const label = t.categories[x.category]
            const note = tx(x.note, lang)
            const amount = fmt.signed(x.amount, x.type, currency)
            return (
              <li key={x.id} className="pb-item">
                <span className={`pb-item__icon is-${x.type}`} aria-hidden="true">
                  {iconOf(x.category)}
                </span>
                <span className="pb-item__main">
                  <span className="pb-item__title">{note || label}</span>
                  <span className="pb-item__meta">
                    {note ? `${label} · ` : ''}
                    <time dateTime={x.date}>{fmt.day(x.date)}</time>
                    {x.recurringId && (
                      <span className="pb-tag">
                        <span aria-hidden="true">↻</span> {l.monthly}
                      </span>
                    )}
                  </span>
                </span>
                <span className={`pb-item__amount is-${x.type}`}>{amount}</span>
                <button
                  type="button"
                  className="pb-icon-btn"
                  aria-label={l.delete(`${note || label}, ${amount}`)}
                  onClick={() => remove(x)}
                >
                  <span aria-hidden="true">×</span>
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {visible.length > FIRST_ROWS && (
        <button type="button" className="btn btn--ghost pb-list__more" aria-expanded={showAll} onClick={() => setShowAll((v) => !v)}>
          {showAll ? l.showFewer : l.showAll(visible.length)}
        </button>
      )}
    </section>
  )
}

export default TransactionList

import { useLang, useText } from '@shared/i18n.js'
import { iconOf } from './categories.js'
import { nextDateOf } from './recurring.js'
import { totalsOf } from './totals.js'
import useFormatters from './useFormatters.js'
import { TEXT, tx } from './text.js'

// The monthly rules of the wallet. The transactions they book show up in the list above.
const RecurringList = ({ rules, currency, dispatch }) => {
  const t = useText(TEXT)
  const lang = useLang()
  const fmt = useFormatters()
  const r = t.recurring
  // A rule has a type and an amount like a transaction, so the same reduce adds them up.
  const perMonth = totalsOf(rules)

  return (
    <section className="pb-card pb-recurring" aria-labelledby="pb-recurring-title">
      <h3 id="pb-recurring-title">{r.title}</h3>

      {rules.length === 0 ? (
        <p className="pb-muted">{r.empty}</p>
      ) : (
        <>
          <p className="pb-list__summary">
            {r.perMonth(fmt.money(perMonth.income, currency), fmt.money(perMonth.expense, currency))}
          </p>
          <ul className="pb-items">
            {rules.map((rule) => {
              const title = tx(rule.note, lang) || t.categories[rule.category]
              const next = nextDateOf(rule)
              return (
                <li key={rule.id} className="pb-item pb-item--rule">
                  <span className={`pb-item__icon is-${rule.type}`} aria-hidden="true">
                    {iconOf(rule.category)}
                  </span>
                  <span className="pb-item__main">
                    <span className="pb-item__title">{title}</span>
                    <span className="pb-item__meta">
                      {r.every(rule.day)} · <time dateTime={next}>{r.next(fmt.day(next))}</time>
                    </span>
                  </span>
                  <span className={`pb-item__amount is-${rule.type}`}>{fmt.signed(rule.amount, rule.type, currency)}</span>
                  <button
                    type="button"
                    className="pb-link"
                    aria-label={r.stopLabel(title)}
                    onClick={() => dispatch({ type: 'recurringRemoved', id: rule.id })}
                  >
                    {r.stop}
                  </button>
                </li>
              )
            })}
          </ul>
        </>
      )}
    </section>
  )
}

export default RecurringList

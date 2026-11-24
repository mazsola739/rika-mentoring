import Logo from './Logo.jsx'

// "Which one should I cancel?" `suggestions` comes from suggestCancellations() in cancelRules.js;
// each `sub` carries `yearly` (its yearly cost in the display currency), `next` and `days`.
const CancelSuggestions = ({ suggestions, kept, onKeep, onShowKept, onCancelled, money, currency, date, t }) => {
  const s = t.suggest
  const shown = suggestions.filter(({ sub }) => !kept.includes(sub.id))
  const keptCount = suggestions.length - shown.length
  const saving = shown.reduce((sum, { sub }) => sum + sub.yearly, 0)

  return (
    <section className="sb-card sb-suggest" aria-labelledby="sb-suggest-title">
      <div>
        <h3 id="sb-suggest-title">{s.title}</h3>
        <p className="sb-muted">{s.intro}</p>
      </div>

      {shown.length ? (
        <ul className="sb-suggest__list">
          {shown.map(({ sub, reasons }) => (
            <li key={sub.id} className="sb-suggest__item">
              <Logo name={sub.name} category={sub.category} size="sm" />
              <div className="sb-suggest__main">
                <strong className="sb-suggest__name">{sub.name}</strong>
                <ul className="sb-suggest__reasons">
                  {reasons.map((reason) => (
                    <li key={reason.key}>{s.reasons[reason.key](reason)}</li>
                  ))}
                </ul>
                <span className="sb-suggest__saves">{s.saves(money(sub.yearly, currency))}</span>
                {sub.days <= 14 && <span className="sb-suggest__decide">{s.decide(date(sub.next))}</span>}
              </div>
              <div className="sb-suggest__actions">
                <button type="button" className="btn btn--ghost" aria-label={s.cancelledLabel(sub.name)} onClick={() => onCancelled(sub)}>
                  {s.cancelled}
                </button>
                <button type="button" className="sb-link" aria-label={s.keepLabel(sub.name)} onClick={() => onKeep(sub.id)}>
                  {s.keep}
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="sb-empty">{s.none}</p>
      )}

      {shown.length > 1 && <p className="sb-suggest__total">{s.total(money(saving, currency))}</p>}

      {keptCount > 0 && (
        <p className="sb-muted sb-row">
          {s.kept(keptCount)}
          <button type="button" className="sb-link" onClick={onShowKept}>
            {s.showKept}
          </button>
        </p>
      )}
    </section>
  )
}

export default CancelSuggestions

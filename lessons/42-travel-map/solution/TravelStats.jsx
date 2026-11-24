import { useLang, useText } from '@shared/i18n.js'
import { STATUSES, localeOf } from './places.js'
import { TEXT } from './text.js'

// The counts at the top: all places, been there, want to go, and how much of the list is visited.
const TravelStats = ({ stats }) => {
  const lang = useLang()
  const t = useText(TEXT)
  const share = stats.places ? stats.been / stats.places : 0
  const percent = new Intl.NumberFormat(localeOf(lang), { style: 'percent', maximumFractionDigits: 0 }).format(share)

  return (
    <section className="tm-stats" aria-label={t.stats}>
      <dl className="tm-tiles">
        <div className="tm-tile">
          <dt>{t.total}</dt>
          <dd>{stats.places}</dd>
        </div>
        {STATUSES.map((status) => (
          <div key={status} className="tm-tile" style={{ '--pin': `var(--tm-${status})` }}>
            <dt>
              <span className="tm-dot" aria-hidden="true" />
              {t.statuses[status]}
            </dt>
            <dd>{stats[status]}</dd>
          </div>
        ))}
      </dl>
      <div className="tm-progress">
        <span>{t.visited(percent)}</span>
        <span className="tm-progress__bar" aria-hidden="true">
          <span style={{ width: `${share * 100}%` }} />
        </span>
      </div>
    </section>
  )
}

export default TravelStats

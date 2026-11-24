import { useLang, useText } from '@shared/i18n.js'
import { localeOf } from './dates.js'
import { STATUSES } from './jobs.js'
import { computeStats } from './stats.js'
import { TEXT } from './text.js'

const StatsPanel = ({ jobs, now, colorOf }) => {
  const lang = useLang()
  const text = useText(TEXT)
  const t = text.stats
  const stats = computeStats(jobs, now)
  const percent = new Intl.NumberFormat(localeOf(lang), { style: 'percent', maximumFractionDigits: 0 })
  const share = (n) => (stats.total ? n / stats.total : 0)
  // The bar is a picture; its label says the same in words.
  const parts = STATUSES.map((status) => `${text.statuses[status]} ${stats.byStatus[status]}`).join(', ')

  return (
    <section className="jt-section" aria-labelledby="jt-stats-title">
      <h3 id="jt-stats-title">{t.title}</h3>

      <dl className="jt-stats__tiles">
        <div className="jt-tile">
          <dt>{t.total}</dt>
          <dd>{stats.total}</dd>
        </div>
        <div className="jt-tile">
          <dt>{t.responseRate}</dt>
          <dd>{percent.format(stats.responseRate)}</dd>
          <small>{t.answered(stats.answered, stats.total)}</small>
        </div>
        <div className="jt-tile">
          <dt>{t.interviews}</dt>
          <dd>{stats.byStatus.interview}</dd>
        </div>
        <div className="jt-tile">
          <dt>{t.offers}</dt>
          <dd>{stats.byStatus.offer}</dd>
        </div>
      </dl>
      <p className="jt-muted">{t.explain}</p>

      <h4 className="jt-subtitle">{t.byStatus}</h4>
      <div className="jt-bar" role="img" aria-label={t.chartLabel(parts)}>
        {STATUSES.filter((status) => stats.byStatus[status] > 0).map((status) => (
          <span key={status} style={{ flexGrow: stats.byStatus[status], background: colorOf(status) }} />
        ))}
      </div>
      <ul className="jt-legend">
        {STATUSES.map((status) => (
          <li key={status} style={{ '--jt-col': colorOf(status) }}>
            <span className="jt-col__dot" aria-hidden="true" />
            {text.statuses[status]}
            <strong>{stats.byStatus[status]}</strong>
            <span className="jt-muted">({percent.format(share(stats.byStatus[status]))})</span>
          </li>
        ))}
      </ul>

      <ul className="jt-facts">
        <li>{t.lastMonth(stats.lastMonth)}</li>
        <li>{t.waiting(stats.waiting, stats.averageWait)}</li>
      </ul>
    </section>
  )
}

export default StatsPanel

import { stats } from '../stats.js'

const Stats = ({ apps, t }) => {
  const s = stats(apps)

  return (
    <section className="jobs__card">
      <h2 className="jobs__heading">{t.stats}</h2>
      <div className="jobs__numbers">
        <div>
          <strong>{s.total}</strong>
          <span>{t.total}</span>
        </div>
        <div>
          <strong>{s.rate}%</strong>
          <span>{t.rate}</span>
        </div>
        <div>
          <strong>{s.offers}</strong>
          <span>{t.offers}</span>
        </div>
      </div>
      <h3 className="jobs__subheading">{t.byCv}</h3>
      <ul className="jobs__list">
        {s.byCv.map((row) => (
          <li key={row.cv} className="jobs__item">
            <span>
              {row.cv} ({row.total})
            </span>
            <strong>{row.rate}%</strong>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default Stats

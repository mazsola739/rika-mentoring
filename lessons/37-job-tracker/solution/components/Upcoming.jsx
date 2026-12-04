import { daysUntil } from '../dates.js'

const Upcoming = ({ apps, t }) => {
  const coming = apps
    .filter((app) => app.interview && daysUntil(app.interview) >= 0)
    .sort((a, b) => a.interview.localeCompare(b.interview))

  return (
    <section className="jobs__card">
      <h2 className="jobs__heading">{t.upcoming}</h2>
      {coming.length === 0 ? (
        <p className="jobs__meta">{t.noUpcoming}</p>
      ) : (
        <ul className="jobs__list">
          {coming.map((app) => (
            <li key={app.id} className="jobs__item">
              <span>
                {app.company} · {app.interview}
              </span>
              <strong>{t.inDays(daysUntil(app.interview))}</strong>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default Upcoming

import { useText } from '@shared/i18n.js'
import { TEXT } from '../text.js'

// sessions: [{ date: '2026-03-14', minutes: 25 }, …]
const Stats = ({ sessions }) => {
  const t = useText(TEXT)
  const day = (offset) => {
    const date = new Date()
    date.setDate(date.getDate() - offset)
    return date.toLocaleDateString('sv-SE')
  }
  const minutesOn = (date) => sessions.filter((session) => session.date === date).reduce((sum, session) => sum + session.minutes, 0)
  const days = Array.from({ length: 7 }, (_, i) => day(6 - i)).map((date) => ({ date, minutes: minutesOn(date) }))
  const most = Math.max(30, ...days.map((item) => item.minutes))

  return (
    <section className="room__card">
      <h2 className="room__heading">{t.stats}</h2>
      <div className="room__stats" aria-hidden="true">
        {days.map((item) => (
          <div key={item.date} className="room__stat-bar" title={`${item.date}: ${item.minutes}`} style={{ height: `${(item.minutes / most) * 100}%` }} />
        ))}
      </div>
      <p className="room__hint">
        {t.today(minutesOn(day(0)))} · {t.total(sessions.reduce((sum, session) => sum + session.minutes, 0))}
      </p>
    </section>
  )
}

export default Stats

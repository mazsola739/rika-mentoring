import { useLang, useText } from '@shared/i18n.js'
import { TEXT } from './text.js'
import { dayKey } from './days.js'

const toMinutes = (ms) => Math.floor(ms / 60000)

const StudyStats = ({ today, week, streak, tasksToday }) => {
  const t = useText(TEXT)
  const lang = useLang()
  const weekday = new Intl.DateTimeFormat(lang === 'hu' ? 'hu-HU' : 'en-GB', { weekday: 'short' })
  // The tallest bar is at least 30 minutes high, so one short session does not fill the chart.
  const top = Math.max(30, ...week.map((day) => toMinutes(day.focusMs)))

  return (
    <section className="lr-card lr-stats" aria-labelledby="lr-stats-title">
      <h2 id="lr-stats-title" className="lr-card__title">
        {t.stats}
      </h2>

      <dl className="lr-tiles">
        <div>
          <dt>{t.focusTime}</dt>
          <dd>{t.minutes(toMinutes(today.focusMs))}</dd>
        </div>
        <div>
          <dt>{t.sessions}</dt>
          <dd>{today.sessions}</dd>
        </div>
        <div>
          <dt>{t.tasksToday}</dt>
          <dd>{tasksToday}</dd>
        </div>
        <div>
          <dt>{t.streak}</dt>
          <dd>{t.days(streak)}</dd>
        </div>
      </dl>

      <h3 id="lr-week-title" className="lr-subtitle">
        {t.week}
      </h3>
      {/* A bar chart from plain elements: each bar's height is a CSS variable. */}
      <ol className="lr-week" aria-labelledby="lr-week-title">
        {week.map(({ date, focusMs }, i) => {
          const minutes = toMinutes(focusMs)
          const day = weekday.format(date)
          return (
            <li key={dayKey(date)} className={i === week.length - 1 ? 'is-today' : undefined}>
              <span className="lr-week__value" aria-hidden="true">
                {minutes > 0 ? minutes : ''}
              </span>
              <span className="lr-week__bar" style={{ '--height': `${(minutes / top) * 100}%` }} aria-hidden="true" />
              <span className="lr-week__day" aria-hidden="true">
                {day}
              </span>
              <span className="visually-hidden">{t.dayValue(day, minutes)}</span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

export default StudyStats

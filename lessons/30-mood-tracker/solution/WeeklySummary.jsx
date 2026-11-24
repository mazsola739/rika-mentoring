import { useState } from 'react'
import { addDays, startOfWeek, weekDays, weekdayNames } from './dates.js'
import { moodNear, moodOf } from './moods.js'
import { summarize } from './stats.js'

// One week in numbers, with the week before it for comparison. ‹ and › step a week at a time.
const WeeklySummary = ({ entries, today, firstDay, fmt, t, onSelect }) => {
  const thisWeek = startOfWeek(today, firstDay)
  const [start, setStart] = useState(thisWeek)
  const days = weekDays(start)
  const names = weekdayNames(fmt.locale, firstDay, 'short')
  const week = summarize(entries, days)
  const before = summarize(entries, weekDays(addDays(start, -7)))
  const change = week.average !== null && before.average !== null ? week.average - before.average : null
  const w = t.week

  return (
    <section className="md-card md-week" aria-labelledby="md-week-title">
      <div className="md-week__head">
        <h3 id="md-week-title">{w.title}</h3>
        <div className="md-week__nav">
          <button type="button" className="md-nav" aria-label={w.prev} onClick={() => setStart(addDays(start, -7))}>
            <span aria-hidden="true">‹</span>
          </button>
          <span className="md-week__range" aria-live="polite">
            {start === thisWeek ? w.thisWeek : fmt.range(days[0], days[6])}
          </span>
          <button
            type="button"
            className="md-nav"
            aria-label={w.next}
            disabled={start === thisWeek}
            onClick={() => setStart(addDays(start, 7))}
          >
            <span aria-hidden="true">›</span>
          </button>
        </div>
      </div>

      <ol className="md-week__days" aria-label={fmt.range(days[0], days[6])}>
        {days.map((iso, i) => {
          const mood = entries[iso] && moodOf(entries[iso].mood)
          return (
            <li key={iso}>
              <span className="md-week__name" aria-hidden="true">
                {names[i]}
              </span>
              {iso > today ? (
                <span className="md-week__day is-future" />
              ) : (
                <button
                  type="button"
                  className={`md-week__day${mood ? ' has-entry' : ''}`}
                  style={mood ? { '--md-color': mood.color } : undefined}
                  aria-label={`${fmt.longDate(iso)}: ${mood ? t.moods[mood.value - 1] : t.noEntry}`}
                  onClick={() => onSelect(iso)}
                >
                  <span aria-hidden="true">{mood ? mood.emoji : '·'}</span>
                </button>
              )}
            </li>
          )
        })}
      </ol>

      {week.logged === 0 ? (
        <p className="md-muted">{w.empty}</p>
      ) : (
        <dl className="md-facts">
          <div>
            <dt>{w.logged}</dt>
            <dd>{week.logged} / 7</dd>
          </div>
          <div>
            <dt>{w.average}</dt>
            <dd>
              <span aria-hidden="true">{moodNear(week.average).emoji} </span>
              {fmt.decimal(week.average)} · {t.moods[moodNear(week.average).value - 1]}
              {change !== null && <small>{w.change(fmt.signed(change))}</small>}
            </dd>
          </div>
          {week.logged > 1 && entries[week.best].mood > entries[week.hardest].mood && (
            <>
              <div>
                <dt>{w.best}</dt>
                <dd>
                  <span aria-hidden="true">{moodOf(entries[week.best].mood).emoji} </span>
                  {fmt.weekday(week.best)}
                </dd>
              </div>
              <div>
                <dt>{w.hardest}</dt>
                <dd>
                  <span aria-hidden="true">{moodOf(entries[week.hardest].mood).emoji} </span>
                  {fmt.weekday(week.hardest)}
                </dd>
              </div>
            </>
          )}
          <div>
            <dt>{w.sleep}</dt>
            <dd>{week.sleep === null ? t.notLogged : t.hours(fmt.hours(week.sleep))}</dd>
          </div>
          <div>
            <dt>{w.exercise}</dt>
            <dd>{t.days(week.exerciseDays)}</dd>
          </div>
        </dl>
      )}
    </section>
  )
}

export default WeeklySummary

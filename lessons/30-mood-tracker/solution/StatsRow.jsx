import { moodNear } from './moods.js'
import { currentStreak, longestStreak, moodAverage } from './stats.js'

// Four numbers at the top: streaks over all entries, the visible month's count and average.
const StatsRow = ({ entries, monthEntries, elapsedDays, today, fmt, t }) => {
  const streak = currentStreak(entries, today)
  const average = moodAverage(monthEntries)
  const mood = average === null ? null : moodNear(average)

  return (
    <ul className="md-stats">
      <li>
        <span className="md-stats__label">{t.stats.streak}</span>
        <strong>
          {streak > 0 && <span aria-hidden="true">🔥 </span>}
          {t.days(streak)}
        </strong>
      </li>
      <li>
        <span className="md-stats__label">{t.stats.best}</span>
        <strong>{t.days(longestStreak(entries))}</strong>
      </li>
      <li>
        <span className="md-stats__label">{t.stats.logged}</span>
        <strong>
          {monthEntries.length} / {elapsedDays}
        </strong>
      </li>
      <li>
        <span className="md-stats__label">{t.stats.average}</span>
        <strong>
          {mood ? (
            <>
              <span aria-hidden="true">{mood.emoji} </span>
              {fmt.decimal(average)} · {t.moods[mood.value - 1]}
            </>
          ) : (
            t.none
          )}
        </strong>
      </li>
    </ul>
  )
}

export default StatsRow

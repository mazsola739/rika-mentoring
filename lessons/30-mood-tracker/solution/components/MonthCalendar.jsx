import { useLang, useText } from '@shared/i18n.js'
import { dayKey, monthGrid, todayKey } from '../calendar.js'
import { moods } from '../moods.js'
import { TEXT } from '../text.js'

const MonthCalendar = ({ entries, month, selected, onSelect, onMove }) => {
  const t = useText(TEXT)
  const lang = useLang() === 'hu' ? 'hu-HU' : 'en-GB'
  const { year, index } = month
  const weekdays = Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(lang, { weekday: 'short' }).format(new Date(2024, 0, 1 + i)))
  const title = new Intl.DateTimeFormat(lang, { month: 'long', year: 'numeric' }).format(new Date(year, index, 1))

  return (
    <section className="mood__card">
      <div className="mood__nav">
        <button type="button" className="mood__button mood__button--ghost" aria-label={t.prev} onClick={() => onMove(-1)}>
          ‹
        </button>
        <span className="mood__month">{title}</span>
        <button type="button" className="mood__button mood__button--ghost" aria-label={t.next} onClick={() => onMove(1)}>
          ›
        </button>
      </div>
      <div className="mood__calendar">
        {weekdays.map((name) => (
          <span key={name} className="mood__weekday">
            {name}
          </span>
        ))}
        {monthGrid(year, index).map((day, i) => {
          if (day === null) return <span key={`empty-${i}`} className="mood__empty-day" />
          const key = dayKey(year, index, day)
          const mood = moods.find((item) => item.value === entries[key]?.mood)
          const classes = ['mood__day', mood && 'is-logged', key === selected && 'is-selected', key === todayKey() && 'is-today'].filter(Boolean).join(' ')
          return (
            <button key={key} type="button" className={classes} style={mood && { background: mood.color }} aria-pressed={key === selected} onClick={() => onSelect(key)}>
              {day}
            </button>
          )
        })}
      </div>
    </section>
  )
}

export default MonthCalendar

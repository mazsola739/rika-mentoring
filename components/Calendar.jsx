import { useLang, useText } from '@shared/i18n.js'
import { dateKey, monthGrid } from '../dates.js'
import { TEXT } from '../text.js'

// A month grid. `isOpen(key)` says whether a day can be chosen; `month` is { year, month } of the page shown.
const Calendar = ({ month, onMonth, value, onChange, isOpen }) => {
  const t = useText(TEXT)
  const lang = useLang()
  const locale = lang === 'hu' ? 'hu-HU' : 'en-GB'
  const today = dateKey(new Date())
  const first = new Date(month.year, month.month, 1)
  const step = (by) => {
    const next = new Date(month.year, month.month + by, 1)
    onMonth({ year: next.getFullYear(), month: next.getMonth() })
  }
  // 2024-01-01 was a Monday: seven days from it give the weekday names, Monday first.
  const weekdays = Array.from({ length: 7 }, (_, index) => new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(new Date(2024, 0, 1 + index)))

  return (
    <div className="bk__calendar">
      <div className="bk__calendar-head">
        <button type="button" className="bk__button bk__button--ghost bk__button--small" aria-label={t.prev} onClick={() => step(-1)}>
          ‹
        </button>
        <span aria-live="polite">{new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(first)}</span>
        <button type="button" className="bk__button bk__button--ghost bk__button--small" aria-label={t.next} onClick={() => step(1)}>
          ›
        </button>
      </div>
      <div className="bk__grid">
        {weekdays.map((name) => (
          <span key={name} className="bk__weekday">
            {name}
          </span>
        ))}
        {monthGrid(month.year, month.month).map((day, index) => {
          if (!day) return <span key={index} />
          const key = dateKey(day)
          const classes = ['bk__day', key === today && 'is-today', key === value && 'is-selected'].filter(Boolean).join(' ')
          return (
            <button key={key} type="button" className={classes} disabled={!isOpen(key)} aria-pressed={key === value} onClick={() => onChange(key)}>
              {day.getDate()}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default Calendar

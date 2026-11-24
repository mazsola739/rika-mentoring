import { moodOf } from './moods.js'
import { tx } from './text.js'

// A saved day, read-only: what the calendar opens when you click a day with an entry.
const DayDetails = ({ entry, fmt, lang, t, onEdit, onDelete }) => {
  const mood = moodOf(entry.mood)
  const note = tx(entry.note, lang)
  const sleep = typeof entry.sleep === 'number' ? t.hours(fmt.hours(entry.sleep)) : t.notLogged
  const exercise = typeof entry.exercise === 'boolean' ? (entry.exercise ? t.yes : t.no) : t.notLogged

  return (
    <div className="md-details">
      <p className="md-details__mood" style={{ '--md-color': mood.color, '--md-ink': mood.ink }}>
        <span className="md-details__emoji" aria-hidden="true">
          {mood.emoji}
        </span>
        <strong>{t.moods[mood.value - 1]}</strong>
      </p>

      <dl className="md-details__list">
        <div>
          <dt>{t.note}</dt>
          <dd className={note ? undefined : 'md-muted'}>{note || t.noNote}</dd>
        </div>
        <div>
          <dt>{t.sleepShort}</dt>
          <dd>{sleep}</dd>
        </div>
        <div>
          <dt>{t.exerciseShort}</dt>
          <dd>{exercise}</dd>
        </div>
      </dl>

      {entry.updatedAt && <p className="md-muted">{t.lastSaved(fmt.dateTime(entry.updatedAt))}</p>}

      <div className="md-row">
        <button type="button" className="btn" onClick={onEdit}>
          {t.edit}
        </button>
        <button type="button" className="btn btn--ghost" onClick={onDelete}>
          {t.delete}
        </button>
      </div>
    </div>
  )
}

export default DayDetails

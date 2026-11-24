import { useEffect, useRef, useState } from 'react'
import DayDetails from './DayDetails.jsx'
import DayEditor from './DayEditor.jsx'

const TITLE_ID = 'md-day-title'
const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1)

// The selected day: its details when it has an entry, the form when it has none (or while editing).
// The parent gives it key={date}, so picking another day starts fresh: no effect is needed to reset it.
const DayPanel = ({ date, entry, isToday, fmt, lang, t, onSave, onDelete, onToday }) => {
  const [editing, setEditing] = useState(!entry)
  const [status, setStatus] = useState(null) // 'saved' | 'deleted'
  const titleRef = useRef(null)
  const moveFocus = useRef(false)

  // After Save, Edit, Cancel or Delete the content changes under the keyboard user,
  // so focus goes to the heading: a screen reader reads where they are now.
  useEffect(() => {
    if (!moveFocus.current) return
    moveFocus.current = false
    titleRef.current?.focus()
  }, [editing, status])

  const show = (nextEditing, nextStatus = null) => {
    moveFocus.current = true
    setEditing(nextEditing)
    setStatus(nextStatus)
  }

  const save = (newEntry) => {
    onSave(date, newEntry)
    show(false, 'saved')
  }

  const remove = () => {
    onDelete(date)
    show(true, 'deleted')
  }

  // Also the form when the entry was deleted from elsewhere ("Delete all entries").
  const showForm = editing || !entry
  const longDate = fmt.longDate(date)
  let title = isToday ? t.todayTitle(longDate) : capitalize(longDate)
  if (showForm) title = isToday ? t.todayQuestion : t.dayQuestion(longDate)

  return (
    <section className="md-card md-day-panel" aria-labelledby={TITLE_ID}>
      <div className="md-day-panel__head">
        <h3 id={TITLE_ID} ref={titleRef} tabIndex={-1}>
          {title}
        </h3>
        {!isToday && (
          <button type="button" className="md-link" onClick={onToday}>
            {t.backToToday}
          </button>
        )}
      </div>

      {showForm ? (
        <DayEditor
          entry={entry}
          lang={lang}
          t={t}
          titleId={TITLE_ID}
          onSave={save}
          onCancel={entry ? () => show(false) : undefined}
        />
      ) : (
        <DayDetails entry={entry} fmt={fmt} lang={lang} t={t} onEdit={() => show(true)} onDelete={remove} />
      )}

      <p className="md-day-panel__status" role="status">
        {status && t[status]}
      </p>
    </section>
  )
}

export default DayPanel

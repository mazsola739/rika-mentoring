import { useLang, useText } from '@shared/i18n.js'
import { dueStatus, formatDue } from './dates.js'
import { CalendarIcon } from './icons.jsx'
import { TEXT } from './text.js'

// The due date of a card. A card in Done is finished, so it is never overdue.
const DueDate = ({ due, done }) => {
  const lang = useLang()
  const t = useText(TEXT)
  const status = done ? 'done' : dueStatus(due)

  return (
    <span className={`kb-due kb-due--${status}`}>
      <CalendarIcon />
      <span className="visually-hidden">{t.due.label}: </span>
      {t.due[status](formatDue(due, lang))}
    </span>
  )
}

export default DueDate

import { useLang, useText } from '@shared/i18n.js'
import { formatDate } from './dates.js'
import { EditIcon } from './icons.jsx'
import InterviewBadge from './InterviewBadge.jsx'
import StatusSelect from './StatusSelect.jsx'
import { TEXT } from './text.js'

// The simple view: one row per application with its company, role, date and status.
const ApplicationList = ({ jobs, now, colorOf, onMove, onEdit }) => {
  const lang = useLang()
  const t = useText(TEXT)

  return (
    <ul className="jt-list">
      {jobs.map((job) => (
        <li key={job.id} className="jt-row" style={{ '--jt-col': colorOf(job.status) }}>
          <span className="jt-col__dot" aria-hidden="true" />
          <div className="jt-row__main">
            <strong>{job.company}</strong>
            <span>{job.role}</span>
            <InterviewBadge job={job} now={now} />
          </div>
          <span className="jt-row__date">
            <span className="visually-hidden">{t.appliedOn}: </span>
            {formatDate(job.applied, lang)}
          </span>
          <StatusSelect job={job} onMove={onMove} />
          <button
            type="button"
            className="jt-icon-btn"
            aria-label={t.edit(job.company)}
            title={t.edit(job.company)}
            onClick={() => onEdit(job)}
          >
            <EditIcon />
          </button>
        </li>
      ))}
    </ul>
  )
}

export default ApplicationList

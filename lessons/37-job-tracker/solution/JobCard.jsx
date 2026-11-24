import { useLang, useText } from '@shared/i18n.js'
import { formatDate } from './dates.js'
import { localize } from './jobs.js'
import { EditIcon, GripIcon } from './icons.jsx'
import InterviewBadge from './InterviewBadge.jsx'
import { TEXT } from './text.js'

// One application on the board. It only shows things: moving it is the Board's job.
//   handleProps: what dnd-kit puts on the ⠿ handle (the keyboard starts a drag there)
//   preview: the copy that follows the pointer while dragging (no buttons, hidden from screen readers)
const JobCard = ({ job, now, resume, handleProps, onEdit, isDragging = false, preview = false }) => {
  const lang = useLang()
  const t = useText(TEXT)
  const headingId = preview ? undefined : `jt-card-${job.id}`
  const notes = localize(job.notes, lang)

  return (
    <article
      className={`jt-card${isDragging ? ' is-dragging' : ''}${preview ? ' is-preview' : ''}`}
      aria-labelledby={headingId}
      aria-hidden={preview || undefined}
    >
      <div className="jt-card__head">
        {preview ? (
          <span className="jt-handle">
            <GripIcon />
          </span>
        ) : (
          <button type="button" className="jt-handle" aria-label={t.board.handle(job.company)} {...handleProps}>
            <GripIcon />
          </button>
        )}
        <h4 id={headingId} className="jt-card__company">
          {job.company}
        </h4>
        {!preview && (
          <button
            type="button"
            className="jt-icon-btn"
            aria-label={t.edit(job.company)}
            title={t.edit(job.company)}
            onClick={() => onEdit(job)}
          >
            <EditIcon />
          </button>
        )}
      </div>
      <p className="jt-card__role">{job.role}</p>

      <dl className="jt-card__meta">
        <div>
          <dt>{t.appliedOn}</dt>
          <dd>{formatDate(job.applied, lang)}</dd>
        </div>
        {job.salary && (
          <div>
            <dt>{t.salary}</dt>
            <dd>{job.salary}</dd>
          </div>
        )}
        {resume && (
          <div>
            <dt>{t.resumeOnCard}</dt>
            <dd>{localize(resume.label, lang)}</dd>
          </div>
        )}
      </dl>

      <InterviewBadge job={job} now={now} />
      {notes && <p className="jt-card__notes">{notes}</p>}
    </article>
  )
}

export default JobCard

import { useDraggable } from '@dnd-kit/core'
import { daysUntil } from '../dates.js'
import { STATUSES } from '../seed.js'

const Card = ({ app, t, onUpdate, onRemove }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: app.id })
  const style = transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` } : undefined
  const left = app.interview ? daysUntil(app.interview) : null

  return (
    <li ref={setNodeRef} style={style} className={isDragging ? 'jobs__job is-dragging' : 'jobs__job'}>
      <div className="jobs__job-top">
        <button type="button" className="jobs__handle" aria-label={t.drag} {...listeners} {...attributes}>
          ⠿
        </button>
        <div>
          <strong>{app.company}</strong>
          <div className="jobs__role">{app.role}</div>
        </div>
        <button type="button" className="jobs__icon" aria-label={`${t.remove}: ${app.company}`} onClick={() => onRemove(app.id)}>
          ×
        </button>
      </div>
      <div className="jobs__meta">
        {t.appliedOn}: {app.applied}
      </div>
      {left !== null && left >= 0 && <div className="jobs__reminder">{t.interviewOn}: {t.inDays(left)}</div>}
      <label className="jobs__field">
        {t.changeStatus}
        <select className="jobs__input" value={app.status} onChange={(event) => onUpdate(app.id, { status: event.target.value })}>
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {t.status[status]}
            </option>
          ))}
        </select>
      </label>
      <label className="jobs__field">
        {t.interviewOn}
        <input className="jobs__input" type="date" value={app.interview} onChange={(event) => onUpdate(app.id, { interview: event.target.value })} />
      </label>
      <label className="jobs__field">
        {t.cv}
        <select className="jobs__input" value={app.cv} onChange={(event) => onUpdate(app.id, { cv: event.target.value })}>
          {['v1', 'v2', 'v3'].map((version) => (
            <option key={version} value={version}>
              {version}
            </option>
          ))}
        </select>
      </label>
    </li>
  )
}

export default Card

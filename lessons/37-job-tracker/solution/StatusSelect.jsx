import { useText } from '@shared/i18n.js'
import { STATUSES } from './jobs.js'
import { TEXT } from './text.js'

// The status of one application as a plain <select>: the list view uses it to move an application.
const StatusSelect = ({ job, onMove }) => {
  const t = useText(TEXT)
  return (
    <label className="jt-status">
      <span className="visually-hidden">{t.moveTo(job.company)}</span>
      <select className="jt-select" value={job.status} onChange={(e) => onMove(job.id, e.target.value)}>
        {STATUSES.map((status) => (
          <option key={status} value={status}>
            {t.statuses[status]}
          </option>
        ))}
      </select>
    </label>
  )
}

export default StatusSelect

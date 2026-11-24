import { useText } from '@shared/i18n.js'
import { BellIcon } from './icons.jsx'
import { TEXT } from './text.js'

// The page's own reminder: the interviews inside the reminder window. It works in every browser,
// so it is the fallback when notifications are blocked or not supported.
const ReminderBanner = ({ due }) => {
  const t = useText(TEXT).reminders
  if (due.length === 0) return null

  return (
    <section className="jt-banner" aria-labelledby="jt-banner-title">
      <BellIcon />
      <div>
        <h3 id="jt-banner-title">{t.bannerTitle}</h3>
        <ul>
          {due.map(({ job, when }) => (
            <li key={job.id}>
              <strong>{job.company}</strong> · {job.role} · {when}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default ReminderBanner

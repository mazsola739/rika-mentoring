import { useText } from '@shared/i18n.js'
import { BellIcon } from './icons.jsx'
import { REMIND_OPTIONS } from './useInterviewReminders.js'
import { TEXT } from './text.js'

// What the notification part says and offers, depending on the browser's answer.
const NotificationControls = ({ reminders }) => {
  const t = useText(TEXT).reminders

  if (!reminders.supported) return <p className="jt-muted">{t.unsupported}</p>
  if (reminders.permission === 'denied') return <p className="jt-muted">{t.denied}</p>
  if (reminders.failed) return <p className="jt-muted">{t.failed}</p>

  if (reminders.active) {
    return (
      <>
        <p className="jt-muted">{t.on}</p>
        <div className="jt-row-actions">
          <button type="button" className="btn btn--ghost" onClick={() => reminders.test(t.testTitle, t.testBody)}>
            {t.test}
          </button>
          <button type="button" className="jt-link" onClick={reminders.disable}>
            {t.disable}
          </button>
        </div>
      </>
    )
  }

  // Not asked yet (or switched off): explain first, ask only when the button is clicked.
  return (
    <>
      <p className="jt-muted">
        {reminders.notAnswered ? t.notAnswered : reminders.permission === 'granted' ? t.off : t.ask}
      </p>
      <div className="jt-row-actions">
        <button type="button" className="btn btn--ghost" onClick={reminders.enable}>
          <BellIcon />
          {t.enable}
        </button>
      </div>
    </>
  )
}

// upcoming: [{ job, when, due }], the interviews still ahead, soonest first.
const RemindersPanel = ({ upcoming, hours, onHours, reminders }) => {
  const t = useText(TEXT).reminders

  return (
    <section className="jt-section" aria-labelledby="jt-reminders-title">
      <h3 id="jt-reminders-title">{t.title}</h3>

      <label className="jt-inline-field">
        <span>{t.lead}</span>
        <select className="input" value={hours} onChange={(e) => onHours(Number(e.target.value))}>
          {REMIND_OPTIONS.map((n) => (
            <option key={n} value={n}>
              {t.option(n)}
            </option>
          ))}
        </select>
      </label>

      <h4 className="jt-subtitle">{t.upcoming}</h4>
      {upcoming.length ? (
        <ul className="jt-upcoming">
          {upcoming.map(({ job, when, due }) => (
            <li key={job.id} className={due ? 'is-due' : undefined}>
              <span>
                <strong>{job.company}</strong> · {job.role}
              </span>
              <span className="jt-upcoming__when">
                {when}
                {due && <span className="jt-due">{t.dueMark}</span>}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="jt-muted">{t.none}</p>
      )}

      <NotificationControls reminders={reminders} />
      <p className="jt-muted jt-small">{t.openOnly}</p>
    </section>
  )
}

export default RemindersPanel

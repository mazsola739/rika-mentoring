import { REMIND_OPTIONS } from './useReminders.js'

// What the notification part says and offers, depending on the browser's answer.
const NotificationControls = ({ reminders, remindDays, t }) => {
  const r = t.reminders

  if (!reminders.supported) return <p className="sb-muted">{r.unsupported}</p>
  if (reminders.permission === 'denied') return <p className="sb-muted">{r.denied}</p>
  if (reminders.fallback) return <p className="sb-muted">{r.failed}</p>

  if (reminders.active) {
    return (
      <>
        <p className="sb-muted">{r.on(remindDays)}</p>
        <div className="sb-row">
          <button type="button" className="btn btn--ghost" onClick={() => reminders.test(r.testTitle, r.testBody)}>
            {r.test}
          </button>
          <button type="button" className="sb-link" onClick={reminders.disable}>
            {r.disable}
          </button>
        </div>
      </>
    )
  }

  // Not asked yet (or switched off): explain first, ask only when the button is clicked.
  return (
    <>
      <p className="sb-muted">{reminders.notAnswered ? r.notAnswered : reminders.permission === 'granted' ? r.off : r.ask}</p>
      <button type="button" className="btn btn--ghost" onClick={reminders.enable}>
        <svg className="sb-bell" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15L6 16ZM10 20.5a2 2 0 0 0 4 0" />
        </svg>
        {r.enable}
      </button>
    </>
  )
}

const RemindersPanel = ({ upcoming, reminders, remindDays, onRemindDays, t }) => {
  const r = t.reminders

  return (
    <section className="sb-card sb-reminders" aria-labelledby="sb-reminders-title">
      <h3 id="sb-reminders-title">{r.title}</h3>

      <label className="sb-inline-field">
        <span>{r.daysBefore}</span>
        <select className="input" value={remindDays} onChange={(e) => onRemindDays(Number(e.target.value))}>
          {REMIND_OPTIONS.map((n) => (
            <option key={n} value={n}>
              {r.dayOption(n)}
            </option>
          ))}
        </select>
      </label>

      {upcoming.length ? (
        <>
          <p className="sb-muted">{r.soon(remindDays)}</p>
          <ul className="sb-upcoming">
            {upcoming.map((item) => (
              <li key={item.id}>
                <strong>{item.name}</strong>
                <span>{item.badge}</span>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="sb-muted">{r.none(remindDays)}</p>
      )}

      {/* aria-live: after the browser's question, screen readers hear the answer's result here. */}
      <div className="sb-notify" aria-live="polite">
        <NotificationControls reminders={reminders} remindDays={remindDays} t={t} />
      </div>
    </section>
  )
}

export default RemindersPanel

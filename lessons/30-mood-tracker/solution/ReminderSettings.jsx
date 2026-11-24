import { useState } from 'react'

// Turning the daily reminder on and off, its time, and what the browser allows.
const ReminderSettings = ({ reminder, t }) => {
  const r = t.reminder
  const { settings, permission } = reminder
  const [tested, setTested] = useState(null) // 'notification' | 'banner'

  let status = r.off
  if (settings.on && reminder.canNotify) status = r.onNotify(settings.time)
  else if (settings.on && permission === 'unsupported') status = r.onUnsupported(settings.time)
  else if (settings.on && permission === 'denied') status = r.onDenied(settings.time)
  else if (settings.on) status = r.onPage(settings.time)

  return (
    <section className="md-card md-reminder" aria-labelledby="md-reminder-title">
      <h3 id="md-reminder-title">{r.title}</h3>

      <div className="md-reminder__controls">
        <label className="md-switch">
          <input
            type="checkbox"
            role="switch"
            checked={settings.on}
            onChange={(e) => (e.target.checked ? reminder.turnOn() : reminder.turnOff())}
          />
          <span className="md-switch__track" aria-hidden="true" />
          <span>{r.toggle}</span>
        </label>
        <label className="field md-reminder__time">
          <span>{r.time}</span>
          <input
            type="time"
            className="input"
            value={settings.time}
            onChange={(e) => e.target.value && reminder.setTime(e.target.value)}
          />
        </label>
      </div>

      <p className="md-muted" aria-live="polite">
        {status}
      </p>

      <div className="md-row">
        {settings.on && permission === 'default' && (
          <button type="button" className="btn" onClick={reminder.turnOn}>
            {r.allow}
          </button>
        )}
        <button type="button" className="btn btn--ghost" onClick={() => setTested(reminder.test(r.testMessage))}>
          {r.test}
        </button>
        <p className="md-reminder__tested" role="status">
          {tested && r.tested[tested]}
        </p>
      </div>
      <p className="md-muted">{r.pageOpen}</p>
    </section>
  )
}

export default ReminderSettings

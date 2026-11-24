import { useState } from 'react'

// Notification settings: what it says and offers depends on the browser's answer (the permission).
const RemindersPanel = ({ reminders, t }) => {
  const r = t.reminders
  const [testResult, setTestResult] = useState('')

  const sendTest = async () => {
    const shown = await reminders.test(t.notify.testTitle, t.notify.testBody)
    setTestResult(shown ? r.testSent : r.testFailed)
  }

  let content
  if (!reminders.supported) {
    content = <p>{r.unsupported}</p>
  } else if (reminders.permission === 'denied') {
    content = <p>{r.denied}</p>
  } else if (reminders.active) {
    content = (
      <>
        <p>{r.on}</p>
        <div className="pc-row">
          <button type="button" className="btn btn--ghost" onClick={sendTest}>
            {r.test}
          </button>
          <button type="button" className="pc-link" onClick={reminders.disable}>
            {r.disable}
          </button>
        </div>
      </>
    )
  } else {
    // Explain first, ask only when the button is clicked: a permission prompt out of nowhere gets blocked.
    content = (
      <>
        <p>{r.intro}</p>
        <div className="pc-row">
          <button type="button" className="btn" onClick={reminders.enable}>
            <svg className="pc-bell" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15L6 16ZM10 20.5a2 2 0 0 0 4 0" />
            </svg>
            {r.enable}
          </button>
        </div>
      </>
    )
  }

  return (
    <section className="pc-card pc-panel" aria-labelledby="pc-reminders-title">
      <h3 id="pc-reminders-title">{r.title}</h3>
      {content}
      <p className="pc-panel__status" role="status">
        {reminders.active ? testResult : ''}
      </p>
      <p className="pc-panel__note">{r.note}</p>
    </section>
  )
}

export default RemindersPanel

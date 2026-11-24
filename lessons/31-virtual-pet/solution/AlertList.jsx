import { useEffect } from 'react'

const AUTO_HIDE = 8000

// One message. It closes itself after a while; the cleanup cancels the timer if it was closed earlier.
const Alert = ({ id, text, onDismiss, closeLabel }) => {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(id), AUTO_HIDE)
    return () => clearTimeout(timer)
  }, [id, onDismiss])

  return (
    <li className="vp-alert">
      <span>{text}</span>
      <button type="button" className="vp-alert__close" onClick={() => onDismiss(id)} aria-label={closeLabel}>
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
          <path d="M4 4 L12 12 M12 4 L4 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
    </li>
  )
}

// The fallback of the notifications: the same messages, on the page.
// The live region is always there, so screen readers announce every new message.
const AlertList = ({ messages, onDismiss, t }) => {
  return (
    <ul className="vp-alerts" aria-live="polite" aria-label={t.alertsLabel}>
      {messages.map((m) => (
        <Alert key={m.id} id={m.id} text={m.text} onDismiss={onDismiss} closeLabel={t.closeAlert} />
      ))}
    </ul>
  )
}

export default AlertList

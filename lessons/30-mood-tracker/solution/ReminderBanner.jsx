// The fallback reminder on the page itself, for when the browser cannot show a notification.
// role="alert" makes screen readers announce it as soon as it appears.
const ReminderBanner = ({ t, onLog, onClose }) => {
  const r = t.reminder
  return (
    <div className="md-banner" role="alert">
      <span className="md-banner__icon" aria-hidden="true">
        🔔
      </span>
      <div className="md-banner__text">
        <strong>{r.bannerTitle}</strong>
        <span>{r.bannerBody}</span>
      </div>
      <div className="md-row">
        <button type="button" className="btn" onClick={onLog}>
          {r.logNow}
        </button>
        <button type="button" className="md-link" onClick={onClose}>
          {r.later}
        </button>
      </div>
    </div>
  )
}

export default ReminderBanner

// Turning the browser notifications on and off. What it shows depends on the permission:
// not supported, blocked ('denied'), allowed and on, or not asked yet / off.
const NotificationPanel = ({ notifications, petName, t }) => {
  const n = t.notifications
  const { supported, permission, active } = notifications

  let body
  if (!supported) body = <p className="vp-muted">{n.unsupported}</p>
  else if (permission === 'denied') body = <p className="vp-muted">{n.denied}</p>
  else if (active) {
    body = (
      <>
        <p className="vp-muted">
          {n.on} {n.pageOnly}
        </p>
        <div className="vp-row">
          <button type="button" className="btn btn--ghost" onClick={() => notifications.sendTest(petName, n.testBody(petName))}>
            {n.test}
          </button>
          <button type="button" className="btn btn--ghost" onClick={notifications.turnOff}>
            {n.turnOff}
          </button>
        </div>
      </>
    )
  } else {
    body = (
      <>
        <p className="vp-muted">{n.off}</p>
        <div className="vp-row">
          <button type="button" className="btn" onClick={notifications.turnOn}>
            {n.turnOn}
          </button>
        </div>
      </>
    )
  }

  return (
    <section className="vp-card" aria-labelledby="vp-notifications-title">
      <h4 id="vp-notifications-title">{n.title}</h4>
      {body}
    </section>
  )
}

export default NotificationPanel

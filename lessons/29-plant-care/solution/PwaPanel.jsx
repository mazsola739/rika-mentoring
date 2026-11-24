// The PWA part: installing the app (web app manifest) and offline mode (service worker).
const PwaPanel = ({ install, offline, t }) => {
  const p = t.pwa
  const busy = offline.status === 'checking' || offline.status === 'starting'

  let installPart
  if (install.installed) installPart = <p>{p.installed}</p>
  else if (install.canInstall)
    installPart = (
      <>
        <p>{p.canInstall}</p>
        <div className="pc-row">
          <button type="button" className="btn" onClick={install.install}>
            {p.install}
          </button>
        </div>
      </>
    )
  else installPart = <p>{p.installHint}</p>

  return (
    <section className="pc-card pc-panel" aria-labelledby="pc-pwa-title">
      <h3 id="pc-pwa-title">{p.title}</h3>

      <div className="pc-panel__part">
        <h4>{p.installTitle}</h4>
        {installPart}
      </div>

      <div className="pc-panel__part">
        <h4>{p.offlineTitle}</h4>
        <p role="status">
          {offline.status === 'off' && offline.failed ? p.failed : p[offline.status]}
        </p>
        {offline.status !== 'unsupported' && (
          <div className="pc-row">
            {offline.status === 'on' ? (
              <button type="button" className="btn btn--ghost" onClick={offline.disable}>
                {p.turnOff}
              </button>
            ) : (
              <button type="button" className="btn" onClick={offline.enable} disabled={busy}>
                {p.turnOn}
              </button>
            )}
          </div>
        )}
        <p className="pc-panel__note">{p.devtools}</p>
      </div>
    </section>
  )
}

export default PwaPanel

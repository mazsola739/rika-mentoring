import { useEffect, useRef, useState } from 'react'
import { useText } from '@shared/i18n.js'
import { TEXT } from '../text.js'
import { CLIENTS, USER } from './catalog.js'

// The pretend music service's own login page: part of the service, not of the app.
// A real service shows it on its own website (the app sends the browser there and gets it back
// through the redirect URI); this site has no other website, so the page opens as a modal dialog.
// Only addresses connect it to the app: it reads the login URL and answers with a redirect URL.
const ConsentScreen = ({ url, onRedirect, onClose }) => {
  const t = useText(TEXT).consent
  const dialogRef = useRef(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const address = new URL(url)
  const params = Object.fromEntries(address.searchParams)
  const appName = CLIENTS[params.client_id]?.name ?? params.client_id
  const scopes = (params.scope ?? '').split(' ').filter(Boolean)

  // showModal() puts the dialog on top, keeps the focus inside and closes it with Escape.
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog.open) dialog.showModal()
    return () => dialog.close()
  }, [])

  // The service's server decides where the browser goes next: back to the app, with a code or an error.
  const answer = async (approved) => {
    setBusy(true)
    setError(null)
    try {
      const res = await fetch('/api/oauth/authorize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...params, approved }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.location) throw new Error(data.error ?? `HTTP ${res.status}`)
      onRedirect(data.location)
    } catch (err) {
      setBusy(false)
      if (approved) setError(err.message)
      else onClose()
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="wa-consent"
      aria-labelledby="wa-consent-title"
      onCancel={(event) => {
        event.preventDefault() // Escape: answer "Cancel" instead of just hiding the page
        if (!busy) answer(false)
      }}
    >
      <p className="wa-consent__address">
        <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false">
          <path d="M7 10V7a5 5 0 0 1 10 0v3h1v11H6V10zm2 0h6V7a3 3 0 0 0-6 0z" fill="currentColor" />
        </svg>
        <span className="visually-hidden">{t.address}: </span>
        <span className="wa-consent__url">
          {address.host}
          {address.pathname}?…
        </span>
      </p>

      <div className="wa-consent__body">
        <p className="wa-consent__brand">
          <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true" focusable="false">
            <circle cx="16" cy="16" r="15" fill="currentColor" />
            <circle cx="16" cy="16" r="10.5" fill="none" stroke="#fff" strokeOpacity="0.35" />
            <circle cx="16" cy="16" r="7" fill="none" stroke="#fff" strokeOpacity="0.35" />
            <circle cx="16" cy="16" r="3.2" fill="#fff" />
          </svg>
          Rika Music
        </p>

        <h2 id="wa-consent-title">{t.title(appName)}</h2>

        <div className="wa-consent__account">
          <span className="wa-consent__avatar" aria-hidden="true">
            {USER.displayName
              .split(' ')
              .map((word) => word[0])
              .join('')}
          </span>
          <p>
            {t.account} <strong>{USER.displayName}</strong>
            <small>
              {USER.email} · {t.demoAccount}
            </small>
          </p>
        </div>

        <p className="wa-consent__lead">{t.wants(appName)}</p>
        <ul className="wa-consent__scopes">
          {scopes.map((scope) => (
            <li key={scope}>{t.scopes[scope] ?? scope}</li>
          ))}
        </ul>
        <p className="wa-consent__small">{t.password}</p>

        {error && (
          <p className="wa-consent__error" role="alert">
            {t.error(error)}
          </p>
        )}

        <div className="wa-consent__actions">
          <button type="button" className="btn btn--ghost" onClick={() => answer(false)} disabled={busy}>
            {t.cancel}
          </button>
          <button type="button" className="btn" onClick={() => answer(true)} disabled={busy}>
            {busy ? t.sending : error ? t.retry : t.allow}
          </button>
        </div>

        <details className="wa-consent__params">
          <summary>{t.sent}</summary>
          <dl>
            {Object.entries(params).map(([key, value]) => (
              <div key={key}>
                <dt>{key}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </details>

        <p className="wa-consent__note">{t.pretend}</p>
      </div>
    </dialog>
  )
}

export default ConsentScreen

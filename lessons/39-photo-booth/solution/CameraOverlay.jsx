import { useText } from '@shared/i18n.js'
import { TEXT } from './text.js'

const CameraIcon = () => (
  <svg className="pb-overlay__icon" viewBox="0 0 24 24" width="40" height="40" aria-hidden="true">
    <path d="M4 8h3l2-3h6l2 3h3v11H4z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    <circle cx="12" cy="13" r="3.6" fill="none" stroke="currentColor" strokeWidth="1.8" />
  </svg>
)

// What covers the preview until the camera is live: the start button, the wait for the
// permission, or a friendly message when there is no camera or it is blocked.
const CameraOverlay = ({ camera }) => {
  const t = useText(TEXT)
  if (camera.status === 'live') return null

  if (camera.status === 'requesting') {
    return (
      <div className="pb-overlay" role="status">
        <span className="pb-spinner" aria-hidden="true" />
        <h3>{t.requesting.title}</h3>
        <p>{t.requesting.text}</p>
      </div>
    )
  }

  // The browser may already know that the camera is blocked, even before we ask.
  const errorKey = camera.status === 'error' ? camera.error : camera.permission === 'denied' ? 'denied' : null
  if (errorKey) {
    const canRetry = errorKey !== 'insecure' && errorKey !== 'unsupported'
    return (
      <div className="pb-overlay" role="alert">
        <h3>{t.errorTitle}</h3>
        <p>{t.errors[errorKey] ?? t.errors.unknown}</p>
        {canRetry && (
          <button type="button" className="btn" onClick={camera.start}>
            {t.retry}
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="pb-overlay">
      <CameraIcon />
      <h3>{t.intro.title}</h3>
      <p>{t.intro.text}</p>
      <button type="button" className="btn" onClick={camera.start}>
        {t.intro.button}
      </button>
    </div>
  )
}

export default CameraOverlay

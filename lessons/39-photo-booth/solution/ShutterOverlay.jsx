import { useText } from '@shared/i18n.js'
import { TEXT } from './text.js'

// On top of the preview while shooting: the countdown number, which shot it is, the
// recording badge and the white flash. Screen readers hear the countdown.
const ShutterOverlay = ({ shutter, total, recording }) => {
  const t = useText(TEXT)
  const { busy, count, shot, flash } = shutter

  return (
    <>
      {count !== null && (
        // A new key restarts the CSS animation for every number.
        <div key={`${shot}-${count}`} className="pb-count" aria-hidden="true">
          {count}
        </div>
      )}
      {busy && total > 1 && <span className="pb-badge">{t.shotOf(shot, total)}</span>}
      {recording && <span className="pb-badge pb-badge--rec">{t.recording}</span>}
      {flash > 0 && <span key={flash} className="pb-flash" aria-hidden="true" />}
      <p className="visually-hidden" aria-live="assertive">
        {count !== null ? t.countdown(count) : recording ? t.smile : ''}
      </p>
    </>
  )
}

export default ShutterOverlay

import { useText } from '@shared/i18n.js'
import { TEXT } from './text.js'

// The message at the top when the page was opened with a share link.
const SharedBoardNotice = ({ shared, onAccept }) => {
  const t = useText(TEXT)
  if (shared.status === 'none') return null

  return (
    <div className={`mb-notice${shared.status === 'broken' ? ' is-error' : ''}`} role="status">
      {shared.status === 'loading' && <p>{t.sharedLoading}</p>}
      {shared.status === 'broken' && (
        <>
          <p>{t.sharedBroken}</p>
          <button type="button" className="btn btn--ghost mb-small" onClick={shared.clear}>
            {t.ok}
          </button>
        </>
      )}
      {shared.status === 'ready' && (
        <>
          <p>{t.sharedReady(shared.board.name || t.sharedName, shared.board.items.length)}</p>
          <span className="mb-row">
            <button type="button" className="btn mb-small" onClick={() => onAccept(shared.board)}>
              {t.sharedAccept}
            </button>
            <button type="button" className="btn btn--ghost mb-small" onClick={shared.clear}>
              {t.sharedDismiss}
            </button>
          </span>
        </>
      )}
    </div>
  )
}

export default SharedBoardNotice

import { useId } from 'react'
import { useText } from '@shared/i18n.js'
import { TEXT } from './text.js'

// The same page in a new tab, always on the Solution tab.
const sameDrawingUrl = () => {
  const url = new URL(window.location.href)
  url.searchParams.set('view', 'solution')
  url.hash = ''
  return url.href
}

// Who else is drawing: the other tabs of this browser that have the page open.
const LivePanel = ({ supported, peerCount, someoneDrawing }) => {
  const t = useText(TEXT)
  const titleId = useId()
  const live = peerCount > 0

  return (
    <section className="dr-panel" aria-labelledby={titleId}>
      <h3 id={titleId} className="dr-panel__title">
        <span className={`dr-live__dot${live ? ' is-live' : ''}`} aria-hidden="true" />
        {t.together}
      </h3>
      <p className="dr-live__status" aria-live="polite">
        {!supported ? t.unsupported : live ? t.liveWith(peerCount) : t.alone}
      </p>
      <p className="dr-live__drawing">{live && someoneDrawing ? t.someoneDrawing : ''}</p>
      {supported && (
        <a className="btn btn--ghost dr-live__open" href={sameDrawingUrl()} target="_blank" rel="noopener">
          {t.openTab}
          <span className="visually-hidden"> ({t.newTab})</span>
        </a>
      )}
      <p className="dr-live__note">{t.liveNote}</p>
    </section>
  )
}

export default LivePanel

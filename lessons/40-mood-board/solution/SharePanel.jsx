import { useEffect, useState } from 'react'
import { useLang, useText } from '@shared/i18n.js'
import { TEXT } from './text.js'
import { SAFE_LENGTH, boardForSharing, encodeBoard, shareUrl } from './share.js'

// The share link of the open board. It is made again after every change while the panel is open.
const SharePanel = ({ id, board, onClose }) => {
  const t = useText(TEXT)
  const lang = useLang()
  const [link, setLink] = useState(null) // { url, leftOut }
  const [copyStatus, setCopyStatus] = useState('')

  useEffect(() => {
    let ignore = false // compressing is asynchronous: a newer board may arrive before it is done
    const { data, leftOut } = boardForSharing(board, lang)
    encodeBoard(data).then((code) => {
      if (ignore) return
      setLink({ url: shareUrl(code), leftOut })
      setCopyStatus('') // "Link copied" was about the old link
    })
    return () => {
      ignore = true
    }
  }, [board, lang])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link.url)
      setCopyStatus(t.copied)
    } catch {
      // No clipboard access (an old browser or a denied permission): let the visitor copy it by hand.
      document.getElementById(`${id}-link`)?.select()
      setCopyStatus(t.copyFailed)
    }
  }

  const length = link?.url.length ?? 0
  const tooLong = length > SAFE_LENGTH

  return (
    <section id={id} className="mb-section mb-share" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="mb-section__title">
        {t.shareTitle}
      </h2>
      <p className="mb-section__note">{t.shareExplain}</p>

      {!link ? (
        <p className="mb-status">{t.makingLink}</p>
      ) : (
        <>
          <label className="field">
            <span>{t.shareLinkLabel}</span>
            <input id={`${id}-link`} className="input mb-share__link" readOnly value={link.url} onFocus={(e) => e.target.select()} />
          </label>
          <div className="mb-row">
            <button type="button" className="btn" onClick={copy}>
              {t.copy}
            </button>
            <a className="btn btn--ghost" href={link.url} target="_blank" rel="noopener noreferrer">
              {t.openInNewTab}
              <span className="visually-hidden"> ({t.newTab})</span>
            </a>
          </div>
          <p className="mb-status" aria-live="polite">
            {copyStatus}
          </p>

          <div className={`mb-length${tooLong ? ' is-long' : ''}`}>
            <p className="mb-length__label">{t.linkLength(length, SAFE_LENGTH)}</p>
            <div className="mb-length__bar" aria-hidden="true">
              <span style={{ width: `${Math.min(100, (length / SAFE_LENGTH) * 100)}%` }} />
            </div>
            <p className="mb-length__note">{tooLong ? t.linkTooLong : t.linkFits}</p>
          </div>
          {link.leftOut > 0 && <p className="mb-section__note">{t.leftOut(link.leftOut)}</p>}
        </>
      )}

      <button type="button" className="btn btn--ghost mb-small mb-share__close" onClick={onClose}>
        {t.close}
      </button>
    </section>
  )
}

export default SharePanel

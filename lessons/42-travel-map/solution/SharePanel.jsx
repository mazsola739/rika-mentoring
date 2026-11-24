import { useEffect, useMemo, useRef, useState } from 'react'
import { useLang, useText } from '@shared/i18n.js'
import { shareUrl } from './shareLink.js'
import { TEXT } from './text.js'

// The share link of your map, ready to copy. The link changes with every edit of the places;
// useMemo builds it again only when the places or the language change.
const SharePanel = ({ id, places, onClose }) => {
  const lang = useLang()
  const s = useText(TEXT).sharePanel
  const url = useMemo(() => shareUrl(places, lang), [places, lang])
  const inputRef = useRef(null)
  const [copy, setCopy] = useState(null) // { url, ok }: the last copy attempt

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopy({ url, ok: true })
    } catch {
      // No clipboard access (an old browser or a blocked permission): select the text for Ctrl+C instead.
      inputRef.current?.select()
      setCopy({ url, ok: false })
    }
  }

  // The message belongs to the link it was about; after an edit the link is a new one.
  const message = copy?.url === url ? (copy.ok ? s.copied : s.copyFailed) : ''

  return (
    <section id={id} className="tm-share" aria-labelledby="tm-share-title">
      <div className="tm-share__head">
        <h3 id="tm-share-title">{s.title}</h3>
        <button type="button" className="tm-icon-btn" aria-label={s.close} title={s.close} onClick={onClose}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
            <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      <p className="tm-share__intro">{s.intro(places.length)}</p>
      <label className="field">
        <span>
          {s.link} <small>({s.length(url.length)})</small>
        </span>
        <input ref={inputRef} className="input tm-share__url" readOnly value={url} onFocus={(e) => e.target.select()} />
      </label>
      <div className="tm-share__actions">
        <button type="button" className="btn" onClick={copyLink}>
          {s.copy}
        </button>
        <a className="tm-link" href={url} target="_blank" rel="noopener noreferrer">
          {s.open}
        </a>
      </div>
      <p className="tm-share__message" aria-live="polite">
        {message}
      </p>
    </section>
  )
}

export default SharePanel

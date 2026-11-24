import { useEffect, useId, useRef, useState } from 'react'
import { useText } from '@shared/i18n.js'
import { TEXT } from './text.js'
import { readPixels } from './image.js'
import { backgroundColor, removeBackground } from './removeBackground.js'

// Shows the photo next to a canvas with its background removed, and a tolerance slider.
// "Use cut-out" hands back the canvas as an image with transparency.
const BackgroundRemover = ({ src, initialTolerance = 20, onApply, onCancel }) => {
  const t = useText(TEXT)
  const r = t.remover
  const id = useId()
  const canvasRef = useRef(null)
  const [pixels, setPixels] = useState(null) // the original photo's ImageData
  const [failed, setFailed] = useState(false)
  const [tolerance, setTolerance] = useState(initialTolerance)
  const [clearedShare, setClearedShare] = useState(0)

  // 1. Read the photo's pixels once (and again only if the photo changes).
  useEffect(() => {
    let cancelled = false
    setPixels(null)
    readPixels(src)
      .then((data) => !cancelled && setPixels(data))
      .catch(() => !cancelled && setFailed(true))
    return () => {
      cancelled = true
    }
  }, [src])

  // 2. Every time the tolerance changes, compute the cut-out and draw it into the canvas.
  useEffect(() => {
    if (!pixels) return
    const canvas = canvasRef.current
    canvas.width = pixels.width
    canvas.height = pixels.height
    const { image, clearedShare } = removeBackground(pixels, tolerance)
    canvas.getContext('2d').putImageData(image, 0, 0)
    setClearedShare(clearedShare)
  }, [pixels, tolerance])

  // WebP keeps transparency and stays small; a browser that cannot write WebP gives PNG instead.
  const apply = () => onApply(canvasRef.current.toDataURL('image/webp', 0.9), tolerance)

  const bg = pixels ? `rgb(${backgroundColor(pixels).join(' ')})` : null
  const percent = new Intl.NumberFormat(t.locale, { style: 'percent' })

  return (
    <section className="wr-remover" aria-labelledby={`${id}-title`}>
      <h4 id={`${id}-title`} className="wr-remover__title">
        {r.title}
      </h4>
      <p className="wr-hint">{r.hint}</p>

      <div className="wr-remover__compare">
        <figure>
          <img src={src} alt={r.original} />
          <figcaption>{r.original}</figcaption>
        </figure>
        <figure>
          <canvas ref={canvasRef} className="wr-checker" role="img" aria-label={r.result} />
          <figcaption>{r.result}</figcaption>
        </figure>
      </div>

      {failed ? (
        <p className="wr-hint is-error" role="alert">
          {r.failed}
        </p>
      ) : (
        <>
          <p className="wr-remover__bg">
            {r.background}
            <span className="wr-dot wr-dot--big" style={{ background: bg ?? 'transparent' }} aria-hidden="true" />
            <code>{bg ?? '…'}</code>
          </p>
          <label className="field">
            <span>
              {r.tolerance}: {tolerance}%
            </span>
            <input
              type="range"
              min="1"
              max="60"
              value={tolerance}
              onChange={(e) => setTolerance(Number(e.target.value))}
              aria-describedby={`${id}-share`}
            />
          </label>
          <p id={`${id}-share`} className="wr-hint">
            {r.cleared(percent.format(clearedShare))}
          </p>
        </>
      )}

      <div className="wr-actions">
        <button type="button" className="btn" onClick={apply} disabled={!pixels}>
          {r.apply}
        </button>
        <button type="button" className="btn btn--ghost" onClick={onCancel}>
          {r.cancel}
        </button>
      </div>
    </section>
  )
}

export default BackgroundRemover

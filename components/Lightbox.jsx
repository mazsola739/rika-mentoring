import { useEffect, useRef, useState } from 'react'
import { useText } from '@shared/i18n.js'
import { TEXT } from '../text.js'

const SLIDE_MS = 3000

function Lightbox({ image, position, total, onStep, onClose }) {
  const t = useText(TEXT)
  const dialogRef = useRef(null)
  const [playing, setPlaying] = useState(false)

  // Open as a modal dialog once. (React's development mode runs effects twice, hence the check.)
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog.open) dialog.showModal()
  }, [])

  // Arrow keys step through the pictures.
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'ArrowRight') onStep(1)
      if (event.key === 'ArrowLeft') onStep(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onStep])

  // The slideshow: while playing, go on every few seconds. The cleanup stops the timer.
  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => onStep(1), SLIDE_MS)
    return () => clearInterval(id)
  }, [playing, onStep])

  return (
    <dialog
      ref={dialogRef}
      className="gallery__dialog"
      aria-label={image.title}
      onClose={onClose}
      onClick={(event) => event.target === dialogRef.current && dialogRef.current.close()}
    >
      <figure className="gallery__figure">
        <img src={image.src} alt={image.title} />
        <figcaption className="gallery__caption">
          <span>{image.title}</span>
          <span>{t.count(position, total)}</span>
        </figcaption>
      </figure>
      <div className="gallery__controls">
        <button type="button" className="gallery__button gallery__button--ghost" onClick={() => onStep(-1)}>
          {t.prev}
        </button>
        <button type="button" className="gallery__button gallery__button--ghost" onClick={() => setPlaying(!playing)}>
          {playing ? t.pause : t.play}
        </button>
        <button type="button" className="gallery__button gallery__button--ghost" onClick={() => onStep(1)}>
          {t.next}
        </button>
        <button type="button" className="gallery__button" onClick={() => dialogRef.current.close()}>
          {t.close}
        </button>
      </div>
    </dialog>
  )
}

export default Lightbox

import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import { TEXT } from './text.js'
import { downscaleImage } from './image.js'

// The photo part of the item form: choose (or drop) a file, which is resized right away.
// photo is the resized photo, cutout the same photo without its background (or null).
// status ('idle' | 'processing' | 'notImage' | 'readFailed') lives in the form, so it can wait for the photo.
const PhotoField = ({ photo, cutout, status, setStatus, onPhoto, onRemoveBackground, onRestoreBackground }) => {
  const t = useText(TEXT)
  const f = t.form
  const [dragging, setDragging] = useState(false)

  const handleFile = async (file) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setStatus('notImage')
      return
    }
    setStatus('processing')
    try {
      onPhoto(await downscaleImage(file, 400))
      setStatus('idle')
    } catch {
      setStatus('readFailed')
    }
  }

  const pick = (event) => {
    handleFile(event.target.files?.[0])
    event.target.value = '' // so choosing the same file again still fires onChange
  }

  const drop = (event) => {
    event.preventDefault() // otherwise the browser opens the dropped file
    setDragging(false)
    handleFile(event.dataTransfer.files?.[0])
  }

  const error = status === 'notImage' || status === 'readFailed'
  const shown = cutout ?? photo

  return (
    <div className="wr-photo">
      <span className="wr-label">{f.photo}</span>
      <div
        className={`wr-photo__preview${cutout ? ' wr-checker' : ''}${dragging ? ' is-dragging' : ''}`}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={drop}
      >
        {shown ? <img src={shown} alt={f.preview} /> : <span className="wr-photo__empty">{f.dropHere}</span>}
      </div>
      <label className="btn btn--ghost wr-photo__pick">
        {photo ? f.changePhoto : f.choosePhoto}
        <input type="file" accept="image/*" className="visually-hidden" onChange={pick} />
      </label>
      {photo && (
        <div className="wr-photo__links">
          <button type="button" className="wr-link" onClick={onRemoveBackground}>
            {cutout ? f.adjustCutout : f.removeBackground}
          </button>
          {cutout && (
            <button type="button" className="wr-link" onClick={onRestoreBackground}>
              {f.restoreBackground}
            </button>
          )}
          <button type="button" className="wr-link" onClick={() => onPhoto(null)}>
            {f.removePhoto}
          </button>
        </div>
      )}
      <p className={`wr-hint${error ? ' is-error' : ''}`} aria-live="polite">
        {status === 'idle' ? f.photoHint : f[status]}
      </p>
    </div>
  )
}

export default PhotoField

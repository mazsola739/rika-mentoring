import { useState } from 'react'
import { useLang, useText } from '@shared/i18n.js'
import { TEXT } from './text.js'
import { colorName } from './colors.js'
import readImage from './readImage.js'

// What can be put on the board by hand: notes, uploaded pictures and flat color tiles.
const AddPanel = ({ colors, noteColor, onAdd }) => {
  const t = useText(TEXT)
  const lang = useLang()
  const [status, setStatus] = useState(null) // null or { type: 'uploading' | 'skipped' | 'failed', count }

  const upload = async (event) => {
    const files = [...event.target.files]
    event.target.value = '' // so choosing the same file again fires onChange again
    const images = files.filter((f) => f.type.startsWith('image/'))
    const skipped = files.length - images.length
    setStatus({ type: 'uploading' })
    let failed = false
    for (const file of images) {
      try {
        const { src, ratio } = await readImage(file)
        onAdd({ type: 'image', src, ratio, w: ratio > 1 ? 0.2 : 0.28 })
      } catch {
        failed = true
      }
    }
    setStatus(failed ? { type: 'failed' } : skipped ? { type: 'skipped', count: skipped } : null)
  }

  const statusText = !status
    ? ''
    : status.type === 'uploading'
      ? t.uploading
      : status.type === 'failed'
        ? t.uploadFailed
        : t.notImage(status.count)

  return (
    <section className="mb-section" aria-labelledby="mb-add-title">
      <h2 id="mb-add-title" className="mb-section__title">
        {t.add}
      </h2>

      <div className="mb-row">
        <button type="button" className="btn" onClick={() => onAdd({ type: 'note', text: t.newNote, color: noteColor, w: 0.24, h: 0.18 })}>
          + {t.addNote}
        </button>
        <label className="btn btn--ghost mb-upload">
          {t.uploadImages}
          <input type="file" accept="image/*" multiple className="visually-hidden" onChange={upload} />
        </label>
      </div>
      <p className={`mb-status${status?.type === 'failed' ? ' is-error' : ''}`} aria-live="polite">
        {statusText}
      </p>

      <h3 className="mb-section__sub">{t.tiles}</h3>
      <ul className="mb-tiles">
        {colors.map((color) => {
          const name = colorName(color, lang)
          return (
            <li key={color}>
              <button
                type="button"
                className="mb-tile-btn"
                style={{ background: color }}
                onClick={() => onAdd({ type: 'color', color, w: 0.14, h: 0.14 })}
                aria-label={t.addTile(name)}
                title={name}
              />
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default AddPanel

import { useId, useState } from 'react'
import { useText } from '@shared/i18n.js'
import { TEXT } from './text.js'
import { CATEGORIES, OCCASIONS, SEASONS, uid } from './data.js'
import ColorPicker from './ColorPicker.jsx'
import PhotoField from './PhotoField.jsx'
import BackgroundRemover from './BackgroundRemover.jsx'

const EMPTY = {
  name: '',
  category: 'top',
  color: 'black',
  season: 'all',
  occasion: 'casual',
  photo: null, // the resized photo (JPEG data URL)
  cutout: null, // the same photo without its background (WebP or PNG data URL), or null
  tolerance: 20,
}

const ItemForm = ({ onAdd, onCancel, canCancel }) => {
  const t = useText(TEXT)
  const f = t.form
  const id = useId()
  const [draft, setDraft] = useState(EMPTY)
  const [photoStatus, setPhotoStatus] = useState('idle')
  const [removing, setRemoving] = useState(false) // is the background remover open?

  const set = (field) => (value) => setDraft((d) => ({ ...d, [field]: value }))

  // A new photo (or none) also drops the old cut-out.
  const changePhoto = (photo) => {
    setDraft((d) => ({ ...d, photo, cutout: null }))
    setRemoving(false)
  }

  const applyCutout = (cutout, tolerance) => {
    setDraft((d) => ({ ...d, cutout, tolerance }))
    setRemoving(false)
  }

  const submit = (event) => {
    event.preventDefault()
    const name = draft.name.trim()
    if (!name || photoStatus === 'processing') return
    const { photo, cutout, tolerance, ...fields } = draft
    onAdd({ ...fields, name, photo: cutout ?? photo, cutout: Boolean(cutout), id: uid(), createdAt: Date.now() })
    // Keep the choices that often repeat when adding several pieces in a row.
    setDraft((d) => ({ ...EMPTY, category: d.category, season: d.season, occasion: d.occasion, tolerance }))
    setRemoving(false)
  }

  return (
    <form className="wr-form" onSubmit={submit} aria-labelledby={`${id}-title`}>
      <h3 id={`${id}-title`} className="wr-form__title">
        {f.title}
      </h3>

      <div className="wr-form__grid">
        <PhotoField
          photo={draft.photo}
          cutout={draft.cutout}
          status={photoStatus}
          setStatus={setPhotoStatus}
          onPhoto={changePhoto}
          onRemoveBackground={() => setRemoving(true)}
          onRestoreBackground={() => set('cutout')(null)}
        />

        <div className="wr-form__fields">
          <label className="field">
            <span>{f.name}</span>
            <input
              className="input"
              value={draft.name}
              onChange={(e) => set('name')(e.target.value)}
              placeholder={f.namePlaceholder}
              maxLength={60}
              required
            />
          </label>

          <fieldset className="wr-chipset">
            <legend>{f.category}</legend>
            <div className="wr-chipset__list">
              {CATEGORIES.map((cat) => (
                <label key={cat} className="wr-chip">
                  <input type="radio" name={`${id}-cat`} checked={draft.category === cat} onChange={() => set('category')(cat)} />
                  <span>{t.categories[cat]}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <ColorPicker name={`${id}-color`} legend={f.color} value={draft.color} onChange={set('color')} />

          <div className="wr-form__row">
            <label className="field">
              <span>{f.season}</span>
              <select className="input" value={draft.season} onChange={(e) => set('season')(e.target.value)}>
                {SEASONS.map((s) => (
                  <option key={s} value={s}>
                    {t.seasons[s]}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>{f.occasion}</span>
              <select className="input" value={draft.occasion} onChange={(e) => set('occasion')(e.target.value)}>
                {OCCASIONS.map((o) => (
                  <option key={o} value={o}>
                    {t.occasions[o]}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </div>

      {removing && draft.photo && (
        <BackgroundRemover
          src={draft.photo}
          initialTolerance={draft.tolerance}
          onApply={applyCutout}
          onCancel={() => setRemoving(false)}
        />
      )}

      <div className="wr-actions">
        <button type="submit" className="btn" disabled={!draft.name.trim() || photoStatus === 'processing'}>
          {f.submit}
        </button>
        {canCancel && (
          <button type="button" className="btn btn--ghost" onClick={onCancel}>
            {f.cancel}
          </button>
        )}
      </div>
    </form>
  )
}

export default ItemForm

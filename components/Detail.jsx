import { useRef } from 'react'
import { readPhoto } from '../photo.js'
import { islandById, regionById } from '../world.js'

const Detail = ({ place, readOnly, t, onChange, onRemove }) => {
  const fileRef = useRef(null)

  if (!place) {
    return (
      <section className="trip__card">
        <h2 className="trip__heading">{t.detail}</h2>
        <p className="trip__meta">{t.pickPlace}</p>
      </section>
    )
  }

  const island = islandById(place.island)
  const onFile = async (event) => {
    const file = event.target.files[0]
    event.target.value = ''
    if (file) onChange(place.id, { photo: await readPhoto(file) })
  }

  return (
    <section className="trip__card trip__detail">
      <h2 className="trip__heading">{place.name}</h2>
      <p className="trip__meta">
        {t.on}: {island?.name} · {regionById(island?.region)?.name}
      </p>
      {!readOnly && (
        <>
          <label className="trip__field">
            {t.status}
            <select className="trip__input" value={place.status} onChange={(event) => onChange(place.id, { status: event.target.value })}>
              <option value="want">{t.want}</option>
              <option value="been">{t.been}</option>
            </select>
          </label>
          <label className="trip__field">
            {t.note}
            <textarea className="trip__input trip__textarea" value={place.note} onChange={(event) => onChange(place.id, { note: event.target.value })} />
          </label>
          {place.photo && <img className="trip__photo" src={place.photo} alt="" />}
          <div className="trip__row-buttons">
            <button type="button" className="trip__button trip__button--ghost" onClick={() => fileRef.current.click()}>
              {t.addPhoto}
            </button>
            {place.photo && (
              <button type="button" className="trip__button trip__button--ghost" onClick={() => onChange(place.id, { photo: '' })}>
                {t.removePhoto}
              </button>
            )}
            <button type="button" className="trip__button trip__button--danger" onClick={() => onRemove(place.id)}>
              {t.remove}
            </button>
          </div>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />
        </>
      )}
    </section>
  )
}

export default Detail

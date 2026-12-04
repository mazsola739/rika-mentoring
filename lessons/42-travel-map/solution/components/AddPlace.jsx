import { useState } from 'react'

const AddPlace = ({ t, pending, onStart, onCancel }) => {
  const [name, setName] = useState('')
  const [status, setStatus] = useState('want')

  const submit = (event) => {
    event.preventDefault()
    if (!name.trim()) return
    onStart({ name: name.trim(), status })
    setName('')
  }

  if (pending) {
    return (
      <p className="trip__pick">
        <strong>{pending.name}</strong>: {t.pickSpot}{' '}
        <button type="button" className="trip__button trip__button--ghost" onClick={onCancel}>
          {t.cancel}
        </button>
      </p>
    )
  }

  return (
    <form className="trip__form" onSubmit={submit}>
      <input className="trip__input" value={name} onChange={(event) => setName(event.target.value)} placeholder={t.placeName} aria-label={t.placeName} />
      <select className="trip__input trip__select" value={status} onChange={(event) => setStatus(event.target.value)} aria-label={t.status}>
        <option value="want">{t.want}</option>
        <option value="been">{t.been}</option>
      </select>
      <button type="submit" className="trip__button">
        {t.add}
      </button>
    </form>
  )
}

export default AddPlace

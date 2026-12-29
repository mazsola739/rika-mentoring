import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import { plantTypes } from '../plantTypes.js'
import { readPhoto } from '../photo.js'
import { TEXT } from '../text.js'

const PlantForm = ({ onAdd }) => {
  const t = useText(TEXT)
  const [name, setName] = useState('')
  const [type, setType] = useState('custom')
  const [every, setEvery] = useState(7)
  const [photo, setPhoto] = useState(null)

  const chooseType = (value) => {
    setType(value)
    if (value !== 'custom') setEvery(plantTypes[value].every)
  }

  const choosePhoto = async (event) => {
    const file = event.target.files[0]
    setPhoto(file ? await readPhoto(file) : null)
  }

  const submit = (event) => {
    event.preventDefault()
    if (name.trim() === '') return
    onAdd({ name: name.trim(), type, every: Number(every) || 7, photo })
    setName('')
    setPhoto(null)
    event.target.reset()
  }

  return (
    <form className="plants__form" onSubmit={submit}>
      <input className="plants__input" value={name} onChange={(event) => setName(event.target.value)} placeholder={t.name} aria-label={t.name} />
      <select className="plants__select" value={type} onChange={(event) => chooseType(event.target.value)} aria-label={t.type}>
        <option value="custom">{t.custom}</option>
        {Object.keys(plantTypes).map((key) => (
          <option key={key} value={key}>
            {t.types[key]}
          </option>
        ))}
      </select>
      <input className="plants__input plants__days" type="number" min="1" value={every} onChange={(event) => setEvery(event.target.value)} aria-label={t.every} title={t.every} />
      <input className="plants__file" type="file" accept="image/*" onChange={choosePhoto} aria-label={t.photo} />
      <button type="submit" className="plants__button">
        {t.add}
      </button>
    </form>
  )
}

export default PlantForm

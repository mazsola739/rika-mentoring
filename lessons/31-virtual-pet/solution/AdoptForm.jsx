import { useState } from 'react'
import { PET_COLORS } from './petRules.js'
import ColorPicker from './ColorPicker.jsx'
import Pet from './Pet.jsx'

const AdoptForm = ({ onAdopt, t }) => {
  const [name, setName] = useState('')
  const [color, setColor] = useState(PET_COLORS[0].hex)
  const trimmed = name.trim()

  const submit = (e) => {
    e.preventDefault()
    if (trimmed) onAdopt(trimmed, color)
  }

  return (
    <form className="vp-adopt" onSubmit={submit}>
      <div className="vp-adopt__preview">
        <Pet color={color} mood="happy" stage="baby" label={t.preview} />
      </div>
      <div className="vp-adopt__fields">
        <h3>{t.adoptTitle}</h3>
        <p>{t.adoptIntro}</p>
        <label className="field">
          <span>{t.name}</span>
          <input className="input" value={name} maxLength={16} placeholder={t.namePlaceholder} onChange={(e) => setName(e.target.value)} />
        </label>
        <ColorPicker value={color} onChange={setColor} t={t} />
        <button type="submit" className="btn" disabled={!trimmed}>
          {t.adopt}
        </button>
      </div>
    </form>
  )
}

export default AdoptForm

import { useId } from 'react'
import { PET_COLORS } from './petRules.js'

// Radio buttons for the pet's colour: one choice out of a few, usable with the arrow keys.
const ColorPicker = ({ value, onChange, t }) => {
  const name = useId() // radio buttons belong together through the same name
  return (
    <fieldset className="vp-colors">
      <legend>{t.color}</legend>
      {PET_COLORS.map((c) => (
        <label key={c.key} className="vp-colors__option">
          <input type="radio" name={name} value={c.hex} checked={value === c.hex} onChange={() => onChange(c.hex)} />
          <span className="vp-colors__dot" style={{ background: c.hex }} aria-hidden="true" />
          {t.colors[c.key]}
        </label>
      ))}
    </fieldset>
  )
}

export default ColorPicker

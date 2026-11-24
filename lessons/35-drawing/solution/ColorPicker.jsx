import { useLang, useText } from '@shared/i18n.js'
import { TEXT } from './text.js'
import { COLORS } from './tools.js'

const sameColor = (a, b) => a.toLowerCase() === b.toLowerCase()

// Color swatches, plus the browser's own color picker for any other color.
const ColorPicker = ({ color, active, onChange }) => {
  const t = useText(TEXT)
  const lang = useLang()
  const isCustom = !COLORS.some((swatch) => sameColor(swatch.hex, color))

  return (
    <fieldset className="dr-colors">
      <legend className="dr-label">{t.colors}</legend>
      <div className="dr-colors__list">
        {COLORS.map((swatch) => (
          <button
            key={swatch.key}
            type="button"
            className="dr-swatch"
            style={{ background: swatch.hex }}
            aria-pressed={active && sameColor(swatch.hex, color)}
            aria-label={swatch.name[lang]}
            title={swatch.name[lang]}
            onClick={() => onChange(swatch.hex)}
          />
        ))}
        <label className={`dr-swatch dr-swatch--custom${active && isCustom ? ' is-active' : ''}`} title={t.custom}>
          <span className="visually-hidden">{t.custom}</span>
          <input type="color" value={isCustom ? color : '#000000'} onChange={(event) => onChange(event.target.value)} />
        </label>
      </div>
    </fieldset>
  )
}

export default ColorPicker

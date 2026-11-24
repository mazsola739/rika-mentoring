import { useLang, useText } from '@shared/i18n.js'
import { TEXT } from './text.js'
import { SKINS } from './skins.js'

// Radio buttons, one per skin. Each preview carries data-skin itself, so skins.css paints it
// with that skin's own variables – the preview needs no colors of its own.
const SkinPicker = ({ value, onChange }) => {
  const t = useText(TEXT)
  const lang = useLang()

  return (
    <section className="wa-window wa-skins" aria-labelledby="wa-skins-title">
      <div className="wa-titlebar">
        <h2 id="wa-skins-title" className="wa-titlebar__text">
          {t.skins}
        </h2>
        <span className="wa-titlebar__lines" aria-hidden="true" />
      </div>
      <div className="wa-skins__list" role="radiogroup" aria-labelledby="wa-skins-title">
        {SKINS.map((skin) => (
          <label key={skin.id} className="wa-skin">
            <input
              type="radio"
              name="wa-skin"
              value={skin.id}
              checked={value === skin.id}
              onChange={() => onChange(skin.id)}
              className="visually-hidden"
            />
            <span className="wa-swatch" data-skin={skin.id} aria-hidden="true">
              <span className="wa-swatch__screen">
                <span className="wa-swatch__text" />
              </span>
              <span className="wa-swatch__bar" />
            </span>
            <span className="wa-skin__name">{skin.name[lang]}</span>
          </label>
        ))}
      </div>
    </section>
  )
}

export default SkinPicker

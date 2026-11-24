import { useText } from '@shared/i18n.js'
import { LEVELS } from './levels.js'
import { TEXT } from './text.js'

// One button per level; aria-pressed marks the chosen one.
const LevelPicker = ({ value, onChange, disabled }) => {
  const t = useText(TEXT)
  return (
    <fieldset className="sn-levels" disabled={disabled}>
      <legend className="sn-side__title">{t.level}</legend>
      <div className="sn-levels__list">
        {LEVELS.map((level) => (
          <button
            key={level.id}
            type="button"
            className="chip"
            aria-pressed={level.id === value}
            onClick={() => onChange(level.id)}
          >
            {t.levels[level.id]}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

export default LevelPicker

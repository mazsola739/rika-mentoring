import { useText } from '@shared/i18n.js'
import { TEXT } from './text.js'
import { MAX_SIZE, MIN_SIZE, SIZE_STEP } from './tools.js'

// A range input for the brush size, with a dot that shows how big the brush is.
const SizeSlider = ({ size, color, onChange }) => {
  const t = useText(TEXT)
  const dot = 4 + ((size - MIN_SIZE) / (MAX_SIZE - MIN_SIZE)) * 40
  return (
    <label className="dr-size">
      <span className="dr-label">
        {t.size}: {size} px
      </span>
      <span className="dr-size__row">
        <input
          type="range"
          min={MIN_SIZE}
          max={MAX_SIZE}
          step={SIZE_STEP}
          value={size}
          onChange={(event) => onChange(Number(event.target.value))}
        />
        <span className="dr-size__preview" aria-hidden="true">
          <span style={{ width: dot, height: dot, background: color }} />
        </span>
      </span>
    </label>
  )
}

export default SizeSlider

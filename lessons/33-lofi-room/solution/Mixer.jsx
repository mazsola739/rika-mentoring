import { useText } from '@shared/i18n.js'
import { TEXT } from './text.js'
import Icon from './Icon.jsx'

const AMBIENT_SOUNDS = ['rain', 'cafe', 'fire']

// One slider per ambient sound. Each keeps its own volume, so they can be mixed freely.
const Mixer = ({ ready, levels, playing, onToggle, onLevel }) => {
  const t = useText(TEXT)
  const toggleLabel = playing ? t.pauseAmbience : t.playAmbience

  return (
    <section className="lr-card lr-mixer" aria-labelledby="lr-mixer-title">
      <div className="lr-card__head">
        <h2 id="lr-mixer-title" className="lr-card__title">
          {t.ambience}
        </h2>
        <button
          type="button"
          className="lr-round"
          onClick={onToggle}
          disabled={!ready}
          aria-pressed={playing}
          aria-label={toggleLabel}
          title={toggleLabel}
        >
          <Icon name={playing ? 'pause' : 'play'} />
        </button>
      </div>

      <ul className="lr-sounds">
        {AMBIENT_SOUNDS.map((name) => {
          const label = t.sounds[name]
          const value = levels[name]
          const shown = value === 0 ? t.off : `${Math.round(value * 100)}%`
          return (
            <li key={name} className="lr-sound">
              <label className="lr-sound__label" htmlFor={`lr-${name}`}>
                <Icon name={name} />
                {label}
              </label>
              <input
                id={`lr-${name}`}
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={value}
                disabled={!ready}
                aria-label={t.volumeOf(label)}
                aria-valuetext={shown}
                onChange={(e) => onLevel(name, Number(e.target.value))}
              />
              <span className="lr-sound__value" aria-hidden="true">
                {shown}
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default Mixer

import { levelOf } from './petRules.js'

// One stat as a bar with a word ("Peckish · 52%"). The class is-level-0…3 colours the bar.
const StatBar = ({ label, value, words }) => {
  const rounded = Math.round(value)
  const level = levelOf(value)
  return (
    <div className={`vp-stat is-level-${level}`}>
      <div className="vp-stat__head">
        <span className="vp-stat__label">{label}</span>
        <span className="vp-stat__word">
          {words[level]} · {rounded}%
        </span>
      </div>
      <div
        className="vp-stat__track"
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={rounded}
        aria-valuetext={`${rounded}%, ${words[level]}`}
      >
        <span style={{ width: `${value}%` }} />
      </div>
    </div>
  )
}

export default StatBar

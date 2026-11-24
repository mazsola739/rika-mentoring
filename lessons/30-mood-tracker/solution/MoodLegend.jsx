import { MOODS } from './moods.js'

// What the calendar colors mean, with how many days of the month had each mood.
const MoodLegend = ({ monthEntries, t }) => {
  return (
    <ul className="md-legend" aria-label={t.legend}>
      {MOODS.map((m, i) => (
        <li key={m.value}>
          <span className="md-legend__swatch" style={{ background: m.color }} aria-hidden="true">
            {m.emoji}
          </span>
          {t.moods[i]} <strong>{monthEntries.filter((e) => e.mood === m.value).length}</strong>
        </li>
      ))}
    </ul>
  )
}

export default MoodLegend

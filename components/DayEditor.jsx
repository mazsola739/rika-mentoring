import { useText } from '@shared/i18n.js'
import { moods } from '../moods.js'
import { TEXT } from '../text.js'

// Shows and edits one day. It keeps no state of its own: every change goes straight up as a new entry.
const DayEditor = ({ date, entry, onChange }) => {
  const t = useText(TEXT)
  const set = (changes) => onChange({ mood: null, note: '', sleep: 7, exercise: false, ...entry, ...changes })

  return (
    <section className="mood__card">
      <h2 className="mood__heading">
        {date} · {t.howAreYou}
      </h2>
      <div className="mood__faces" role="group" aria-label={t.howAreYou}>
        {moods.map((mood) => (
          <button
            key={mood.value}
            type="button"
            className={entry?.mood === mood.value ? 'mood__face is-active' : 'mood__face'}
            aria-pressed={entry?.mood === mood.value}
            aria-label={t.moods[mood.value]}
            title={t.moods[mood.value]}
            onClick={() => set({ mood: mood.value })}
          >
            {mood.emoji}
          </button>
        ))}
      </div>
      {entry?.mood && (
        <div className="mood__row">
          <textarea
            className="mood__input mood__textarea"
            value={entry.note}
            onChange={(event) => set({ note: event.target.value })}
            placeholder={t.note}
            aria-label={t.note}
          />
          <label>
            {t.sleep}{' '}
            <input className="mood__input mood__small" type="number" min="0" max="16" value={entry.sleep} onChange={(event) => set({ sleep: Number(event.target.value) })} />
          </label>
          <label>
            <input type="checkbox" checked={entry.exercise} onChange={(event) => set({ exercise: event.target.checked })} /> {t.exercise}
          </label>
        </div>
      )}
    </section>
  )
}

export default DayEditor

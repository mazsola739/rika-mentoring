import { useState } from 'react'
import MoodPicker from './MoodPicker.jsx'
import { tx } from './text.js'

const NOTE_MAX = 280
const SLEEP_MAX = 16

// The form of one day: mood, note, hours of sleep, exercise. It starts from the saved entry
// (or empty), keeps a local draft while you type and hands a finished entry to onSave.
const DayEditor = ({ entry, lang, t, titleId, onSave, onCancel }) => {
  const [mood, setMood] = useState(entry?.mood ?? 0)
  const [note, setNote] = useState(() => tx(entry?.note, lang))
  // An <input> value is always text: '' means "not logged", Number() happens on save.
  const [sleep, setSleep] = useState(typeof entry?.sleep === 'number' ? String(entry.sleep) : '')
  const [exercise, setExercise] = useState(entry?.exercise === true)
  const [error, setError] = useState(null) // 'pickMood' | 'badSleep'

  const submit = (e) => {
    e.preventDefault()
    const form = e.currentTarget
    const hours = sleep.trim() === '' ? null : Number(sleep)
    if (!mood) {
      setError('pickMood')
      form.elements.mood[0].focus()
      return
    }
    if (hours !== null && !(hours >= 0 && hours <= SLEEP_MAX)) {
      setError('badSleep')
      form.elements.sleep.focus()
      return
    }
    onSave({ mood, note: note.trim(), sleep: hours, exercise, updatedAt: new Date().toISOString() })
  }

  return (
    <form className="md-editor" onSubmit={submit} noValidate aria-labelledby={titleId}>
      <MoodPicker
        value={mood}
        onChange={(value) => {
          setMood(value)
          setError(null)
        }}
        labels={t.moods}
        legend={t.moodLegend}
      />

      <label className="field">
        <span>
          {t.note} <small>({t.optional})</small>
        </span>
        <textarea
          className="input md-editor__note"
          rows={3}
          maxLength={NOTE_MAX}
          placeholder={t.notePlaceholder}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          aria-describedby="md-note-count"
        />
        <small id="md-note-count" className="md-editor__count">
          {note.length} / {NOTE_MAX}
        </small>
      </label>

      <div className="md-editor__habits">
        <label className="field">
          <span>
            {t.sleep} <small>({t.optional})</small>
          </span>
          <input
            className="input"
            type="number"
            name="sleep"
            inputMode="decimal"
            min="0"
            max={SLEEP_MAX}
            step="0.5"
            placeholder={t.sleepPlaceholder}
            value={sleep}
            aria-invalid={error === 'badSleep'}
            onChange={(e) => {
              setSleep(e.target.value)
              setError(null)
            }}
          />
        </label>
        <label className="md-check">
          <input type="checkbox" checked={exercise} onChange={(e) => setExercise(e.target.checked)} />
          <span>{t.exercise}</span>
        </label>
      </div>

      <div className="md-row">
        <button type="submit" className="btn">
          {entry ? t.update : t.save}
        </button>
        {onCancel && (
          <button type="button" className="btn btn--ghost" onClick={onCancel}>
            {t.cancel}
          </button>
        )}
        <p className="md-editor__error" role="alert">
          {error === 'pickMood' && t.pickMood}
          {error === 'badSleep' && t.badSleep(SLEEP_MAX)}
        </p>
      </div>
    </form>
  )
}

export default DayEditor

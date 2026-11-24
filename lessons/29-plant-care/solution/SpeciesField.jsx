import { useId } from 'react'
import { tx } from './text.js'

// A drop-down of the species in the care guide, with its loading and error states.
const SpeciesField = ({ guide, value, onChange, lang, t }) => {
  const f = t.form
  const hintId = useId()
  const selected = guide.byId.get(value)
  // Sorted by the name in the current language (Hungarian accents included).
  const options = [...guide.species].sort((a, b) => tx(a.name, lang).localeCompare(tx(b.name, lang), lang))

  let hint = f.speciesIntro
  if (guide.status === 'error') hint = f.speciesError
  else if (selected) hint = f.speciesHint(selected.waterEvery)

  return (
    <div className="pc-species">
      <label className="field">
        <span>
          {f.species} <small>({f.optional})</small>
        </span>
        <select
          className="input"
          name="species"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={guide.status !== 'ready'}
          aria-describedby={hintId}
        >
          <option value="">{guide.status === 'loading' ? f.speciesLoading : f.speciesNone}</option>
          {options.map((species) => (
            <option key={species.id} value={species.id}>
              {tx(species.name, lang)} ({species.latin})
            </option>
          ))}
        </select>
      </label>
      <p className="pc-species__hint">
        <small id={hintId} className="pc-hint" aria-live="polite">
          {hint}
        </small>
        {guide.status === 'error' && (
          <button type="button" className="pc-link" onClick={guide.retry}>
            {f.retry}
          </button>
        )}
      </p>
    </div>
  )
}

export default SpeciesField

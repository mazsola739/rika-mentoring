import { useState } from 'react'
import ColorPicker from './ColorPicker.jsx'

const SPEEDS = [1, 60]

const RenameForm = ({ name, onSave, onCancel, t }) => {
  const [draft, setDraft] = useState(name)
  const trimmed = draft.trim()

  const submit = (e) => {
    e.preventDefault()
    if (trimmed) onSave(trimmed)
  }

  return (
    <form className="vp-settings__rename" onSubmit={submit}>
      <label className="field">
        <span>{t.name}</span>
        <input className="input" value={draft} maxLength={16} onChange={(e) => setDraft(e.target.value)} autoFocus />
      </label>
      <button type="submit" className="btn" disabled={!trimmed}>
        {t.save}
      </button>
      <button type="button" className="btn btn--ghost" onClick={onCancel}>
        {t.cancel}
      </button>
    </form>
  )
}

// Speed, colour, name and starting over, folded away in a <details> element.
const Settings = ({ pet, speed, onSpeed, onAct, t }) => {
  const [renaming, setRenaming] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)

  return (
    <details className="vp-settings">
      <summary>{t.settings}</summary>
      <div className="vp-settings__body">
        <div className="vp-row" role="group" aria-label={t.speed}>
          <span className="vp-settings__label">{t.speed}</span>
          {SPEEDS.map((s) => (
            <button key={s} type="button" className="chip" aria-pressed={speed === s} onClick={() => onSpeed(s)}>
              {t.speeds[s]}
            </button>
          ))}
        </div>
        <p className="vp-settings__note">{t.speedNote}</p>

        <ColorPicker value={pet.color} onChange={(color) => onAct('recolor', { color })} t={t} />

        {renaming ? (
          <RenameForm
            name={pet.name}
            onSave={(name) => {
              onAct('rename', { name })
              setRenaming(false)
            }}
            onCancel={() => setRenaming(false)}
            t={t}
          />
        ) : (
          <div className="vp-row">
            <button type="button" className="btn btn--ghost" onClick={() => setRenaming(true)}>
              {t.rename}
            </button>
            {confirmReset ? (
              <span className="vp-row" role="group" aria-label={t.resetConfirm}>
                <span>{t.resetConfirm}</span>
                <button type="button" className="btn vp-danger" onClick={() => onAct('reset')}>
                  {t.resetYes}
                </button>
                <button type="button" className="btn btn--ghost" onClick={() => setConfirmReset(false)}>
                  {t.cancel}
                </button>
              </span>
            ) : (
              <button type="button" className="btn btn--ghost" onClick={() => setConfirmReset(true)}>
                {t.reset}
              </button>
            )}
          </div>
        )}
      </div>
    </details>
  )
}

export default Settings

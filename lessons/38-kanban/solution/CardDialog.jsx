import { useState } from 'react'
import { useLang, useText } from '@shared/i18n.js'
import { COLUMNS, PRIORITIES, keepIfSame, localize } from './kanbanReducer.js'
import useModalDialog from './useModalDialog.js'
import { CloseIcon } from './icons.jsx'
import { TEXT } from './text.js'

// Add or edit a card. `card` is null when a new card is added to `column`.
const CardDialog = ({ card, column, members, onSave, onDelete, onClose }) => {
  const lang = useLang()
  const t = useText(TEXT)
  const f = t.cardForm
  const { dialogProps, close } = useModalDialog(onClose)
  const [form, setForm] = useState(() => ({
    title: card ? localize(card.title, lang) : '',
    description: card ? localize(card.description, lang) : '',
    priority: card?.priority ?? 'medium',
    column,
    due: card?.due ?? '',
    assignee: card?.assignee ?? '',
  }))
  const [submitted, setSubmitted] = useState(false)
  const [confirming, setConfirming] = useState(false)

  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))
  const titleMissing = !form.title.trim()

  const submit = (e) => {
    e.preventDefault()
    setSubmitted(true)
    if (titleMissing) {
      e.currentTarget.elements.title.focus()
      return
    }
    const title = form.title.trim()
    const description = form.description.trim()
    onSave({
      // An unchanged sample text stays bilingual.
      title: card ? keepIfSame(card.title, title, lang) : title,
      description: card ? keepIfSame(card.description, description, lang) : description,
      priority: form.priority,
      column: form.column,
      due: form.due,
      assignee: form.assignee,
    })
    close() // the native close() also gives the focus back to the button that opened the dialog
  }

  return (
    <dialog className="kb-dialog" aria-labelledby="kb-card-dialog-title" {...dialogProps}>
      <form className="kb-form" noValidate onSubmit={submit}>
        <div className="kb-form__head">
          <h3 id="kb-card-dialog-title">{card ? f.editTitle : f.addTitle}</h3>
          <button type="button" className="kb-icon-btn" aria-label={f.close} onClick={close}>
            <CloseIcon />
          </button>
        </div>

        <label className="field">
          <span>{f.title}</span>
          <input
            className="input"
            name="title"
            value={form.title}
            onChange={set('title')}
            autoComplete="off"
            aria-invalid={submitted && titleMissing ? true : undefined}
            aria-describedby={submitted && titleMissing ? 'kb-card-title-error' : undefined}
          />
          {submitted && titleMissing && (
            <small id="kb-card-title-error" className="kb-error">
              {f.required}
            </small>
          )}
        </label>

        <label className="field">
          <span>
            {f.description} <small>({f.optional})</small>
          </span>
          <textarea className="input kb-textarea" name="description" rows="3" value={form.description} onChange={set('description')} />
        </label>

        <fieldset className="kb-radios">
          <legend>{t.priority}</legend>
          <div className="kb-radios__options">
            {PRIORITIES.map((p) => (
              <label key={p} className="kb-radio">
                <input type="radio" name="priority" value={p} checked={form.priority === p} onChange={set('priority')} />
                <span>{t.priorities[p]}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="kb-form__row">
          <label className="field">
            <span>{f.column}</span>
            <select className="input" name="column" value={form.column} onChange={set('column')}>
              {COLUMNS.map((c) => (
                <option key={c} value={c}>
                  {t.columns[c]}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>
              {f.due} <small>({f.optional})</small>
            </span>
            <input className="input" type="date" name="due" value={form.due} onChange={set('due')} />
          </label>
        </div>

        <label className="field">
          <span>{f.assignee}</span>
          <select
            className="input"
            name="assignee"
            value={form.assignee}
            onChange={set('assignee')}
            aria-describedby={members.length === 0 ? 'kb-no-team' : undefined}
          >
            <option value="">{f.nobody}</option>
            {members.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name}
              </option>
            ))}
          </select>
          {members.length === 0 && (
            <small id="kb-no-team" className="kb-hint">
              {f.noTeam}
            </small>
          )}
        </label>

        {confirming ? (
          <div className="kb-confirm" role="alert">
            <p>{f.confirm}</p>
            <div className="kb-form__actions">
              <button
                type="button"
                className="btn kb-btn-danger"
                onClick={() => {
                  onDelete()
                  close()
                }}
              >
                {f.confirmYes}
              </button>
              <button type="button" className="btn btn--ghost" onClick={() => setConfirming(false)}>
                {f.confirmNo}
              </button>
            </div>
          </div>
        ) : (
          <div className="kb-form__actions">
            <button type="submit" className="btn">
              {f.save}
            </button>
            <button type="button" className="btn btn--ghost" onClick={close}>
              {f.cancel}
            </button>
            {card && (
              <button type="button" className="btn btn--ghost kb-form__delete" onClick={() => setConfirming(true)}>
                {f.delete}
              </button>
            )}
          </div>
        )}
      </form>
    </dialog>
  )
}

export default CardDialog

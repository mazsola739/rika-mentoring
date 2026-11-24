import { useState } from 'react'
import { useLang, useText } from '@shared/i18n.js'
import { MEMBER_COLORS, createId, keepIfSame, localize } from './kanbanReducer.js'
import useModalDialog from './useModalDialog.js'
import Avatar from './Avatar.jsx'
import { CloseIcon } from './icons.jsx'
import { TEXT } from './text.js'

// The first colour nobody on the team has yet (after all eight, they repeat).
const nextColor = (members) =>
  MEMBER_COLORS.find((color) => !members.some((member) => member.color === color)) ??
  MEMBER_COLORS[members.length % MEMBER_COLORS.length]

// Create a board, or change its name and team. `board` is null for a new board.
const BoardDialog = ({ board, onSave, onDelete, onClose }) => {
  const lang = useLang()
  const t = useText(TEXT)
  const f = t.boardForm
  const { dialogProps, close } = useModalDialog(onClose)
  const [name, setName] = useState(board ? localize(board.name, lang) : '')
  const [members, setMembers] = useState(board?.members ?? [])
  const [newMember, setNewMember] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const nameMissing = !name.trim()

  // The team with the name typed into the "new member" field, if there is one.
  const withNewMember = (list) => {
    const memberName = newMember.trim()
    return memberName ? [...list, { id: createId(), name: memberName, color: nextColor(list) }] : list
  }

  const addMember = () => {
    setMembers(withNewMember)
    setNewMember('')
  }

  const submit = (e) => {
    e.preventDefault()
    setSubmitted(true)
    if (nameMissing) {
      e.currentTarget.elements.name.focus()
      return
    }
    const trimmed = name.trim()
    // A name typed but not added yet still joins the team.
    onSave({ name: board ? keepIfSame(board.name, trimmed, lang) : trimmed, members: withNewMember(members) })
    close()
  }

  return (
    <dialog className="kb-dialog" aria-labelledby="kb-board-dialog-title" {...dialogProps}>
      <form className="kb-form" noValidate onSubmit={submit}>
        <div className="kb-form__head">
          <h3 id="kb-board-dialog-title">{board ? f.editTitle : f.addTitle}</h3>
          <button type="button" className="kb-icon-btn" aria-label={f.close} onClick={close}>
            <CloseIcon />
          </button>
        </div>

        <label className="field">
          <span>{f.name}</span>
          <input
            className="input"
            name="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="off"
            aria-invalid={submitted && nameMissing ? true : undefined}
            aria-describedby={submitted && nameMissing ? 'kb-board-name-error' : undefined}
          />
          {submitted && nameMissing && (
            <small id="kb-board-name-error" className="kb-error">
              {f.required}
            </small>
          )}
        </label>

        <fieldset className="kb-members">
          <legend>{f.team}</legend>
          {members.length === 0 ? (
            <p className="kb-hint">{f.noMembers}</p>
          ) : (
            <ul className="kb-members__list">
              {members.map((member) => (
                <li key={member.id}>
                  <Avatar member={member} />
                  <span className="kb-members__name">{member.name}</span>
                  <button
                    type="button"
                    className="kb-icon-btn"
                    aria-label={f.removeMember(member.name)}
                    title={f.removeMember(member.name)}
                    onClick={() => setMembers((list) => list.filter((m) => m.id !== member.id))}
                  >
                    <CloseIcon />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="kb-members__add">
            <label className="field">
              <span>{f.memberName}</span>
              <input
                className="input"
                name="member"
                value={newMember}
                onChange={(e) => setNewMember(e.target.value)}
                onKeyDown={(e) => {
                  // Enter adds the member here instead of submitting the whole form.
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addMember()
                  }
                }}
                autoComplete="off"
              />
            </label>
            <button type="button" className="btn btn--ghost" onClick={addMember}>
              {f.addMember}
            </button>
          </div>
        </fieldset>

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
            {board && (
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

export default BoardDialog

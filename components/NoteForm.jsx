import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import { TEXT } from '../text.js'

// `note` is the note being edited, or null for a new one.
function NoteForm({ note, onSave, onCancel }) {
  const t = useText(TEXT)
  const [title, setTitle] = useState(note?.title ?? '')
  const [body, setBody] = useState(note?.body ?? '')
  const words = body.trim() === '' ? 0 : body.trim().split(/\s+/).length

  const submit = (event) => {
    event.preventDefault()
    if (title.trim() === '' && body.trim() === '') return
    onSave({ title: title.trim() || t.untitled, body: body.trim() })
    if (!note) {
      setTitle('')
      setBody('')
    }
  }

  return (
    <form className="notes__form" onSubmit={submit}>
      <input
        className="notes__field"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder={t.titleLabel}
        aria-label={t.titleLabel}
      />
      <textarea
        className="notes__field"
        value={body}
        onChange={(event) => setBody(event.target.value)}
        placeholder={t.bodyLabel}
        aria-label={t.bodyLabel}
      />
      <p className="notes__words">{t.words(words)}</p>
      <div className="notes__actions">
        <button type="submit" className="notes__button">
          {note ? t.update : t.save}
        </button>
        {note && (
          <button type="button" className="notes__button notes__button--ghost" onClick={onCancel}>
            {t.cancel}
          </button>
        )}
      </div>
    </form>
  )
}

export default NoteForm

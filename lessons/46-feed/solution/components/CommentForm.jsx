import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import { TEXT } from '../text.js'

// A small form that sends its text to `onSubmit` (an async function) and shows what went wrong.
const CommentForm = ({ onSubmit, onCancel, label }) => {
  const t = useText(TEXT)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    if (!text.trim()) return
    setBusy(true)
    setError('')
    try {
      await onSubmit(text.trim())
      setText('')
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="fd__form" onSubmit={submit}>
      <textarea className="fd__input" rows={3} value={text} onChange={(event) => setText(event.target.value)} aria-label={label} placeholder={label} />
      {error && <p className="fd__error">{error}</p>}
      <div className="fd__row">
        <button type="submit" className="fd__button" disabled={busy || !text.trim()}>
          {t.send}
        </button>
        {onCancel && (
          <button type="button" className="fd__button fd__button--ghost" onClick={onCancel}>
            {t.cancel}
          </button>
        )}
      </div>
    </form>
  )
}

export default CommentForm

import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import { TEXT } from '../text.js'

// A text box with a Send button, which turns into a Stop button while an answer is streaming.
const Composer = ({ streaming, onSend, onStop }) => {
  const t = useText(TEXT)
  const [text, setText] = useState('')

  const submit = (event) => {
    event.preventDefault()
    if (streaming || !text.trim()) return
    onSend(text.trim())
    setText('')
  }

  // Enter sends, Shift+Enter makes a new line.
  const onKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) submit(event)
  }

  return (
    <form className="ai__composer" onSubmit={submit}>
      <textarea className="ai__input" rows={2} value={text} onChange={(event) => setText(event.target.value)} onKeyDown={onKeyDown} placeholder={t.placeholder} aria-label={t.placeholder} />
      {streaming ? (
        <button type="button" className="ai__button ai__button--ghost" onClick={onStop}>
          {t.stop}
        </button>
      ) : (
        <button type="submit" className="ai__button" disabled={!text.trim()}>
          {t.send}
        </button>
      )}
    </form>
  )
}

export default Composer

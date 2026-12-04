import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import { TEXT } from '../text.js'

const Composer = ({ onSend, onTyping }) => {
  const t = useText(TEXT)
  const [text, setText] = useState('')

  const submit = (event) => {
    event.preventDefault()
    if (!text.trim()) return
    onSend(text.trim())
    setText('')
  }

  const change = (event) => {
    setText(event.target.value)
    onTyping()
  }

  return (
    <form className="ct__composer" onSubmit={submit}>
      <input className="ct__input" value={text} onChange={change} placeholder={t.placeholder} aria-label={t.placeholder} />
      <button type="submit" className="ct__button" disabled={!text.trim()}>
        {t.send}
      </button>
    </form>
  )
}

export default Composer

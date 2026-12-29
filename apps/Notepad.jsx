import { useEffect, useState } from 'react'
import { useText } from '@shared/i18n.js'
import { TEXT } from '../text.js'

const KEY = 'retro-os-note'

// A text box that remembers its text: the lazy first value reads it, the effect writes it after every change.
const Notepad = () => {
  const t = useText(TEXT)
  const [text, setText] = useState(() => localStorage.getItem(KEY) ?? '')

  useEffect(() => {
    localStorage.setItem(KEY, text)
  }, [text])

  return <textarea className="os__notepad" value={text} onChange={(event) => setText(event.target.value)} placeholder={t.notepadPlaceholder} aria-label={t.apps.notepad} />
}

export default Notepad

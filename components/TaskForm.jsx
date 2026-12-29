import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import { TEXT } from '../text.js'

function TaskForm({ onAdd }) {
  const t = useText(TEXT)
  const [text, setText] = useState('')

  const submit = (event) => {
    event.preventDefault()
    const clean = text.trim()
    if (clean === '') return
    onAdd(clean)
    setText('')
  }

  return (
    <form className="todo__form" onSubmit={submit}>
      <input
        className="todo__input"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder={t.placeholder}
        aria-label={t.newTask}
      />
      <button type="submit" className="todo__button">
        {t.add}
      </button>
    </form>
  )
}

export default TaskForm

import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import { TEXT } from '../text.js'
import { useLocalStorage } from '../useLocalStorage.js'

const Todos = () => {
  const t = useText(TEXT)
  const [tasks, setTasks] = useLocalStorage('room-tasks', [])
  const [text, setText] = useState('')

  const add = (event) => {
    event.preventDefault()
    if (text.trim() === '') return
    setTasks([...tasks, { id: crypto.randomUUID(), text: text.trim(), done: false }])
    setText('')
  }

  return (
    <section className="room__card">
      <h2 className="room__heading">{t.todo}</h2>
      <form className="room__form" onSubmit={add}>
        <input className="room__input" value={text} onChange={(event) => setText(event.target.value)} placeholder={t.todoPlaceholder} aria-label={t.todoPlaceholder} />
        <button type="submit" className="room__button">
          {t.add}
        </button>
      </form>
      <ul className="room__list">
        {tasks.map((task) => (
          <li key={task.id} className="room__item">
            <input type="checkbox" className="room__check" checked={task.done} onChange={() => setTasks(tasks.map((item) => (item.id === task.id ? { ...item, done: !item.done } : item)))} />
            <span className={task.done ? 'room__text room__done' : 'room__text'}>{task.text}</span>
            <button type="button" className="room__icon" aria-label={`${t.remove}: ${task.text}`} onClick={() => setTasks(tasks.filter((item) => item.id !== task.id))}>
              ×
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default Todos

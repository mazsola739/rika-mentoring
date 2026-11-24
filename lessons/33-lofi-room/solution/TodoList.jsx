import { useRef, useState } from 'react'
import { useText } from '@shared/i18n.js'
import { TEXT } from './text.js'
import Icon from './Icon.jsx'

const TodoList = ({ tasks, onAdd, onToggle, onRemove }) => {
  const t = useText(TEXT)
  const [draft, setDraft] = useState('')
  const inputRef = useRef(null)
  const done = tasks.filter((task) => task.done).length

  const submit = (event) => {
    event.preventDefault()
    const text = draft.trim()
    if (!text) return
    onAdd(text)
    setDraft('')
  }

  // The delete button disappears with its task, so keyboard focus goes back to the input.
  const remove = (id) => {
    onRemove(id)
    inputRef.current?.focus()
  }

  return (
    <section className="lr-card lr-todo" aria-labelledby="lr-todo-title">
      <div className="lr-card__head">
        <h2 id="lr-todo-title" className="lr-card__title">
          {t.todo}
        </h2>
        {tasks.length > 0 && <span className="lr-count">{t.tasksDone(done, tasks.length)}</span>}
      </div>

      <form className="lr-add" onSubmit={submit}>
        <label className="lr-field">
          <span>{t.newTask}</span>
          <input
            ref={inputRef}
            className="lr-input"
            value={draft}
            maxLength={80}
            placeholder={t.taskPlaceholder}
            onChange={(e) => setDraft(e.target.value)}
          />
        </label>
        <button type="submit" className="btn lr-btn">
          <Icon name="plus" /> {t.add}
        </button>
      </form>

      {tasks.length === 0 ? (
        <p className="lr-empty">{t.noTasks}</p>
      ) : (
        <ul className="lr-tasks">
          {tasks.map((task) => (
            <li key={task.id} className={`lr-task${task.done ? ' is-done' : ''}`}>
              <label className="lr-task__label">
                <input type="checkbox" checked={task.done} onChange={() => onToggle(task.id)} />
                <span>{task.text}</span>
              </label>
              <button
                type="button"
                className="lr-icon-btn"
                aria-label={t.deleteTask(task.text)}
                title={t.deleteTask(task.text)}
                onClick={() => remove(task.id)}
              >
                <Icon name="trash" size={18} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default TodoList

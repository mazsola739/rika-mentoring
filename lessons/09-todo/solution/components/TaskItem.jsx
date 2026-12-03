import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import { TEXT } from '../text.js'

function TaskItem({ task, onToggle, onSave, onDelete }) {
  const t = useText(TEXT)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(task.text)

  const save = () => {
    const clean = draft.trim()
    if (clean === '') setDraft(task.text)
    else onSave(clean)
    setEditing(false)
  }

  const cancel = () => {
    setDraft(task.text)
    setEditing(false)
  }

  return (
    <li className={task.done ? 'todo__item is-done' : 'todo__item'}>
      {editing ? (
        <input
          className="todo__edit"
          value={draft}
          autoFocus
          aria-label={t.edit}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={save}
          onKeyDown={(event) => {
            if (event.key === 'Enter') save()
            if (event.key === 'Escape') cancel()
          }}
        />
      ) : (
        <>
          <label className="todo__label">
            <input type="checkbox" checked={task.done} onChange={onToggle} />
            <span className="todo__text" onDoubleClick={() => setEditing(true)}>
              {task.text}
            </span>
          </label>
          <button type="button" className="todo__icon" aria-label={`${t.edit}: ${task.text}`} onClick={() => setEditing(true)}>
            ✎
          </button>
        </>
      )}
      <button type="button" className="todo__icon" aria-label={`${t.remove}: ${task.text}`} onClick={onDelete}>
        ×
      </button>
    </li>
  )
}

export default TaskItem

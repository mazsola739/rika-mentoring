import { useDraggable, useDroppable } from '@dnd-kit/core'
import { useState } from 'react'
import { isOverdue } from '../dates.js'
import { PRIORITIES } from '../seed.js'

const Card = ({ card, columnId, t, dispatch }) => {
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(card.title)
  const drag = useDraggable({ id: card.id })
  // The same element is also a drop target: dropping on a card puts the dragged card before it.
  const drop = useDroppable({ id: card.id, data: { column: columnId, card: true } })
  const setRef = (node) => {
    drag.setNodeRef(node)
    drop.setNodeRef(node)
  }

  const save = (event) => {
    event.preventDefault()
    if (title.trim()) dispatch({ type: 'edit', id: card.id, changes: { title: title.trim() } })
    setEditing(false)
  }

  const classes = ['kb__ticket', drag.isDragging && 'is-dragging', drop.isOver && 'is-over'].filter(Boolean).join(' ')

  return (
    <li ref={setRef} className={classes}>
      <div className="kb__ticket-top">
        <button type="button" className="kb__handle" aria-label={t.drag} {...drag.listeners} {...drag.attributes}>
          ⠿
        </button>
        {editing ? (
          <form className="kb__edit" onSubmit={save}>
            <input className="kb__input" value={title} onChange={(event) => setTitle(event.target.value)} aria-label={t.edit} autoFocus />
            <button type="submit" className="kb__button">
              {t.save}
            </button>
            <button type="button" className="kb__button kb__button--ghost" onClick={() => setEditing(false)}>
              {t.cancel}
            </button>
          </form>
        ) : (
          <span className="kb__name">{card.title}</span>
        )}
      </div>
      <div className="kb__ticket-bottom">
        <select className={`kb__priority kb__priority--${card.priority}`} value={card.priority} aria-label={t.priority} onChange={(event) => dispatch({ type: 'edit', id: card.id, changes: { priority: event.target.value } })}>
          {PRIORITIES.map((priority) => (
            <option key={priority} value={priority}>
              {t.priorities[priority]}
            </option>
          ))}
        </select>
        <input className={isOverdue(card.due) && columnId !== 'done' ? 'kb__due is-overdue' : 'kb__due'} type="date" value={card.due} aria-label={t.due} onChange={(event) => dispatch({ type: 'edit', id: card.id, changes: { due: event.target.value } })} />
        <button type="button" className="kb__icon" aria-label={t.edit} onClick={() => setEditing(true)}>
          ✎
        </button>
        <button type="button" className="kb__icon" aria-label={`${t.remove}: ${card.title}`} onClick={() => dispatch({ type: 'remove', id: card.id })}>
          ×
        </button>
      </div>
      {isOverdue(card.due) && columnId !== 'done' && <div className="kb__late">{t.overdue}</div>}
    </li>
  )
}

export default Card

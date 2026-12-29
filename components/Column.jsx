import { useDroppable } from '@dnd-kit/core'
import AddCard from './AddCard.jsx'
import Card from './Card.jsx'

const Column = ({ column, t, dispatch }) => {
  const { setNodeRef, isOver } = useDroppable({ id: column.id, data: { column: column.id } })

  return (
    <section ref={setNodeRef} className={isOver ? 'kb__column is-over' : 'kb__column'} aria-label={t.columns[column.id]}>
      <h2 className="kb__column-title">
        {t.columns[column.id]} <span className="kb__count">{column.cards.length}</span>
      </h2>
      <ul className="kb__cards">
        {column.cards.map((card) => (
          <Card key={card.id} card={card} columnId={column.id} t={t} dispatch={dispatch} />
        ))}
      </ul>
      {column.cards.length === 0 && <p className="kb__empty">{t.empty}</p>}
      <AddCard t={t} onAdd={(title) => dispatch({ type: 'add', column: column.id, id: `c${Date.now()}`, title })} />
    </section>
  )
}

export default Column

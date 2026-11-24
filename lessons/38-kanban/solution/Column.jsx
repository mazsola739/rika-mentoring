import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useText } from '@shared/i18n.js'
import SortableCard from './SortableCard.jsx'
import { TEXT } from './text.js'

// One column: a sortable list of cards. The whole column is a drop target too: Board uses it to know
// which column the pointer is over, and an empty column takes the card itself.
const Column = ({ column, cards, members, isTarget, onAdd, onEdit }) => {
  const t = useText(TEXT)
  const { setNodeRef } = useDroppable({ id: column })
  const name = t.columns[column]

  return (
    <section
      ref={setNodeRef}
      className={`kb-col kb-col--${column}${isTarget ? ' is-target' : ''}`}
      aria-labelledby={`kb-col-${column}`}
    >
      <header className="kb-col__head">
        <span className="kb-col__dot" aria-hidden="true" />
        <h3 id={`kb-col-${column}`}>{name}</h3>
        <span className="kb-count">
          <span aria-hidden="true">{cards.length}</span>
          <span className="visually-hidden">{t.cardsIn(cards.length)}</span>
        </span>
      </header>

      {/* The SortableContext id is the column, so dnd-kit can tell which list a card is in. */}
      <SortableContext id={column} items={cards.map((card) => card.id)} strategy={verticalListSortingStrategy}>
        <ul className="kb-list">
          {cards.map((card) => (
            <SortableCard key={card.id} card={card} members={members} done={column === 'done'} onEdit={() => onEdit(card, column)} />
          ))}
        </ul>
      </SortableContext>
      {cards.length === 0 && <p className="kb-empty">{t.emptyColumn}</p>}

      <button type="button" className="kb-add" aria-label={t.addTo(name)} onClick={() => onAdd(column)}>
        <span aria-hidden="true">+</span> {t.addCard}
      </button>
    </section>
  )
}

export default Column

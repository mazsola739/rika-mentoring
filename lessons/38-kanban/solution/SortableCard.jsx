import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useText } from '@shared/i18n.js'
import Card from './Card.jsx'
import { TEXT } from './text.js'

// One card in a column, made sortable by dnd-kit.
//   setNodeRef           the element that moves (the list item)
//   listeners            start a drag: on the whole card for the mouse and touch, the keyboard only on the handle
//   setActivatorNodeRef  the handle: the keyboard drag belongs to it, and focus returns to it after a drop
//   attributes           role, tabIndex and aria-* for the handle, so screen readers know it can be dragged
//   transform/transition where the card slides while another card makes room
const SortableCard = ({ card, members, done, onEdit }) => {
  const t = useText(TEXT)
  const { setNodeRef, setActivatorNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({
    id: card.id,
    attributes: { roleDescription: t.dnd.roleDescription },
  })

  const style = { transform: CSS.Translate.toString(transform), transition }

  return (
    <li ref={setNodeRef} style={style} className={`kb-item${isDragging ? ' is-placeholder' : ''}`} {...listeners}>
      <Card card={card} members={members} done={done} handle={{ ref: setActivatorNodeRef, ...attributes }} onEdit={onEdit} />
    </li>
  )
}

export default SortableCard

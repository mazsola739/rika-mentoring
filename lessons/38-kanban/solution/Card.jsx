import { useLang, useText } from '@shared/i18n.js'
import { localize } from './kanbanReducer.js'
import Priority from './Priority.jsx'
import DueDate from './DueDate.jsx'
import Avatar from './Avatar.jsx'
import { EditIcon, GripIcon } from './icons.jsx'
import { TEXT } from './text.js'

// What a card looks like. It is used twice: in its column (with a drag handle and an edit button)
// and as the floating copy under the pointer while it is dragged (`overlay`: no controls, no ids).
// `handle` holds what dnd-kit puts on the drag handle: its ref and its accessibility attributes.
const Card = ({ card, members, done = false, handle, onEdit, overlay = false }) => {
  const lang = useLang()
  const t = useText(TEXT)
  const title = localize(card.title, lang)
  const description = localize(card.description, lang)
  const assignee = members.find((member) => member.id === card.assignee)
  const titleId = overlay ? undefined : `kb-title-${card.id}`

  return (
    <article className={`kb-card kb-card--${card.priority}`} aria-labelledby={titleId}>
      <div className="kb-card__top">
        <Priority value={card.priority} />
        {overlay ? (
          <span className="kb-card__tools" aria-hidden="true">
            <span className="kb-icon-btn">
              <EditIcon />
            </span>
            <span className="kb-handle">
              <GripIcon />
            </span>
          </span>
        ) : (
          <span className="kb-card__tools">
            <button type="button" className="kb-icon-btn" aria-label={t.edit(title)} title={t.edit(title)} onClick={onEdit}>
              <EditIcon />
            </button>
            <button type="button" className="kb-handle" {...handle} aria-label={t.handle(title)}>
              <GripIcon />
            </button>
          </span>
        )}
      </div>

      <h4 id={titleId} className="kb-card__title">
        {title}
      </h4>
      {description && <p className="kb-card__desc">{description}</p>}

      {(card.due || assignee) && (
        <div className="kb-card__foot">
          {card.due && <DueDate due={card.due} done={done} />}
          {assignee && <Avatar member={assignee} label={t.assignedTo(assignee.name)} />}
        </div>
      )}
    </article>
  )
}

export default Card

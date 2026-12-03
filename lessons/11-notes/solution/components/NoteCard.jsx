import { useText } from '@shared/i18n.js'
import { formatDate } from '../formatDate.js'
import { TEXT } from '../text.js'

function NoteCard({ note, editing, onEdit, onDelete }) {
  const t = useText(TEXT)
  const changed = note.updatedAt !== note.createdAt

  return (
    <li>
      <article className={editing ? 'notes__card is-editing' : 'notes__card'}>
        <h3 className="notes__card-title">{note.title}</h3>
        <p className="notes__card-body">{note.body}</p>
        <footer className="notes__card-foot">
          <span>
            {changed ? t.edited : t.created}:{' '}
            <time dateTime={changed ? note.updatedAt : note.createdAt}>
              {formatDate(changed ? note.updatedAt : note.createdAt)}
            </time>
          </span>
          <span>
            <button type="button" className="notes__link" onClick={onEdit}>
              {t.edit}
            </button>
            <button type="button" className="notes__link notes__link--danger" onClick={onDelete}>
              {t.remove}
            </button>
          </span>
        </footer>
      </article>
    </li>
  )
}

export default NoteCard

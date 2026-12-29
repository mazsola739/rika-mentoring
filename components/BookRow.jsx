import { useText } from '@shared/i18n.js'
import { STATUSES } from '../books.js'
import { TEXT } from '../text.js'
import Stars from './Stars.jsx'

function BookRow({ book, onChange, onRemove }) {
  const t = useText(TEXT)
  const setStatus = (status) => onChange({ status, finishedAt: status === 'read' ? new Date().toISOString() : null })

  return (
    <li className="books__row">
      {book.cover ? <img className="books__cover" src={book.cover} alt="" /> : <div className="books__cover" />}
      <div>
        <h3 className="books__name">{book.title}</h3>
        <p className="books__meta">
          {book.author}
          {book.pages > 0 && ` · ${t.pages(book.pages)}`}
        </p>
        {book.status === 'read' && <Stars value={book.rating} onChange={(rating) => onChange({ rating })} />}
      </div>
      <div className="books__side">
        <select className="books__input" value={book.status} aria-label={t.status} onChange={(event) => setStatus(event.target.value)}>
          {STATUSES.map((name) => (
            <option key={name} value={name}>
              {t.statuses[name]}
            </option>
          ))}
        </select>
        <button type="button" className="books__button books__button--ghost" onClick={onRemove}>
          {t.remove}
        </button>
      </div>
      {book.status === 'read' && (
        <textarea
          className="books__input books__note"
          defaultValue={book.note}
          placeholder={t.note}
          aria-label={t.note}
          onBlur={(event) => onChange({ note: event.target.value })}
        />
      )}
    </li>
  )
}

export default BookRow

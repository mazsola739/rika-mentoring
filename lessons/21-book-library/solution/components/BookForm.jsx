import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import { STATUSES, newBook } from '../books.js'
import { TEXT } from '../text.js'

function BookForm({ onAdd }) {
  const t = useText(TEXT)
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [status, setStatus] = useState('want')

  const submit = (event) => {
    event.preventDefault()
    if (title.trim() === '') return
    onAdd(newBook({ title: title.trim(), author: author.trim(), status }))
    setTitle('')
    setAuthor('')
  }

  return (
    <form className="books__form" onSubmit={submit}>
      <input className="books__input" value={title} placeholder={t.titleLabel} aria-label={t.titleLabel} onChange={(event) => setTitle(event.target.value)} />
      <input className="books__input" value={author} placeholder={t.authorLabel} aria-label={t.authorLabel} onChange={(event) => setAuthor(event.target.value)} />
      <select className="books__input" value={status} aria-label={t.status} onChange={(event) => setStatus(event.target.value)}>
        {STATUSES.map((name) => (
          <option key={name} value={name}>
            {t.statuses[name]}
          </option>
        ))}
      </select>
      <button type="submit" className="books__button">
        {t.add}
      </button>
    </form>
  )
}

export default BookForm

import { useState } from 'react'

const AddCard = ({ t, onAdd }) => {
  const [title, setTitle] = useState('')

  const submit = (event) => {
    event.preventDefault()
    if (!title.trim()) return
    onAdd(title.trim())
    setTitle('')
  }

  return (
    <form className="kb__form" onSubmit={submit}>
      <input className="kb__input" value={title} onChange={(event) => setTitle(event.target.value)} placeholder={t.newCard} aria-label={t.newCard} />
      <button type="submit" className="kb__button">
        {t.add}
      </button>
    </form>
  )
}

export default AddCard

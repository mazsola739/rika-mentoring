import { useState } from 'react'

const Tabs = ({ data, t, onSwitch, onAdd }) => {
  const [name, setName] = useState('')

  const submit = (event) => {
    event.preventDefault()
    if (!name.trim()) return
    onAdd(name.trim())
    setName('')
  }

  return (
    <nav className="mood__tabs" aria-label={t.boards}>
      {Object.entries(data.boards).map(([id, board]) => (
        <button key={id} type="button" className={id === data.current ? 'mood__tab is-current' : 'mood__tab'} aria-pressed={id === data.current} onClick={() => onSwitch(id)}>
          {board.name}
        </button>
      ))}
      <form className="mood__form" onSubmit={submit}>
        <input className="mood__input" value={name} onChange={(event) => setName(event.target.value)} placeholder={t.newBoard} aria-label={t.newBoard} />
        <button type="submit" className="mood__button mood__button--ghost">
          {t.addBoard}
        </button>
      </form>
    </nav>
  )
}

export default Tabs

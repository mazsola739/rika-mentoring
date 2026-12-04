import { useState } from 'react'

const Boards = ({ state, t, dispatch }) => {
  const [name, setName] = useState('')

  const submit = (event) => {
    event.preventDefault()
    if (!name.trim()) return
    dispatch({ type: 'addBoard', id: `b${Date.now()}`, name: name.trim() })
    setName('')
  }

  return (
    <nav className="kb__tabs" aria-label={t.boards}>
      {Object.entries(state.boards).map(([id, board]) => (
        <button key={id} type="button" className={id === state.current ? 'kb__tab is-current' : 'kb__tab'} aria-pressed={id === state.current} onClick={() => dispatch({ type: 'switch', id })}>
          {board.name}
        </button>
      ))}
      <form className="kb__form" onSubmit={submit}>
        <input className="kb__input" value={name} onChange={(event) => setName(event.target.value)} placeholder={t.newBoard} aria-label={t.newBoard} />
        <button type="submit" className="kb__button">
          +
        </button>
      </form>
    </nav>
  )
}

export default Boards

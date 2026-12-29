import { useEffect, useReducer } from 'react'
import { useText } from '@shared/i18n.js'
import './app.css'
import Board from './components/Board.jsx'
import Boards from './components/Boards.jsx'
import { boardsReducer } from './boardReducer.js'
import { SEED } from './seed.js'
import { TEXT } from './text.js'

const KEY = 'kanban-state'

// The first state: what was saved last time, or the starting data.
const load = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? SEED
  } catch {
    return SEED
  }
}

const App = () => {
  const t = useText(TEXT)
  const [state, dispatch] = useReducer(boardsReducer, null, load)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state))
  }, [state])

  return (
    <main className="kb">
      <h1 className="kb__title">{t.title}</h1>
      <Boards state={state} t={t} dispatch={dispatch} />
      <Board board={state.boards[state.current]} t={t} dispatch={dispatch} />
      <p className="kb__meta">{t.note}</p>
    </main>
  )
}

export default App

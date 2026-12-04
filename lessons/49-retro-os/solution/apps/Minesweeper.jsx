import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import { COLS, MINES, isWon, newBoard, openAllMines, placeMines, reveal, toggleFlag } from '../minesweeper.js'
import { TEXT } from '../text.js'

const Minesweeper = () => {
  const t = useText(TEXT)
  const [cells, setCells] = useState(newBoard)
  const [status, setStatus] = useState('play') // 'play' | 'won' | 'lost'
  const [flagMode, setFlagMode] = useState(false) // for touch screens, where there is no right click
  const started = cells.some((cell) => cell.mine)

  const press = (i, asFlag) => {
    if (status !== 'play') return
    if (asFlag) return setCells(toggleFlag(cells, i))
    if (cells[i].flag || cells[i].open) return
    const board = started ? cells : placeMines(cells, i) // the mines are placed on the first click
    if (board[i].mine) {
      setCells(openAllMines(board))
      setStatus('lost')
      return
    }
    const next = reveal(board, i)
    setCells(next)
    if (isWon(next)) setStatus('won')
  }

  const restart = () => {
    setCells(newBoard())
    setStatus('play')
  }

  return (
    <div className="os__mines">
      <div className="os__mines-bar">
        <span>
          {t.minesLeft}: {MINES - cells.filter((cell) => cell.flag).length}
        </span>
        <button type="button" className="os__btn" aria-pressed={flagMode} onClick={() => setFlagMode(!flagMode)}>
          {t.flagMode}
        </button>
        <button type="button" className="os__btn" onClick={restart}>
          {t.newGame}
        </button>
      </div>
      <div className="os__mines-board">
        {cells.map((cell, i) => (
          <button
            key={i}
            type="button"
            className={`os__cell${cell.open ? ' os__cell--open' : ''}${cell.open && cell.mine ? ' os__cell--mine' : ''}${cell.open && cell.count ? ` os__n${cell.count}` : ''}`}
            aria-label={`${t.cell} ${Math.floor(i / COLS) + 1},${(i % COLS) + 1}${cell.flag ? `, ${t.flagged}` : ''}`}
            onClick={() => press(i, flagMode)}
            onContextMenu={(event) => {
              event.preventDefault()
              press(i, true)
            }}
          >
            {cell.open ? (cell.mine ? '✹' : cell.count || '') : cell.flag ? '⚑' : ''}
          </button>
        ))}
      </div>
      <p role="status">{status === 'won' ? t.won : status === 'lost' ? t.lost : ' '}</p>
    </div>
  )
}

export default Minesweeper

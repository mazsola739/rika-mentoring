import { evaluate } from '../evaluate.js'

// Six rows of five tiles: the guesses so far, the word being typed, and empty rows.
function Board({ guesses, current, answer, shake }) {
  return (
    <div className="five__board" role="grid">
      {Array.from({ length: 6 }, (_, row) => {
        const done = row < guesses.length
        const word = done ? guesses[row] : row === guesses.length ? current : ''
        const states = done ? evaluate(word, answer) : []
        return (
          <div key={row} className={shake && row === guesses.length ? 'five__row is-shaking' : 'five__row'} role="row">
            {Array.from({ length: 5 }, (_, col) => (
              <div
                key={col}
                role="gridcell"
                className={`five__tile${word[col] ? ' is-filled' : ''}${done ? ` is-${states[col]}` : ''}`}
                style={{ '--col': col }}
              >
                {word[col]}
              </div>
            ))}
          </div>
        )
      })}
    </div>
  )
}

export default Board

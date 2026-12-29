const ROWS = [[...'qwertyuiop'], [...'asdfghjkl'], ['Enter', ...'zxcvbnm', 'Backspace']]
const LABELS = { Enter: 'Enter', Backspace: '⌫' }

// An on-screen keyboard whose letters take the colour of what we know about them.
function Keyboard({ states, onKey }) {
  return (
    <div className="five__keyboard" onMouseDown={(event) => event.preventDefault()}>
      {ROWS.map((row, i) => (
        <div key={i} className="five__keys">
          {row.map((key) => (
            <button
              key={key}
              type="button"
              className={`five__key${key.length > 1 ? ' five__key--wide' : ''}${states[key] ? ` is-${states[key]}` : ''}`}
              onClick={() => onKey(key)}
            >
              {LABELS[key] ?? key}
            </button>
          ))}
        </div>
      ))}
    </div>
  )
}

export default Keyboard

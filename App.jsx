import { useEffect, useState } from 'react'
import { useText } from '@shared/i18n.js'
import './app.css'
import Button from './components/Button.jsx'
import Display from './components/Display.jsx'
import {
  INITIAL,
  pressBackspace,
  pressDecimal,
  pressDigit,
  pressEquals,
  pressNegate,
  pressOperator,
} from './calc.js'
import { TEXT } from './text.js'

// The keyboard keys that mean an operator.
const KEY_OPERATORS = { '+': '+', '-': '-', '*': '×', '/': '÷' }

function App() {
  const t = useText(TEXT)
  const [calc, setCalc] = useState(INITIAL)
  const [history, setHistory] = useState([])

  const digit = (d) => setCalc(pressDigit(calc, d))
  const operator = (op) => setCalc(pressOperator(calc, op))

  const equals = () => {
    const next = pressEquals(calc)
    if (next === calc) return
    setHistory([`${calc.stored} ${calc.operator} ${calc.display} = ${next.display}`, ...history].slice(0, 5))
    setCalc(next)
  }

  // Keyboard: digits, the four operators, Enter, Backspace, Escape. No dependency list: the listener is renewed
  // after every draw, so it always sees the current state.
  useEffect(() => {
    const onKey = (event) => {
      const { key } = event
      if (/^\d$/.test(key)) digit(key)
      else if (key === '.' || key === ',') setCalc(pressDecimal(calc))
      else if (key in KEY_OPERATORS) {
        event.preventDefault()
        operator(KEY_OPERATORS[key])
      } else if (key === 'Enter' || key === '=') {
        event.preventDefault()
        equals()
      } else if (key === 'Backspace') setCalc(pressBackspace(calc))
      else if (key === 'Escape') setCalc(INITIAL)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <main className="calc">
      <h1 className="calc__title">{t.title}</h1>
      <Display value={calc.display} expression={calc.operator ? `${calc.stored} ${calc.operator}` : ''} />
      <div className="calc__keys">
        <Button label="C" className="calc__button--function" onClick={() => setCalc(INITIAL)} />
        <Button label="±" className="calc__button--function" onClick={() => setCalc(pressNegate(calc))} />
        <Button label="⌫" className="calc__button--function" onClick={() => setCalc(pressBackspace(calc))} />
        <Button label="÷" className="calc__button--operator" onClick={() => operator('÷')} />
        <Button label="7" onClick={() => digit('7')} />
        <Button label="8" onClick={() => digit('8')} />
        <Button label="9" onClick={() => digit('9')} />
        <Button label="×" className="calc__button--operator" onClick={() => operator('×')} />
        <Button label="4" onClick={() => digit('4')} />
        <Button label="5" onClick={() => digit('5')} />
        <Button label="6" onClick={() => digit('6')} />
        <Button label="-" className="calc__button--operator" onClick={() => operator('-')} />
        <Button label="1" onClick={() => digit('1')} />
        <Button label="2" onClick={() => digit('2')} />
        <Button label="3" onClick={() => digit('3')} />
        <Button label="+" className="calc__button--operator" onClick={() => operator('+')} />
        <Button label="0" className="calc__button--wide" onClick={() => digit('0')} />
        <Button label="." onClick={() => setCalc(pressDecimal(calc))} />
        <Button label="=" className="calc__button--equals" onClick={equals} />
      </div>
      {history.length > 0 && (
        <ul className="calc__history" aria-label={t.history}>
          {history.map((entry, index) => (
            <li key={index}>{entry}</li>
          ))}
        </ul>
      )}
    </main>
  )
}

export default App

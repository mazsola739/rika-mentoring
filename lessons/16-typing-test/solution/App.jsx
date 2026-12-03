import { useEffect, useRef, useState } from 'react'
import { useText } from '@shared/i18n.js'
import './app.css'
import Passage from './components/Passage.jsx'
import { speed } from './stats.js'
import { useLocalStorage } from './useLocalStorage.js'
import { TEXT } from './text.js'

const MODES = ['passage', 30, 60]
const pick = (list) => list[Math.floor(Math.random() * list.length)]
// A timed round needs enough text for a fast typist, so it joins three passages.
const makeText = (passages, mode) => Array.from({ length: mode === 'passage' ? 1 : 3 }, () => pick(passages)).join(' ')

function App() {
  const t = useText(TEXT)
  const [mode, setMode] = useState('passage')
  const [text, setText] = useState(() => makeText(t.passages, 'passage'))
  const [typed, setTyped] = useState('')
  const [status, setStatus] = useState('idle') // idle, running, done
  const [elapsed, setElapsed] = useState(0) // milliseconds
  const [history, setHistory] = useLocalStorage('typing-history', [])
  const startRef = useRef(0) // when the first letter was typed: a ref, because no screen shows it
  const inputRef = useRef(null)
  const limit = mode === 'passage' ? null : mode * 1000

  const restart = (nextMode = mode) => {
    setMode(nextMode)
    setText(makeText(t.passages, nextMode))
    setTyped('')
    setStatus('idle')
    setElapsed(0)
    inputRef.current.focus()
  }

  // The clock: while running, look at the time ten times a second.
  useEffect(() => {
    if (status !== 'running') return
    const timer = setInterval(() => setElapsed(Math.min(Date.now() - startRef.current, limit ?? Infinity)), 100)
    return () => clearInterval(timer)
  }, [status, limit])

  // A timed round ends when the time is up.
  useEffect(() => {
    if (status === 'running' && limit && elapsed >= limit) setStatus('done')
  }, [status, elapsed, limit])

  // When a round ends, its result goes into the history (the last 20 are kept).
  useEffect(() => {
    if (status !== 'done') return
    setHistory((old) => [...old, { ...speed(typed, text, elapsed), mode, at: Date.now() }].slice(-20))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status])

  const onType = (event) => {
    if (status === 'done') return
    const value = event.target.value
    if (status === 'idle') {
      startRef.current = Date.now()
      setStatus('running')
    }
    setTyped(value)
    if (value.length >= text.length) {
      setElapsed(Date.now() - startRef.current)
      setStatus('done')
    }
  }

  const result = speed(typed, text, elapsed)
  const best = Math.max(1, ...history.map((item) => item.wpm))
  const shownTime = limit ? Math.ceil((limit - elapsed) / 1000) : Math.floor(elapsed / 1000)

  return (
    <main className="typing">
      <h1 className="typing__title">{t.title}</h1>

      <div className="typing__modes">
        {MODES.map((name) => (
          <button
            key={name}
            type="button"
            className={mode === name ? 'typing__mode is-active' : 'typing__mode'}
            aria-pressed={mode === name}
            onClick={() => restart(name)}
          >
            {t.modes[name]}
          </button>
        ))}
      </div>

      <dl className="typing__stats">
        <div className="typing__stat">
          <dt>{t.time}</dt>
          <dd>{shownTime} s</dd>
        </div>
        <div className="typing__stat">
          <dt>{t.wpm}</dt>
          <dd>{result.wpm}</dd>
        </div>
        <div className="typing__stat">
          <dt>{t.accuracy}</dt>
          <dd>{result.accuracy}%</dd>
        </div>
      </dl>

      <Passage text={text} typed={typed} />
      <textarea
        ref={inputRef}
        className="typing__input typing__area"
        value={typed}
        placeholder={t.placeholder}
        autoFocus
        onChange={onType}
        aria-label={t.title}
      />

      {status === 'done' && (
        <div className="typing__result">
          <span>{t.result(result.wpm, result.accuracy)}</span>
          <button type="button" className="typing__button" onClick={() => restart()}>
            {t.again}
          </button>
        </div>
      )}

      <section className="typing__history">
        <h2 className="typing__status">{t.history}</h2>
        {history.length === 0 ? (
          <p className="typing__status">{t.noHistory}</p>
        ) : (
          <>
            <div className="typing__chart">
              {history.map((item) => (
                <div key={item.at} className="typing__bar" style={{ height: `${(item.wpm / best) * 100}%` }} title={`${item.wpm}`} />
              ))}
            </div>
            <p className="typing__status">{t.best(best)}</p>
            <button type="button" className="typing__button typing__button--ghost" onClick={() => setHistory([])}>
              {t.clear}
            </button>
          </>
        )}
      </section>
    </main>
  )
}

export default App

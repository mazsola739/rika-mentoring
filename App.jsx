import { useEffect, useState } from 'react'
import { useText } from '@shared/i18n.js'
import './app.css'
import Board from './components/Board.jsx'
import Keyboard from './components/Keyboard.jsx'
import { evaluate, letterStates } from './evaluate.js'
import { useLocalStorage } from './useLocalStorage.js'
import { WORDS } from './words.js'
import { TEXT } from './text.js'

const TRIES = 6
const EMOJI = { correct: '🟩', present: '🟨', absent: '⬛' }
const todayISO = () => new Date().toISOString().slice(0, 10)
const randomWord = () => WORDS[Math.floor(Math.random() * WORDS.length)]
// The same word for everybody on the same day: the day number picks a place in the list.
const dailyWord = (date) => WORDS[Math.floor(new Date(`${date}T00:00:00Z`).getTime() / 86400000) % WORDS.length]

function App() {
  const t = useText(TEXT)
  const today = todayISO()
  const [saved, setSaved] = useLocalStorage('five-daily', { date: '', guesses: [] })
  const [stats, setStats] = useLocalStorage('five-stats', { played: 0, won: 0, streak: 0, best: 0 })
  const [daily, setDaily] = useState(true)
  const [answer, setAnswer] = useState(() => dailyWord(today))
  const [guesses, setGuesses] = useState(() => (saved.date === today ? saved.guesses : []))
  const [current, setCurrent] = useState('')
  const [message, setMessage] = useState('')
  const [shake, setShake] = useState(false)

  const won = guesses.includes(answer)
  const lost = !won && guesses.length === TRIES
  const over = won || lost

  const flash = (text) => {
    setMessage(text)
    setShake(true)
    setTimeout(() => setShake(false), 400)
  }

  const recordResult = (win) => {
    const streak = win ? stats.streak + 1 : 0
    setStats({ played: stats.played + 1, won: stats.won + (win ? 1 : 0), streak, best: Math.max(stats.best, streak) })
  }

  const submit = () => {
    if (current.length < 5) return flash(t.tooShort)
    if (!WORDS.includes(current)) return flash(t.unknown)
    const next = [...guesses, current]
    setGuesses(next)
    setCurrent('')
    setMessage('')
    if (daily) {
      setSaved({ date: today, guesses: next })
      if (next.includes(answer) || next.length === TRIES) recordResult(next.includes(answer))
    }
  }

  const handleKey = (key) => {
    if (over) return
    if (key === 'Backspace') setCurrent(current.slice(0, -1))
    else if (key === 'Enter') submit()
    else if (/^[a-z]$/i.test(key) && current.length < 5) setCurrent(current + key.toLowerCase())
  }

  // No dependency list: the listener is attached again after every draw, so it always sees the current state.
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      handleKey(event.key)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  const startPractice = () => {
    setDaily(false)
    setAnswer(randomWord())
    setGuesses([])
    setCurrent('')
    setMessage('')
  }

  const startDaily = () => {
    setDaily(true)
    setAnswer(dailyWord(today))
    setGuesses(saved.date === today ? saved.guesses : [])
    setCurrent('')
    setMessage('')
  }

  const share = async () => {
    const rows = guesses.map((guess) => evaluate(guess, answer).map((state) => EMOJI[state]).join('')).join('\n')
    await navigator.clipboard.writeText(`${t.title} ${won ? guesses.length : 'X'}/${TRIES}\n${rows}`)
    setMessage(t.copied)
  }

  return (
    <main className="five">
      <h1 className="five__title">{t.title}</h1>
      <p className="five__status">{t.hint}</p>

      <Board guesses={guesses} current={current} answer={answer} shake={shake} />
      <p className="five__message" aria-live="polite">
        {message || (won ? t.won : lost ? t.lost(answer.toUpperCase()) : '')}
      </p>

      <Keyboard states={letterStates(guesses, answer)} onKey={handleKey} />

      <div className="five__actions" onMouseDown={(event) => event.preventDefault()}>
        {over && (
          <button type="button" className="five__button" onClick={share}>
            {t.share}
          </button>
        )}
        <button type="button" className="five__button five__button--ghost" onClick={startPractice}>
          {t.practice}
        </button>
        {!daily && (
          <button type="button" className="five__button five__button--ghost" onClick={startDaily}>
            {t.daily}
          </button>
        )}
      </div>

      <dl className="five__stats">
        <div>
          <dt>{t.played}</dt>
          <dd>{stats.played}</dd>
        </div>
        <div>
          <dt>{t.wins}</dt>
          <dd>{stats.won}</dd>
        </div>
        <div>
          <dt>{t.streak}</dt>
          <dd>{stats.streak}</dd>
        </div>
        <div>
          <dt>{t.best}</dt>
          <dd>{stats.best}</dd>
        </div>
      </dl>
    </main>
  )
}

export default App

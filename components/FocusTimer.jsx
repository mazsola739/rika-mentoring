import { useEffect, useState } from 'react'
import { useText } from '@shared/i18n.js'
import { TEXT } from '../text.js'

const clock = (seconds) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`

// A countdown. It reads the real clock (an end time), so it stays right even if the tab sleeps.
const FocusTimer = ({ onDone }) => {
  const t = useText(TEXT)
  const [minutes, setMinutes] = useState(25)
  const [left, setLeft] = useState(25 * 60)
  const [endsAt, setEndsAt] = useState(null) // null: not running

  useEffect(() => {
    if (endsAt === null) return
    const id = setInterval(() => {
      const seconds = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000))
      setLeft(seconds)
      if (seconds === 0) {
        setEndsAt(null)
        onDone(minutes)
      }
    }, 250)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endsAt])

  const chooseMinutes = (value) => {
    setMinutes(value)
    setLeft(value * 60)
  }
  const reset = () => {
    setEndsAt(null)
    setLeft(minutes * 60)
  }

  return (
    <section className="room__card room__timer">
      <h2 className="room__heading">{t.focus}</h2>
      <div className="room__clock" role="timer">
        {clock(left)}
      </div>
      <div className="room__row">
        <label>
          {t.minutes}{' '}
          <input className="room__input" style={{ width: 70 }} type="number" min="1" max="90" value={minutes} disabled={endsAt !== null} onChange={(event) => chooseMinutes(Math.max(1, Number(event.target.value)))} />
        </label>
        {endsAt === null ? (
          <button type="button" className="room__button" onClick={() => setEndsAt(Date.now() + left * 1000)}>
            {t.startTimer}
          </button>
        ) : (
          <button type="button" className="room__button" onClick={() => setEndsAt(null)}>
            {t.pauseTimer}
          </button>
        )}
        <button type="button" className="room__button room__button--ghost" onClick={reset}>
          {t.resetTimer}
        </button>
      </div>
    </section>
  )
}

export default FocusTimer

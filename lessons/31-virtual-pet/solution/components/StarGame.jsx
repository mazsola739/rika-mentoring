import { useEffect, useState } from 'react'
import { useText } from '@shared/i18n.js'
import { TEXT } from '../text.js'

const randomSpot = () => ({ x: Math.random() * 85, y: Math.random() * 70 })

// A 10-second game: click the star as often as you can. The score goes up to the parent when time is over.
const StarGame = ({ onFinish }) => {
  const t = useText(TEXT)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(10)
  const [score, setScore] = useState(0)
  const [spot, setSpot] = useState(randomSpot)
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!playing) return
    if (time === 0) {
      setPlaying(false)
      setMessage(t.reward(score))
      onFinish(score)
      return
    }
    const id = setTimeout(() => setTime(time - 1), 1000)
    return () => clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, time])

  const start = () => {
    setScore(0)
    setTime(10)
    setMessage('')
    setPlaying(true)
  }

  const catchStar = () => {
    setScore(score + 1)
    setSpot(randomSpot())
  }

  return (
    <section className="pet__card pet__game">
      <h2 className="pet__stage-name">{t.game}</h2>
      <div className="pet__arena">
        {playing && (
          <button type="button" className="pet__star" style={{ left: `${spot.x}%`, top: `${spot.y}%` }} onClick={catchStar} aria-label="star">
            <svg viewBox="0 0 24 24">
              <path d="M12 2l3 7 7 .8-5.3 4.7 1.6 7.2L12 18l-6.3 3.7 1.6-7.2L2 9.8 9 9z" fill="#feb800" />
            </svg>
          </button>
        )}
      </div>
      <p className="pet__hint">{playing ? `${t.timeLeft(time)} · ${t.score(score)}` : message || t.gameHint}</p>
      {!playing && (
        <button type="button" className="pet__button pet__button--ghost" onClick={start}>
          {t.start}
        </button>
      )}
    </section>
  )
}

export default StarGame

import { useState } from 'react'
import Pet from './Pet.jsx'

const SPOTS = 3
const ROUNDS = 3
const randomSpot = () => Math.floor(Math.random() * SPOTS)

const Bush = () => (
  <svg className="vp-bush" viewBox="0 0 100 70" aria-hidden="true">
    <path d="M8 66 Q0 42 22 36 Q22 14 46 16 Q60 0 76 16 Q100 16 94 42 Q102 62 90 66 Z" fill="#017B6B" />
    <path d="M30 40 Q34 28 46 30 M58 26 Q68 22 74 32 M18 56 Q24 48 34 52" fill="none" stroke="#01C5AC" strokeWidth="4" strokeLinecap="round" />
  </svg>
)

// Mini-game 1: the pet hides behind one of three bushes. Three rounds, one guess each.
const HideAndSeek = ({ pet, onFinish, t }) => {
  const g = t.seek
  const [round, setRound] = useState(1)
  const [spot, setSpot] = useState(randomSpot) // where the pet hides in this round
  const [picked, setPicked] = useState(null) // the bush you chose, null while you think
  const [found, setFound] = useState(0)
  const revealed = picked !== null
  const over = revealed && round === ROUNDS

  const pick = (index) => {
    if (revealed) return
    const score = found + (index === spot ? 1 : 0)
    setPicked(index)
    setFound(score)
    // The result goes to the parent from the click itself, not from an effect.
    if (round === ROUNDS) onFinish(score, ROUNDS)
  }

  const nextRound = () => {
    setRound(round + 1)
    setSpot(randomSpot())
    setPicked(null)
  }

  let status = g.where(pet.name)
  if (revealed) status = picked === spot ? g.found(pet.name) : g.missed(pet.name)

  return (
    <div className="vp-game">
      <div className="vp-game__head">
        <h5>{g.title}</h5>
        <span>
          {g.round(round, ROUNDS)} · {g.score(found)}
        </span>
      </div>
      <p className="vp-game__status" aria-live="polite">
        {status}
        {over && <> {g.result(found, ROUNDS)}</>}
      </p>
      <div className="vp-seek">
        {g.spots.map((label, index) => (
          <button
            key={label}
            type="button"
            className={`vp-seek__spot${revealed && index === picked ? ' is-picked' : ''}`}
            aria-label={label}
            aria-disabled={revealed}
            onClick={() => pick(index)}
          >
            {revealed && index === spot && (
              <span className="vp-seek__peek" aria-hidden="true">
                <Pet color={pet.color} mood="happy" stage="baby" label="" />
              </span>
            )}
            <Bush />
          </button>
        ))}
      </div>
      {revealed && !over && (
        <button type="button" className="btn" onClick={nextRound}>
          {g.next}
        </button>
      )}
    </div>
  )
}

export default HideAndSeek

import { useEffect, useState } from 'react'

// Every pad has a colour *and* a shape, so the game works without telling colours apart.
const PADS = [
  { key: 'magenta', color: '#F70677', shape: <circle cx="20" cy="20" r="11" /> },
  { key: 'gold', color: '#FEB800', shape: <path d="M20 8 L32 31 H8 Z" /> },
  { key: 'turquoise', color: '#01C5AC', shape: <rect x="9" y="9" width="22" height="22" rx="3" /> },
  { key: 'sky', color: '#0197D8', shape: <path d="M20 6 L24 16 L34 16 L26 23 L29 33 L20 27 L11 33 L14 23 L6 16 L16 16 Z" /> },
]
const ROUNDS = 3
const FIRST_LENGTH = 3 // round 1 shows 3 pads, round 2 shows 4, round 3 shows 5
const STEP = 800 // ms between two pads of the show
const LIT = 500 // ms a pad stays lit

const randomSequence = (length) => Array.from({ length }, () => Math.floor(Math.random() * PADS.length))

// Mini-game 2: the pads light up one by one, then you press them in the same order.
const ColorMemory = ({ onFinish, t }) => {
  const g = t.memory
  const [round, setRound] = useState(1)
  const [sequence, setSequence] = useState(() => randomSequence(FIRST_LENGTH))
  const [phase, setPhase] = useState('show') // 'show' → 'input' → the next round, or 'over'
  const [shown, setShown] = useState(null) // the pad lit during the show
  const [pressed, setPressed] = useState(null) // { pad }: a short flash when you press a pad
  const [step, setStep] = useState(0) // how many pads of the sequence you got right
  const [score, setScore] = useState(0)
  const [result, setResult] = useState(null) // 'wrong' or 'perfect' at the end

  // The show: a timer for every pad turns it on and off. The cleanup clears all of them,
  // so closing the game in the middle leaves no timer behind.
  useEffect(() => {
    if (phase !== 'show') return
    const timers = sequence.flatMap((pad, i) => [
      setTimeout(() => setShown(pad), 600 + i * STEP),
      setTimeout(() => setShown(null), 600 + i * STEP + LIT),
    ])
    timers.push(setTimeout(() => setPhase('input'), 600 + sequence.length * STEP))
    return () => timers.forEach(clearTimeout)
  }, [phase, sequence])

  // The flash of a pressed pad goes out after a moment.
  useEffect(() => {
    if (!pressed) return
    const timer = setTimeout(() => setPressed(null), 250)
    return () => clearTimeout(timer)
  }, [pressed])

  const finish = (outcome, finalScore) => {
    setPhase('over')
    setResult(outcome)
    onFinish(finalScore, ROUNDS)
  }

  const press = (pad) => {
    if (phase !== 'input') return
    setPressed({ pad }) // a new object every time, so the flash effect runs again
    if (pad !== sequence[step]) {
      finish('wrong', score)
    } else if (step + 1 < sequence.length) {
      setStep(step + 1)
    } else if (round === ROUNDS) {
      // the last sequence was right too
      setScore(score + 1)
      finish('perfect', score + 1)
    } else {
      // the whole sequence was right: one point, then a longer sequence
      setScore(score + 1)
      setRound(round + 1)
      setSequence(randomSequence(FIRST_LENGTH + round))
      setStep(0)
      setPhase('show')
    }
  }

  const lit = phase === 'show' ? shown : pressed?.pad
  let status = g.watch
  if (phase === 'show' && shown !== null) status = g.watchPad(g.pads[PADS[shown].key])
  if (phase === 'input') status = g.yourTurn(step + 1, sequence.length)
  if (phase === 'over') status = `${g[result]} ${g.result(score, ROUNDS)}`

  return (
    <div className="vp-game">
      <div className="vp-game__head">
        <h5>{g.title}</h5>
        <span>{g.round(round, ROUNDS)}</span>
      </div>
      <p className="vp-hint">{g.intro}</p>
      <p className="vp-game__status" aria-live="polite">
        {status}
      </p>
      <div className="vp-memory">
        {PADS.map((pad, index) => (
          <button
            key={pad.key}
            type="button"
            className={`vp-memory__pad${lit === index ? ' is-lit' : ''}`}
            style={{ '--pad': pad.color }}
            aria-label={g.pads[pad.key]}
            aria-disabled={phase !== 'input'}
            onClick={() => press(index)}
          >
            <svg viewBox="0 0 40 40" aria-hidden="true">
              {pad.shape}
            </svg>
          </button>
        ))}
      </div>
    </div>
  )
}

export default ColorMemory

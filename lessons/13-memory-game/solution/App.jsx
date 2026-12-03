import { useEffect, useState } from 'react'
import { useText } from '@shared/i18n.js'
import './app.css'
import Card from './components/Card.jsx'
import { makeDeck } from './deck.js'
import { TEXT } from './text.js'
import { useLocalStorage } from './useLocalStorage.js'

const PAIR_OPTIONS = [4, 6, 8]

function App() {
  const t = useText(TEXT)
  const [pairs, setPairs] = useState(8)
  const [cards, setCards] = useState(() => makeDeck(8))
  const [flipped, setFlipped] = useState([]) // ids of the cards that are face up and not yet matched
  const [moves, setMoves] = useState(0)
  const [best, setBest] = useLocalStorage('memory-best', {}) // fewest moves for each number of pairs

  const faceUp = flipped.map((id) => cards.find((card) => card.id === id))
  const mismatch = faceUp.length === 2 && faceUp[0].symbol !== faceUp[1].symbol
  const won = cards.every((card) => card.matched)

  const flip = (id) => {
    if (flipped.length === 2 || flipped.includes(id)) return
    if (flipped.length === 1) setMoves(moves + 1) // two cards turned = one move
    setFlipped([...flipped, id])
  }

  const newGame = (nextPairs) => {
    setPairs(nextPairs)
    setCards(makeDeck(nextPairs))
    setFlipped([])
    setMoves(0)
  }

  // When two cards are up: a pair stays, a miss turns back after a moment.
  useEffect(() => {
    if (flipped.length !== 2) return
    if (!mismatch) {
      const next = cards.map((card) => (flipped.includes(card.id) ? { ...card, matched: true } : card))
      setCards(next)
      setFlipped([])
      if (next.every((card) => card.matched) && (!best[pairs] || moves < best[pairs])) {
        setBest({ ...best, [pairs]: moves })
      }
      return
    }
    const timer = setTimeout(() => setFlipped([]), 900)
    return () => clearTimeout(timer)
  }, [flipped])

  return (
    <main className="memory">
      <h1 className="memory__title">{t.title}</h1>

      <div className="memory__bar">
        <label>
          {t.pairs}:{' '}
          <select className="memory__select" value={pairs} onChange={(event) => newGame(Number(event.target.value))}>
            {PAIR_OPTIONS.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <span>{t.moves(moves)}</span>
        <span>{t.best(best[pairs])}</span>
      </div>

      <div className="memory__board">
        {cards.map((card) => (
          <Card
            key={card.id}
            card={card}
            faceUp={card.matched || flipped.includes(card.id)}
            miss={mismatch && flipped.includes(card.id)}
            onFlip={() => flip(card.id)}
          />
        ))}
      </div>

      {won && (
        <p className="memory__win" role="status">
          <strong>{t.won}</strong>
          {t.wonIn(moves)}
        </p>
      )}
      <button type="button" className="memory__button" onClick={() => newGame(pairs)}>
        {t.newGame}
      </button>
    </main>
  )
}

export default App

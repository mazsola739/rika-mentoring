import { useEffect } from 'react'
import { useText } from '@shared/i18n.js'
import './app.css'
import Card from './components/Card.jsx'
import { CARDS } from './cards.js'
import { shuffle } from './shuffle.js'
import { TEXT } from './text.js'
import { useLocalStorage } from './useLocalStorage.js'

const CARD_IDS = CARDS.map((card) => card.id)

function App() {
  const t = useText(TEXT)
  const [order, setOrder] = useLocalStorage('flashcards-order', CARD_IDS)
  const [index, setIndex] = useLocalStorage('flashcards-index', 0)
  const [known, setKnown] = useLocalStorage('flashcards-known', [])

  const deck = order.map((id) => CARDS.find((card) => card.id === id))
  const card = deck[index]
  const count = deck.length

  const go = (step) => setIndex((index + step + count) % count)

  const answer = (isKnown) => {
    const rest = known.filter((id) => id !== card.id)
    setKnown(isKnown ? [...rest, card.id] : rest)
    go(1)
  }

  // Arrow keys browse. No dependency list: the listener is renewed after every draw, so `go` is always current.
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'ArrowRight') go(1)
      if (event.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <main className="fc">
      <h1 className="fc__title">{t.title}</h1>

      <p className="fc__counter">
        {index + 1} / {count}
      </p>
      <Card key={card.id} card={card} />

      <div className="fc__verdict">
        <button type="button" className="fc__button fc__button--ghost" onClick={() => answer(false)}>
          {t.again}
        </button>
        <button type="button" className="fc__button" onClick={() => answer(true)}>
          {t.known}
        </button>
      </div>

      <div className="fc__nav">
        <button type="button" className="fc__button fc__button--ghost" onClick={() => go(-1)}>
          {t.prev}
        </button>
        <button
          type="button"
          className="fc__button fc__button--ghost"
          onClick={() => {
            setOrder(shuffle(CARD_IDS))
            setIndex(0)
          }}
        >
          {t.shuffle}
        </button>
        <button type="button" className="fc__button fc__button--ghost" onClick={() => go(1)}>
          {t.next}
        </button>
      </div>

      <div className="fc__bar" role="img" aria-label={t.progress(known.length, count)}>
        <i style={{ width: `${(known.length / count) * 100}%` }} />
      </div>
      <p className="fc__status">{t.progress(known.length, count)}</p>
      <p className="fc__status">{t.keys}</p>
      <button
        type="button"
        className="fc__button fc__button--ghost"
        onClick={() => {
          setKnown([])
          setIndex(0)
        }}
      >
        {t.reset}
      </button>
    </main>
  )
}

export default App

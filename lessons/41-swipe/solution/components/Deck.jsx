import { useEffect, useRef, useState } from 'react'
import SwipeCard from './SwipeCard.jsx'

// A stack of cards: the first one can be swiped, the next two peek out from behind it.
const Deck = ({ cards, t, onSwipe, onUndo, canUndo }) => {
  const [leaving, setLeaving] = useState(0) // 0 = nothing, 1 = off to the right, -1 = off to the left
  const timer = useRef(null)
  const top = cards[0]

  useEffect(() => () => clearTimeout(timer.current), [])

  // Let the card fly off first, then tell the app (after the animation).
  const leave = (dir) => {
    if (leaving || !top) return
    setLeaving(dir)
    timer.current = setTimeout(() => {
      setLeaving(0)
      onSwipe(top, dir > 0)
    }, 220)
  }

  const onKeyDown = (event) => {
    if (event.key === 'ArrowRight') leave(1)
    if (event.key === 'ArrowLeft') leave(-1)
  }

  return (
    <div className="swipe__deck" tabIndex={0} onKeyDown={onKeyDown} aria-label={t.swipeHint}>
      <div className="swipe__stack">
        {cards
          .slice(1, 3)
          .map((card, i) => (
            <article key={card.id} className="swipe__card swipe__card--behind" style={{ transform: `translateY(${(i + 1) * 12}px) scale(${1 - (i + 1) * 0.05})`, zIndex: -i }}>
              <img className="swipe__image" src={card.image} alt="" />
            </article>
          ))
          .reverse()}
        {top ? <SwipeCard key={top.id} card={top} leaving={leaving} t={t} onLeave={leave} /> : <p className="swipe__done">{t.done}</p>}
      </div>
      <div className="swipe__buttons">
        <button type="button" className="swipe__round swipe__round--nope" aria-label={t.nope} onClick={() => leave(-1)} disabled={!top}>
          ✕
        </button>
        <button type="button" className="swipe__round swipe__round--undo" aria-label={t.undo} onClick={onUndo} disabled={!canUndo}>
          ↺
        </button>
        <button type="button" className="swipe__round swipe__round--like" aria-label={t.like} onClick={() => leave(1)} disabled={!top}>
          ♥
        </button>
      </div>
      <p className="swipe__meta">{t.swipeHint}</p>
    </div>
  )
}

export default Deck

import { useRef, useState } from 'react'

const THRESHOLD = 110
const clamp = (value, low, high) => Math.min(Math.max(value, low), high)

// The top card. A drag moves it; letting go past the threshold tells the deck to send it away (`onLeave`).
const SwipeCard = ({ card, leaving, t, onLeave }) => {
  const [drag, setDrag] = useState({ x: 0, y: 0, active: false })
  const start = useRef(null)

  const down = (event) => {
    if (leaving) return
    event.currentTarget.setPointerCapture(event.pointerId)
    start.current = { x: event.clientX, y: event.clientY }
    setDrag({ x: 0, y: 0, active: true })
  }

  const move = (event) => {
    if (!start.current) return
    setDrag({ x: event.clientX - start.current.x, y: event.clientY - start.current.y, active: true })
  }

  const up = () => {
    if (!start.current) return
    start.current = null
    if (Math.abs(drag.x) > THRESHOLD) onLeave(drag.x > 0 ? 1 : -1)
    setDrag({ x: 0, y: 0, active: false })
  }

  // While it leaves (a drag, a button or a key) it flies off to the side; otherwise it follows the pointer.
  const x = leaving ? leaving * 700 : drag.x
  const y = leaving ? 0 : drag.y * 0.3
  const style = {
    transform: `translate(${x}px, ${y}px) rotate(${x / 18}deg)`,
    transition: drag.active ? 'none' : 'transform 0.22s ease-out',
  }
  const mood = leaving ? leaving * 100 : drag.x
  const likeOpacity = clamp(mood / THRESHOLD, 0, 1)
  const nopeOpacity = clamp(-mood / THRESHOLD, 0, 1)

  return (
    <article className="swipe__card swipe__card--top" style={style} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      <img className="swipe__image" src={card.image} alt="" draggable={false} />
      <span className="swipe__stamp swipe__stamp--like" style={{ opacity: likeOpacity }}>
        {t.like_stamp}
      </span>
      <span className="swipe__stamp swipe__stamp--nope" style={{ opacity: nopeOpacity }}>
        {t.nope_stamp}
      </span>
      <div className="swipe__body">
        <h2 className="swipe__name">{card.title}</h2>
        <p className="swipe__line">{card.line}</p>
        <p className="swipe__text">{card.text}</p>
      </div>
    </article>
  )
}

export default SwipeCard

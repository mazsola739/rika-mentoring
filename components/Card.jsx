import { useText } from '@shared/i18n.js'
import { TEXT } from '../text.js'
import './Card.css'

function Card({ card, faceUp, miss, onFlip }) {
  const t = useText(TEXT)
  const className = ['memory__card', faceUp && 'is-up', card.matched && 'is-matched', miss && 'is-miss']
    .filter(Boolean)
    .join(' ')

  return (
    <button type="button" className={className} aria-label={faceUp ? card.symbol : t.hidden} disabled={card.matched} onClick={onFlip}>
      <span className="memory__inner">
        <span className="memory__face memory__face--back" aria-hidden="true">
          ?
        </span>
        <span className="memory__face memory__face--front" aria-hidden="true">
          {card.symbol}
        </span>
      </span>
    </button>
  )
}

export default Card

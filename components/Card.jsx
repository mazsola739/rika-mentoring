import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import { TEXT } from '../text.js'
import './Card.css'

function Card({ card }) {
  const t = useText(TEXT)
  const [flipped, setFlipped] = useState(false)

  return (
    <button type="button" className="card" aria-pressed={flipped} onClick={() => setFlipped(!flipped)}>
      <span className={flipped ? 'card__inner is-flipped' : 'card__inner'}>
        <span className="card__face">
          <small>{t.question}</small>
          {card.question}
        </span>
        <span className="card__face card__face--back">
          <small>{t.answer}</small>
          {card.answer}
        </span>
      </span>
    </button>
  )
}

export default Card

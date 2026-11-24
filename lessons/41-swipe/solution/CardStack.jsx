import SwipeCard from './SwipeCard.jsx'

// The first cards of the deck, drawn on top of each other (the top card is the first one).
// While the top card flies off, one more card is drawn, so the stack never looks thinner.
// leaving: { showId, choice } or null
const CardStack = ({ deck, leaving, onSwipe, onLeft, label }) => {
  const visible = deck.slice(0, leaving ? 4 : 3)

  return (
    <div className="sw-deck" role="group" aria-label={label}>
      {visible.map((show, index) => (
        <SwipeCard
          key={show.id}
          show={show}
          isTop={index === 0}
          depth={leaving ? Math.max(0, index - 1) : index}
          layer={10 - index}
          leaving={index === 0 ? (leaving?.choice ?? null) : null}
          onSwipe={onSwipe}
          onLeft={onLeft}
        />
      ))}
    </div>
  )
}

export default CardStack

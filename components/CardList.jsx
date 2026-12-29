const CardList = ({ title, cards, empty }) => (
  <section className="swipe__panel">
    <h2 className="swipe__heading">
      {title} <span className="swipe__count">{cards.length}</span>
    </h2>
    {cards.length === 0 ? (
      <p className="swipe__meta">{empty}</p>
    ) : (
      <ul className="swipe__list">
        {cards.map((card) => (
          <li key={card.id} className="swipe__item">
            <img className="swipe__thumb" src={card.image} alt="" />
            <span>
              <strong>{card.title}</strong>
              <span className="swipe__line"> {card.line}</span>
            </span>
          </li>
        ))}
      </ul>
    )}
  </section>
)

export default CardList

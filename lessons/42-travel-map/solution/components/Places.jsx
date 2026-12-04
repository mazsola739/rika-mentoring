import { islandById } from '../world.js'

const Places = ({ places, selected, t, onSelect }) => (
  <section className="trip__card">
    <h2 className="trip__heading">{t.places}</h2>
    {places.length === 0 ? (
      <p className="trip__meta">{t.noPlaces}</p>
    ) : (
      <ul className="trip__list">
        {places.map((place) => (
          <li key={place.id}>
            <button type="button" className={place.id === selected ? 'trip__row is-selected' : 'trip__row'} aria-pressed={place.id === selected} onClick={() => onSelect(place.id)}>
              <span className={place.status === 'been' ? 'trip__dot trip__dot--been' : 'trip__dot'} aria-hidden="true" />
              <span>
                <strong>{place.name}</strong>
                <span className="trip__meta"> {islandById(place.island)?.name}</span>
              </span>
              <span className="trip__tag">{place.status === 'been' ? t.been : t.want}</span>
            </button>
          </li>
        ))}
      </ul>
    )}
  </section>
)

export default Places

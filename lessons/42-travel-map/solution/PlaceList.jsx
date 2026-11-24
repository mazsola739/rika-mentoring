import { useLang, useText } from '@shared/i18n.js'
import { localize } from './places.js'
import { describeSpot } from './world.js'
import { TEXT } from './text.js'

const EditIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
    <path
      d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z M13.5 6.5l4 4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const TrashIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
    <path
      d="M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13 M10 11v5 M14 11v5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const PlaceItem = ({ place, selected, readOnly, onSelect, onToggle, onEdit, onDelete }) => {
  const lang = useLang()
  const t = useText(TEXT)
  const name = localize(place.name, lang)
  const note = localize(place.note, lang)
  const where = describeSpot(place, lang)

  return (
    <li className={`tm-item${selected ? ' is-selected' : ''}`} style={{ '--pin': `var(--tm-${place.status})` }}>
      <button type="button" className="tm-item__main" aria-pressed={selected} title={t.show(name)} onClick={() => onSelect(place)}>
        {place.photo ? (
          <img className="tm-item__photo" src={place.photo} alt="" />
        ) : (
          <span className="tm-item__pin" aria-hidden="true" />
        )}
        <span className="tm-item__text">
          <strong>{name}</strong>
          <span className="tm-item__status">
            <span className="tm-dot" aria-hidden="true" />
            {t.statuses[place.status]}
            <span className="tm-item__where">· {where.island ?? t.cloudSea}</span>
          </span>
          {note && <span className="tm-item__note">{note}</span>}
        </span>
      </button>
      {!readOnly && (
        <div className="tm-item__actions">
          <button type="button" className="tm-mini" onClick={() => onToggle(place)}>
            {place.status === 'want' ? t.markBeen : t.markWant}
          </button>
          <button type="button" className="tm-icon-btn" aria-label={t.edit(name)} title={t.edit(name)} onClick={() => onEdit(place)}>
            <EditIcon />
          </button>
          <button
            type="button"
            className="tm-icon-btn"
            aria-label={t.remove(name)}
            title={t.remove(name)}
            onClick={() => onDelete(place)}
          >
            <TrashIcon />
          </button>
        </div>
      )}
    </li>
  )
}

// The bucket list itself. A click on an item shows the place on the map.
const PlaceList = ({ places, selectedId, readOnly, emptyText, onSelect, onToggle, onEdit, onDelete }) => {
  if (places.length === 0) return <p className="tm-empty">{emptyText}</p>

  return (
    <ul className="tm-list">
      {places.map((place) => (
        <PlaceItem
          key={place.id}
          place={place}
          selected={place.id === selectedId}
          readOnly={readOnly}
          onSelect={onSelect}
          onToggle={onToggle}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </ul>
  )
}

export default PlaceList

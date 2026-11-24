import { useEffect, useMemo, useRef } from 'react'
import { Marker, Popup, useMap } from 'react-leaflet'
import { useLang, useText } from '@shared/i18n.js'
import { localize } from './places.js'
import { describeSpot } from './world.js'
import { flyTo, toLatLng } from './mapUnits.js'
import { PIN_ICONS } from './pinIcons.js'
import { TEXT } from './text.js'

// What the popup of a pin shows. React Leaflet renders it into Leaflet's popup with a portal,
// so it is ordinary React: the user's text is escaped like everywhere else.
const PlacePopup = ({ place, readOnly, onToggle, onEdit }) => {
  const lang = useLang()
  const t = useText(TEXT)
  const name = localize(place.name, lang)
  const note = localize(place.note, lang)
  const where = describeSpot(place, lang)

  return (
    <div className="tm-popup" style={{ '--pin': `var(--tm-${place.status})` }}>
      {place.photo && <img className="tm-popup__photo" src={place.photo} alt={t.photoOf(name)} width="220" height="140" />}
      <strong className="tm-popup__name">{name}</strong>
      <span className="tm-popup__status">
        <span className="tm-dot" aria-hidden="true" />
        {t.statuses[place.status]}
      </span>
      <span className="tm-popup__where">
        {where.island ? `${where.island} · ${where.region}` : t.cloudSea} · {where.square}
      </span>
      {note && <p className="tm-popup__note">{note}</p>}
      {!readOnly && (
        <div className="tm-popup__actions">
          <button type="button" className="tm-mini" onClick={() => onToggle(place)}>
            {place.status === 'want' ? t.markBeen : t.markWant}
          </button>
          <button type="button" className="tm-mini" onClick={() => onEdit(place)}>
            {t.editShort}
          </button>
        </div>
      )}
    </div>
  )
}

// One pin with its popup. `selected` comes from the app: a place chosen in the list flies into view.
const PlaceMarker = ({ place, selected, readOnly, onOpen, onClose, onToggle, onEdit }) => {
  const map = useMap() // the Leaflet map this marker is on, from MapContainer
  const lang = useLang()
  const t = useText(TEXT)
  const markerRef = useRef(null) // the Leaflet marker itself
  const title = `${localize(place.name, lang)} – ${t.statuses[place.status]}`
  // A new position object on every render would move the marker for nothing, so it is kept with useMemo.
  const position = useMemo(() => toLatLng(place), [place])

  // The title (the pin's name for screen readers and on hover) is read by Leaflet only once, so it is
  // kept up to date by hand when the language or the status changes.
  useEffect(() => {
    const marker = markerRef.current
    marker.options.title = title
    marker.getElement()?.setAttribute('title', title)
  }, [title])

  // Chosen in the list: fly to the place, then open its popup. A click on the pin opens the popup itself.
  useEffect(() => {
    const marker = markerRef.current
    if (!selected || marker.isPopupOpen()) return
    const open = () => marker.openPopup()
    map.closePopup()
    map.once('moveend', open)
    flyTo(map, marker.getLatLng())
    return () => map.off('moveend', open)
  }, [selected, map])

  return (
    <Marker
      ref={markerRef}
      position={position}
      icon={PIN_ICONS[place.status]}
      title={title}
      riseOnHover
      zIndexOffset={selected ? 1000 : 0}
      eventHandlers={{ popupopen: () => onOpen(place.id), popupclose: () => onClose(place.id) }}
    >
      <Popup minWidth={200} maxWidth={240} autoPanPadding={[16, 16]}>
        <PlacePopup place={place} readOnly={readOnly} onToggle={onToggle} onEdit={onEdit} />
      </Popup>
    </Marker>
  )
}

export default PlaceMarker

import { useEffect, useMemo } from 'react'
import { ImageOverlay, MapContainer, Marker, useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css' // Leaflet's own styles: without them the map falls apart
import { useLang } from '@shared/i18n.js'
import { MAX_ZOOM, MIN_ZOOM, PLACES_FIT, WORLD_BOUNDS, WORLD_FIT, boundsOf, toLatLng, toPoint } from './mapUnits.js'
import { drawWorldImage } from './worldImage.js'
import { PIN_ICONS } from './pinIcons.js'
import IslandHighlights from './IslandHighlights.jsx'
import PlaceMarker from './PlaceMarker.jsx'

// The map of the Huebloom Isles is one picture: a static file of the site, no map tiles from the internet.
// It will live in public/media/travel-map/ so it has a stable address. Set this to
// '../../../media/travel-map/huebloom-isles.webp' once the drawn map is there (10:7 landscape);
// while it is null, the app draws a simple map of its own (worldImage.js).
export const WORLD_IMAGE = null

// MapContainer gives its <div> only a className, so the map's name for screen readers is set here.
const MapLabel = ({ label, describedBy }) => {
  const map = useMap()
  useEffect(() => {
    const container = map.getContainer()
    container.setAttribute('role', 'region')
    container.setAttribute('aria-label', label)
    container.setAttribute('aria-describedby', describedBy)
  }, [map, label, describedBy])
  return null
}

// Leaflet measures its box once. When the box changes size (the page layout changes), it has to measure again.
const KeepMapSized = () => {
  const map = useMap()
  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize())
    observer.observe(map.getContainer())
    return () => observer.disconnect()
  }, [map])
  return null
}

// A click on the map, turned into map units.
const MapClicks = ({ onClick }) => {
  useMapEvents({ click: (e) => onClick(toPoint(e.latlng)) })
  return null
}

// The pin of the place being added or edited. It can be dragged; the keyboard way is the form's
// "Move the pin to the map centre" button.
const DraftMarker = ({ point, title, onMove }) => {
  const position = useMemo(() => toLatLng(point), [point])
  return (
    <Marker
      position={position}
      icon={PIN_ICONS.draft}
      draggable
      keyboard={false}
      title={title}
      zIndexOffset={2000}
      eventHandlers={{ dragend: (e) => onMove(toPoint(e.target.getLatLng())) }}
    />
  )
}

// `ref` hands the Leaflet map itself to the parent (for "New place", "Show all on map" and the island buttons).
// `startWith`: the places the first view shows (null: the whole world). React Leaflet reads `bounds` only
// when the map is created; later moves go through the map itself.
const MapView = ({
  ref,
  startWith = null,
  places,
  islandStatuses,
  colors,
  selectedId,
  draft,
  readOnly,
  label,
  hintId,
  draftTitle,
  onMapClick,
  onDraftMove,
  onOpen,
  onClose,
  onToggle,
  onEdit,
}) => {
  const lang = useLang()
  // The picture is drawn again only when the language changes (it has the island names on it).
  const image = useMemo(() => WORLD_IMAGE ?? drawWorldImage(lang), [lang])

  return (
    <MapContainer
      ref={ref}
      className="tm-map"
      crs={L.CRS.Simple}
      bounds={startWith ? boundsOf(startWith) : WORLD_BOUNDS}
      boundsOptions={startWith ? PLACES_FIT : WORLD_FIT}
      minZoom={MIN_ZOOM}
      maxZoom={MAX_ZOOM}
      zoomSnap={0.25}
      maxBounds={WORLD_BOUNDS.pad(0.1)}
      maxBoundsViscosity={1}
      attributionControl={false}
    >
      {/* tilePane: under everything else, where map tiles would go on a real-world map */}
      <ImageOverlay url={image} bounds={WORLD_BOUNDS} pane="tilePane" />
      <IslandHighlights statuses={islandStatuses} colors={colors} />
      {places.map((place) => (
        <PlaceMarker
          key={place.id}
          place={place}
          selected={place.id === selectedId}
          readOnly={readOnly}
          onOpen={onOpen}
          onClose={onClose}
          onToggle={onToggle}
          onEdit={onEdit}
        />
      ))}
      {draft && <DraftMarker point={draft} title={draftTitle} onMove={onDraftMove} />}
      <MapClicks onClick={onMapClick} />
      <MapLabel label={label} describedBy={hintId} />
      <KeepMapSized />
    </MapContainer>
  )
}

export default MapView

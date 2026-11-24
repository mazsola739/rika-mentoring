import { useEffect, useMemo, useState } from 'react'
import AppFrame, { useLesson } from '@shared/ui/AppFrame.jsx'
import { useLang, useText } from '@shared/i18n.js'
import { STATUSES, localize } from './places.js'
import { ISLANDS, MAP, isOnMap } from './world.js'
import { travelStats } from './stats.js'
import { flyTo, prefersReducedMotion, showIsland, showPlaces, toLatLng, toPoint } from './mapUnits.js'
import { usePlaces } from './usePlaces.js'
import { useSharedMap } from './useSharedMap.js'
import MapView, { WORLD_IMAGE } from './MapView.jsx'
import MapLegend from './MapLegend.jsx'
import PlaceForm from './PlaceForm.jsx'
import PlaceList from './PlaceList.jsx'
import TravelStats from './TravelStats.jsx'
import WorldStats from './WorldStats.jsx'
import SharePanel from './SharePanel.jsx'
import SharedBanner from './SharedBanner.jsx'
import { TEXT } from './text.js'
import './app.css'

const matchesFilter = (place, filter) => filter === 'all' || place.status === filter

// Keeps a point on the map (the centre of the view can be out in the margin around it).
const clampToMap = ({ x, y }) => ({ x: Math.min(MAP.width, Math.max(0, x)), y: Math.min(MAP.height, Math.max(0, y)) })

const TravelMap = () => {
  const lang = useLang()
  const t = useText(TEXT)
  const { palette } = useLesson()
  const { places, saveFailed, addPlace, updatePlace, removePlace, toggleStatus, addPlaces, resetPlaces } = usePlaces()
  const [shared, closeShared] = useSharedMap()
  const [map, setMap] = useState(null) // the Leaflet map, handed up by MapView
  const [filter, setFilter] = useState('all')
  const [selectedId, setSelectedId] = useState(null) // the place whose popup is open
  const [draft, setDraft] = useState(null) // the place being added or edited: { id | null, x, y, name, status, note, photo }
  const [shareOpen, setShareOpen] = useState(false)
  const [message, setMessage] = useState('')

  // A map from a share link is shown instead of your own, and it can only be looked at.
  const viewing = shared?.places ?? null
  const readOnly = viewing !== null
  const shown = viewing ?? places

  // The two status colours from the lesson palette, for the pins (CSS) and the islands (GeoJSON styles).
  const colors = useMemo(() => ({ been: palette.colors[1], want: palette.colors[4] }), [palette])
  const stats = useMemo(() => travelStats(shown), [shown])
  const visible = shown.filter((p) => matchesFilter(p, filter))
  // The place being edited is shown by the draft pin instead of its own.
  const mapPlaces = visible.filter((p) => p.id !== draft?.id)
  // Only the coordinates matter to the draft pin, so typing in the form does not move it.
  const draftX = draft?.x
  const draftY = draft?.y
  const draftPoint = useMemo(() => (draftX === undefined ? null : { x: draftX, y: draftY }), [draftX, draftY])

  // A message disappears after a few seconds; the timer is cleared if a new one comes first.
  useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => setMessage(''), 5000)
    return () => clearTimeout(timer)
  }, [message])

  const bringMapIntoView = () =>
    map?.getContainer().scrollIntoView({ block: 'nearest', behavior: prefersReducedMotion() ? 'auto' : 'smooth' })

  const mapCenter = () => clampToMap(toPoint(map.getCenter()))

  // `point` is in map units ({ x, y }): from a map click, a dragged pin or the map centre.
  const startDraft = (point) => {
    setDraft((d) => (d ? { ...d, ...point } : { id: null, ...point, name: '', status: 'want', note: '', photo: null }))
    setSelectedId(null)
  }

  const handleMapClick = (point) => {
    if (readOnly || !isOnMap(point)) return
    // With a popup open, a click on the map only closes it (Leaflet closes it by itself).
    if (selectedId) {
      setSelectedId(null)
      return
    }
    startDraft(point) // with the form open, this only moves its pin
  }

  const newPlace = () => {
    if (map) startDraft(mapCenter())
  }

  const moveDraft = (point) => setDraft((d) => d && { ...d, ...clampToMap(point) })

  const editPlace = (place) => {
    setDraft({
      id: place.id,
      x: place.x,
      y: place.y,
      name: localize(place.name, lang),
      status: place.status,
      note: localize(place.note, lang),
      photo: place.photo ?? null,
    })
    setSelectedId(null)
    map?.panTo(toLatLng(place), { animate: !prefersReducedMotion() })
  }

  const saveDraft = () => {
    const data = {
      name: draft.name.trim(),
      x: draft.x,
      y: draft.y,
      status: draft.status,
      note: draft.note.trim(),
      photo: draft.photo,
    }
    if (draft.id) {
      updatePlace(draft.id, data)
      setSelectedId(draft.id)
      setMessage(t.saved(data.name))
    } else {
      const place = addPlace(data)
      setSelectedId(place.id)
      setMessage(t.added(data.name))
      if (!matchesFilter(data, filter)) setFilter('all')
    }
    setDraft(null)
    bringMapIntoView() // the saved place opens its popup there
  }

  const deletePlace = (place) => {
    const name = localize(place.name, lang)
    if (!window.confirm(t.confirmDelete(name))) return
    removePlace(place.id)
    if (selectedId === place.id) setSelectedId(null)
    if (draft?.id === place.id) setDraft(null)
    setMessage(t.deleted(name))
  }

  // From the list: the marker flies there and opens its popup (see PlaceMarker).
  const selectPlace = (place) => {
    if (place.id === selectedId && map) flyTo(map, toLatLng(place)) // already open: just bring it back into view
    setSelectedId(place.id)
    bringMapIntoView()
  }

  const changeFilter = (next) => {
    setFilter(next)
    setSelectedId(null)
    if (map) showPlaces(map, shown.filter((p) => matchesFilter(p, next)))
  }

  const showIslandOnMap = (id) => {
    const island = ISLANDS.features.find((f) => f.properties.id === id)
    if (!map || !island) return
    map.closePopup()
    showIsland(map, island)
    bringMapIntoView()
  }

  const reset = () => {
    if (!window.confirm(t.resetConfirm)) return
    resetPlaces()
    setDraft(null)
    setSelectedId(null)
    setFilter('all')
    if (map) showPlaces(map, [])
  }

  const leaveShared = () => {
    closeShared()
    setSelectedId(null)
    setFilter('all')
  }

  const addSharedPlaces = () => {
    const added = addPlaces(viewing, lang)
    setMessage(added > 0 ? t.shared.addedMany(added) : t.shared.nothingNew)
    leaveShared()
  }

  const counts = { all: stats.places, been: stats.been, want: stats.want }

  return (
    <div className="tm" style={{ '--tm-been': colors.been, '--tm-want': colors.want }}>
      {shared && <SharedBanner shared={shared} been={stats.been} onAdd={addSharedPlaces} onClose={leaveShared} />}

      <TravelStats stats={stats} />

      <div className="tm-toolbar">
        <div className="tm-chips" role="group" aria-label={t.filter}>
          {['all', ...STATUSES].map((f) => (
            <button key={f} type="button" className="chip" aria-pressed={filter === f} onClick={() => changeFilter(f)}>
              {f === 'all' ? t.all : t.statuses[f]}
              <span className="tm-chip__count">{counts[f]}</span>
            </button>
          ))}
        </div>
        <div className="tm-toolbar__actions">
          {!readOnly && (
            <button type="button" className="btn btn--ghost" onClick={newPlace} disabled={draft !== null}>
              <span aria-hidden="true">+</span> {t.newPlace}
            </button>
          )}
          <button type="button" className="btn btn--ghost" onClick={() => map && showPlaces(map, visible)}>
            {t.showAll}
          </button>
          {!readOnly && (
            <button
              type="button"
              className="btn btn--ghost"
              aria-expanded={shareOpen}
              aria-controls="tm-share"
              disabled={places.length === 0}
              onClick={() => setShareOpen((open) => !open)}
            >
              {t.share}
            </button>
          )}
        </div>
      </div>

      {shareOpen && !readOnly && places.length > 0 && <SharePanel id="tm-share" places={places} onClose={() => setShareOpen(false)} />}

      {saveFailed && (
        <p className="tm-warning" role="alert">
          {t.saveError}
        </p>
      )}
      <p className="visually-hidden" role="status">
        {message}
      </p>

      <div className="tm-layout">
        <div className="tm-mapcol">
          {/* A shared map is another map: the key gives it a fresh MapView that starts with its places in view. */}
          <MapView
            key={shared?.places ? `shared:${shared.code}` : 'mine'}
            ref={setMap}
            startWith={viewing}
            places={mapPlaces}
            islandStatuses={stats.statuses}
            colors={colors}
            selectedId={selectedId}
            draft={readOnly ? null : draftPoint}
            readOnly={readOnly}
            label={t.mapLabel}
            hintId="tm-map-hint"
            draftTitle={t.pinTitle}
            onMapClick={handleMapClick}
            onDraftMove={moveDraft}
            onOpen={setSelectedId}
            onClose={(id) => setSelectedId((current) => (current === id ? null : current))}
            onToggle={(place) => toggleStatus(place.id)}
            onEdit={editPlace}
          />
          <MapLegend />
          <p id="tm-map-hint" className="tm-hint">
            {readOnly ? t.sharedHint : t.mapHint}
          </p>
          {!WORLD_IMAGE && <p className="tm-hint">{t.mapPending}</p>}
        </div>

        {/* Under the map: the form, the list and the statistics (side by side on wide screens, see app.css). */}
        <div className="tm-columns">
          {draft && !readOnly && (
            <PlaceForm
              key={draft.id ?? 'new'}
              draft={draft}
              onChange={(patch) => setDraft((d) => d && { ...d, ...patch })}
              onPinToCenter={() => map && moveDraft(mapCenter())}
              onSave={saveDraft}
              onCancel={() => setDraft(null)}
            />
          )}
          <section className="tm-places" aria-labelledby="tm-list-title">
            <h3 id="tm-list-title" className="tm-title">
              {readOnly ? t.sharedList : t.list}
              <span className="tm-chip__count">{visible.length}</span>
            </h3>
            <PlaceList
              places={visible}
              selectedId={selectedId}
              readOnly={readOnly}
              emptyText={shown.length === 0 ? t.empty : t.noMatches}
              onSelect={selectPlace}
              onToggle={(place) => toggleStatus(place.id)}
              onEdit={editPlace}
              onDelete={deletePlace}
            />
          </section>
          <WorldStats stats={stats} onShowIsland={showIslandOnMap} />
        </div>
      </div>

      {!readOnly && (
        <div className="tm-footer">
          <button type="button" className="tm-link" onClick={reset}>
            {t.reset}
          </button>
        </div>
      )}

      {message && (
        <p className="tm-toast" aria-hidden="true">
          {message}
        </p>
      )}
    </div>
  )
}

const App = () => {
  return (
    <AppFrame slug="travel-map">
      <TravelMap />
    </AppFrame>
  )
}

export default App

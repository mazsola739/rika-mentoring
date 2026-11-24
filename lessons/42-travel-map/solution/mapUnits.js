import L from 'leaflet'
import { MAP } from './world.js'

// The map uses Leaflet's CRS.Simple: flat coordinates, one unit per pixel at zoom 0, no globe.
// Leaflet calls its two coordinates lat (upwards) and lng (to the right); the app uses x (to the right)
// and y (downwards) in map units. These helpers translate at the border.
export const toLatLng = ({ x, y }) => L.latLng(-y, x)
export const toPoint = (latlng) => ({ x: Math.round(latlng.lng), y: Math.round(-latlng.lat) })

// The same translation for a GeoJSON position, which is an [x, y] array.
export const coordsToLatLng = ([x, y]) => L.latLng(-y, x)

// The whole world: from the top-left corner (0, 0) to the bottom-right corner.
export const WORLD_BOUNDS = L.latLngBounds(toLatLng({ x: 0, y: MAP.height }), toLatLng({ x: MAP.width, y: 0 }))

export const MIN_ZOOM = -2 // the whole 1000-unit map in a 250 px wide box
export const MAX_ZOOM = 2
export const PLACE_ZOOM = 0.5 // how close the map comes to one place

// How the map fits a view: the whole world with a thin margin, places with room for their pins.
export const WORLD_FIT = { padding: [10, 10] }
export const PLACES_FIT = { padding: [40, 40], maxZoom: PLACE_ZOOM }

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// The smallest box around the places (the whole world when there are none).
export const boundsOf = (places) => (places.length > 0 ? L.latLngBounds(places.map(toLatLng)) : WORLD_BOUNDS)

// Moves the map so that every place in the list is in view.
export const showPlaces = (map, places) =>
  map.fitBounds(boundsOf(places), { ...(places.length > 0 ? PLACES_FIT : WORLD_FIT), animate: !prefersReducedMotion() })

// Flies to one spot (a Leaflet LatLng), zooming in if the map is further out.
export const flyTo = (map, latlng) =>
  map.flyTo(latlng, Math.max(map.getZoom(), PLACE_ZOOM), { animate: !prefersReducedMotion(), duration: 0.8 })

// Moves the map to one island of world.js.
export const showIsland = (map, feature) => {
  const bounds = L.latLngBounds(feature.geometry.coordinates[0].map(coordsToLatLng))
  map.fitBounds(bounds, { padding: [30, 30], maxZoom: MAX_ZOOM, animate: !prefersReducedMotion() })
}

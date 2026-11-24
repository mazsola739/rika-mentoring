import { useCallback } from 'react'
import { GeoJSON } from 'react-leaflet'
import { ISLANDS } from './world.js'
import { coordsToLatLng } from './mapUnits.js'

// Every style lists all its options: Leaflet merges a new style into the old one,
// so a dash left over from 'want' would stay on a 'been' island otherwise.
const islandStyle = (status, colors) => {
  if (status === 'been') {
    return { stroke: true, color: colors.been, weight: 2, opacity: 0.9, dashArray: null, fill: true, fillColor: colors.been, fillOpacity: 0.35 }
  }
  if (status === 'want') {
    return { stroke: true, color: colors.want, weight: 2, opacity: 0.9, dashArray: '6 6', fill: true, fillColor: colors.want, fillOpacity: 0.06 }
  }
  return { stroke: false, fill: false } // no places on it: the map picture shows the island as it is
}

// The islands of world.js as a GeoJSON layer on top of the map picture: visited islands are coloured in,
// islands on the wish list get a dashed outline. `statuses` is a Map of island id → 'been' | 'want'.
const IslandHighlights = ({ statuses, colors }) => {
  // Leaflet calls style() once for every island; React Leaflet calls it again whenever the function changes,
  // so useCallback makes a new function only when the statuses or the colours change.
  const style = useCallback((feature) => islandStyle(statuses.get(feature.properties.id), colors), [statuses, colors])

  return <GeoJSON data={ISLANDS} coordsToLatLng={coordsToLatLng} style={style} interactive={false} />
}

export default IslandHighlights

import { ISLANDS, REGIONS, islandAt } from './world.js'

// What the map knows about each island: 'been' if you have been to a place on it,
// 'want' if it only has places on your wish list. Islands without places are left out.
export const islandStatuses = (places) => {
  const statuses = new Map()
  for (const place of places) {
    const id = islandAt(place)?.properties.id
    if (!id) continue // out in the cloud sea
    if (place.status === 'been' || !statuses.has(id)) statuses.set(id, place.status)
  }
  return statuses
}

// Everything the statistics panel shows, worked out from the list of places.
export const travelStats = (places) => {
  const statuses = islandStatuses(places)
  const been = places.filter((p) => p.status === 'been').length
  const regions = REGIONS.map((region) => {
    const islands = ISLANDS.features.filter((f) => f.properties.region === region.id)
    return {
      ...region,
      islands: islands.map((f) => ({ ...f.properties, status: statuses.get(f.properties.id) ?? null })),
      visited: islands.filter((f) => statuses.get(f.properties.id) === 'been').length,
    }
  })
  return {
    places: places.length,
    been,
    want: places.length - been,
    islands: ISLANDS.features.length,
    islandsVisited: [...statuses.values()].filter((s) => s === 'been').length,
    regions,
    regionsVisited: regions.filter((r) => r.visited > 0).length,
    inCloudSea: places.filter((p) => !islandAt(p)).length,
    statuses,
  }
}

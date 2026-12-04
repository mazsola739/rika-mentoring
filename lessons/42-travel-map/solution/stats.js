import { ISLANDS, REGIONS, islandById } from './world.js'

// Everything here is calculated from the list of places. Nothing is stored twice.
export const stats = (places) => {
  const been = places.filter((place) => place.status === 'been')
  const islands = new Set(been.map((place) => place.island))
  const regions = new Set([...islands].map((id) => islandById(id)?.region))
  return {
    been: been.length,
    want: places.length - been.length,
    islandIds: islands,
    regionIds: regions,
    islands: islands.size,
    regions: regions.size,
    islandsTotal: ISLANDS.length,
    regionsTotal: REGIONS.length,
  }
}

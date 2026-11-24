import { HOUR, MINUTE, STATS, advance, stageOf } from './petRules.js'
import { emptyState } from './petReducer.js'

const STORAGE_KEY = 'rika:virtual-pet:pet'
const MAX_AWAY = 7 * 24 * HOUR // after a week away we stop counting

export const savePet = (pet) => {
  try {
    if (pet) localStorage.setItem(STORAGE_KEY, JSON.stringify(pet))
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    // storage blocked: the pet lives until the tab is closed
  }
}

const loadPet = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (saved && typeof saved.name === 'string' && saved.stats && Number.isFinite(saved.updatedAt)) {
      return { ...saved, age: Number.isFinite(saved.age) ? saved.age : 0 }
    }
  } catch {
    // broken or missing data: start with the adoption form
  }
  return null
}

// The lazy initial state of useReducer: load the saved pet and catch up on the time
// that passed since it was saved (`updatedAt`), at real speed.
export const restore = (now) => {
  const saved = loadPet()
  if (!saved) return emptyState
  const ms = Math.min(MAX_AWAY, Math.max(0, now - saved.updatedAt))
  const { pet } = advance(saved, ms)
  const grown = stageOf(pet) !== stageOf(saved)
  // A short reload is not worth a message; a minute or more away is.
  const away =
    ms >= MINUTE
      ? {
          ms,
          drops: STATS.filter((key) => saved.stats[key] - pet.stats[key] >= 10),
          wokeUp: saved.sleeping && !pet.sleeping,
          grewTo: grown ? stageOf(pet) : null,
        }
      : null
  return { pet: { ...pet, updatedAt: now }, away, last: null }
}

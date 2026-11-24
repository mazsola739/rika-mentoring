import { CATEGORIES } from './data.js'

// A top, a bottom and shoes make an outfit; an accessory is optional.
export const REQUIRED = ['top', 'bottom', 'shoes']

const pick = (list) => list[Math.floor(Math.random() * list.length)]

// Multi-criteria filtering for every slot: category + season + occasion.
export const candidatesFor = (items, { seasons, occasion }) =>
  Object.fromEntries(
    CATEGORIES.map((cat) => [
      cat,
      items.filter(
        (item) =>
          item.category === cat &&
          (!seasons || item.season === 'all' || seasons.includes(item.season)) &&
          (occasion === 'all' || item.occasion === occasion),
      ),
    ]),
  )

// What the arrows of a slot step through. Accessories are optional, so "none" (null) is one of their options.
export const optionsOf = (candidates, cat) => (cat === 'accessory' ? [null, ...candidates[cat]] : candidates[cat])

// How many different outfits the candidates allow: tops × bottoms × shoes × (accessories + none).
export const combinationCount = (candidates) =>
  REQUIRED.reduce((total, cat) => total * candidates[cat].length, candidates.accessory.length + 1)

// A random outfit: locked slots keep their piece, and pieces worn in the last few days are
// only used when there is nothing else in that slot. Returns category → item id (or null).
export const suggestOutfit = (candidates, { current, locks, recentIds }) => {
  const next = {}
  for (const cat of CATEGORIES) {
    if (locks[cat]) {
      next[cat] = current[cat]?.id ?? null
      continue
    }
    const fresh = candidates[cat].filter((item) => !recentIds.has(item.id))
    const pool = fresh.length ? fresh : candidates[cat]
    const skip = cat === 'accessory' && Math.random() < 0.25 // no accessory now and then
    next[cat] = pool.length && !skip ? pick(pool).id : null
  }
  return next
}

// The rules of the pet as pure functions: how time changes the stats, the mood and the growth stage.
// No React in here, so every rule is easy to test and to reuse in the reducer.
export const MINUTE = 60 * 1000
export const HOUR = 60 * MINUTE

export const STATS = ['fullness', 'happiness', 'energy']

// Below this much energy the pet is too tired to play.
export const MIN_ENERGY = 15

// The colours you can choose, from the site's peacock palette.
export const PET_COLORS = [
  { key: 'turquoise', hex: '#01C5AC' },
  { key: 'sky', hex: '#0197D8' },
  { key: 'gold', hex: '#FEB800' },
  { key: 'magenta', hex: '#F70677' },
]

// Growth stages by age. The age is pet time, so in fast mode the pet grows up 60 times faster.
export const STAGES = [
  { key: 'baby', until: 6 * HOUR },
  { key: 'child', until: 24 * HOUR },
  { key: 'adult', until: Infinity },
]

// Change per hour of pet time. Sleeping slows hunger and recharges energy.
const RATES = {
  awake: { fullness: -12, happiness: -9, energy: -8 },
  asleep: { fullness: -6, happiness: -2, energy: 25 },
}

export const clamp = (value) => Math.min(100, Math.max(0, value))

export const newPet = (name, color, now) => ({
  name,
  color,
  stats: { fullness: 80, happiness: 80, energy: 80 },
  sleeping: false,
  age: 0, // pet time in ms
  updatedAt: now, // when the stats were last brought up to date
})

// Moves the pet forward by `ms` of pet time, in one-minute chunks, so a long sleep
// can end halfway (full energy wakes the pet up) and the rest of the time counts as awake.
export const advance = (pet, ms) => {
  let { stats, sleeping } = pet
  let woke = false
  let left = ms
  while (left > 0) {
    const chunk = Math.min(left, MINUTE)
    left -= chunk
    const rate = RATES[sleeping ? 'asleep' : 'awake']
    const hours = chunk / HOUR
    // A hungry or exhausted pet gets sad faster.
    const gloom = !sleeping && (stats.fullness < 25 || stats.energy < 20) ? -8 : 0
    stats = {
      fullness: clamp(stats.fullness + rate.fullness * hours),
      happiness: clamp(stats.happiness + (rate.happiness + gloom) * hours),
      energy: clamp(stats.energy + rate.energy * hours),
    }
    if (sleeping && stats.energy >= 100) {
      sleeping = false
      woke = true
    }
  }
  return { pet: { ...pet, stats, sleeping, age: pet.age + ms }, woke }
}

// The mood is not stored: it is worked out from the stats every time.
export const moodOf = (pet) => {
  if (pet.sleeping) return 'sleeping'
  const { fullness, happiness, energy } = pet.stats
  if (fullness < 25) return 'hungry'
  if (energy < 20) return 'tired'
  if (happiness < 30) return 'sad'
  if (happiness >= 65 && fullness >= 45 && energy >= 35) return 'happy'
  return 'okay'
}

export const stageOf = (pet) => STAGES.find((stage) => pet.age < stage.until).key

// The next stage and the pet time left until it, or null for a grown-up.
export const nextStageOf = (pet) => {
  const index = STAGES.findIndex((stage) => pet.age < stage.until)
  const next = STAGES[index + 1]
  return next ? { stage: next.key, ms: STAGES[index].until - pet.age } : null
}

// 0–3, for the words next to the bars ("Hungry", "Peckish", …) and their colour.
export const levelOf = (value) => {
  if (value >= 75) return 3
  if (value >= 45) return 2
  if (value >= 25) return 1
  return 0
}

import { PEACOCK } from '@shared/ui/palette.js'

// Five mood levels, from cool to warm colors of the site's peacock palette.
// `ink` is the text color that stays readable on `color`.
export const MOODS = [
  { value: 1, emoji: '😣', color: PEACOCK.blue, ink: '#FFFFFF' },
  { value: 2, emoji: '😕', color: PEACOCK.sky, ink: PEACOCK.night },
  { value: 3, emoji: '😐', color: PEACOCK.tealLight, ink: PEACOCK.night },
  { value: 4, emoji: '🙂', color: PEACOCK.gold, ink: PEACOCK.night },
  { value: 5, emoji: '😄', color: PEACOCK.orange, ink: PEACOCK.night },
]

export const moodOf = (value) => MOODS.find((m) => m.value === value)

// The nearest mood level for an average such as 3.6.
export const moodNear = (average) => moodOf(Math.min(5, Math.max(1, Math.round(average))))

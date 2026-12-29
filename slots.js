import { dateKey, parseKey } from './dates.js'

export const STEP = 30 // a slot may start every 30 minutes

// Opening hours by weekday (0 = Sunday), in minutes since midnight: [open, close], or null when closed.
export const DEFAULT_HOURS = { 0: null, 1: [540, 1020], 2: [540, 1020], 3: [540, 1020], 4: [540, 1020], 5: [540, 1020], 6: [600, 840] }

// Two time ranges overlap when each one starts before the other ends.
export const isOverlap = (a, b) => a.start < b.end && b.start < a.end

// Every possible slot of a day for one service, each marked free or not.
export const slotsFor = ({ date, service, bookings, hours, now = new Date() }) => {
  const open = hours[parseKey(date).getDay()]
  if (!open) return []
  const nowMinutes = now.getHours() * 60 + now.getMinutes()
  const taken = bookings.filter((booking) => booking.date === date)
  const slots = []
  for (let start = open[0]; start + service.minutes <= open[1]; start += STEP) {
    const slot = { start, end: start + service.minutes }
    const past = date < dateKey(now) || (date === dateKey(now) && start <= nowMinutes)
    slots.push({ ...slot, free: !past && !taken.some((booking) => isOverlap(slot, booking)) })
  }
  return slots
}

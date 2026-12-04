import { isOverlap, DEFAULT_HOURS } from './slots.js'
import { makeBookings } from './seed.js'

// A pretend back end: the "database" is localStorage. The checks that matter live here, not in the page.
const BOOKINGS_KEY = 'booking-list'
const HOURS_KEY = 'booking-hours'

const read = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key))
  } catch {
    return null
  }
}

const wait = () => new Promise((resolve) => setTimeout(resolve, 400 + Math.random() * 300))

export const loadBookings = () => {
  const saved = read(BOOKINGS_KEY)
  if (saved) return saved
  const seeded = makeBookings()
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(seeded))
  return seeded
}

export const loadHours = () => read(HOURS_KEY) ?? DEFAULT_HOURS
export const saveHours = (hours) => localStorage.setItem(HOURS_KEY, JSON.stringify(hours))

// Reads the list again at the moment of booking: another tab may have taken the slot since the page was drawn.
export const createBooking = async (data) => {
  await wait()
  const list = loadBookings()
  if (list.some((booking) => booking.date === data.date && isOverlap(booking, data))) throw new Error('conflict')
  const booking = { id: crypto.randomUUID(), ...data }
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify([...list, booking]))
  return booking
}

export const cancelBooking = (id) => {
  const list = loadBookings().filter((booking) => booking.id !== id)
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(list))
  return list
}

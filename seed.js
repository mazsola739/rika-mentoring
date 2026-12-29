// Some bookings for the next two weeks, made up with a seeded random generator, so the calendar is not empty.
import { SERVICES } from './services.js'

const NAMES = ['Aria M.', 'Brom A.', 'Cleo T.', 'Dax E.', 'Elowen B.', 'Fennick D.', 'Hana W.', 'Jory W.']

const key = (date) => date.toLocaleDateString('en-CA') // YYYY-MM-DD in local time

export const makeBookings = () => {
  let seed = 5
  const random = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
  const bookings = []
  for (let day = 0; day < 14; day++) {
    const date = new Date()
    date.setDate(date.getDate() + day)
    if (date.getDay() === 0) continue // closed on Sundays
    const dateText = key(date)
    for (let i = 0; i < Math.floor(random() * 4); i++) {
      const service = SERVICES[Math.floor(random() * SERVICES.length)]
      const start = 540 + 30 * Math.floor(random() * 12)
      const end = start + service.minutes
      if (bookings.some((b) => b.date === dateText && start < b.end && b.start < end)) continue
      bookings.push({ id: `seed-${day}-${i}`, date: dateText, start, end, serviceId: service.id, name: NAMES[Math.floor(random() * NAMES.length)], email: '' })
    }
  }
  return bookings
}

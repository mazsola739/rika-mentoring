// Small date helpers. A "date key" is the text YYYY-MM-DD in local time: it sorts and compares like a date.
const pad = (number) => String(number).padStart(2, '0')

export const dateKey = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

export const parseKey = (key) => {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, month - 1, day) // month 0 is January, so subtract 1
}

// Minutes since midnight -> "09:30"
export const formatTime = (minutes) => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`

// "09:30" -> minutes since midnight
export const parseTime = (text) => {
  const [hours, minutes] = text.split(':').map(Number)
  return hours * 60 + minutes
}

// The cells of a month calendar, weeks starting on Monday. Empty cells before the 1st and after the last day are null.
export const monthGrid = (year, month) => {
  const offset = (new Date(year, month, 1).getDay() + 6) % 7 // Sunday is 0 in JavaScript, we want Monday first
  const days = new Date(year, month + 1, 0).getDate() // day 0 of the next month is the last day of this one
  const cells = [...Array(offset).fill(null), ...Array.from({ length: days }, (_, index) => new Date(year, month, index + 1))]
  while (cells.length % 7 !== 0) cells.push(null)
  return cells
}

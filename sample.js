// A made-up month: one entry for each of the last 30 days (more sleep and exercise mean a better mood).
const key = (date) => date.toLocaleDateString('sv-SE')

export const makeSample = () => {
  const entries = {}
  for (let i = 1; i <= 30; i++) {
    const date = new Date()
    date.setDate(date.getDate() - i)
    const exercise = i % 3 === 0
    const sleep = 5 + ((i * 3) % 5)
    const wobble = ((i * 5) % 3) - 1
    const mood = Math.min(5, Math.max(1, Math.round(2 + (sleep - 5) * 0.5 + (exercise ? 1 : 0) + wobble * 0.5)))
    entries[key(date)] = { mood, note: '', sleep, exercise }
  }
  return entries
}

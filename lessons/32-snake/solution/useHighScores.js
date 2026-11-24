import useLocalStorage from './useLocalStorage.js'

const MAX_SCORES = 5

// One saved game looks like { score: 120, level: 'pillars', date: 1764000000000 }.
const isEntry = (entry) =>
  Number.isFinite(entry?.score) &&
  typeof entry.level === 'string' &&
  Number.isFinite(entry.date) &&
  !Number.isNaN(new Date(entry.date).getTime())

const isScoreList = (value) => Array.isArray(value) && value.every(isEntry)

// The five best games, best first, saved in localStorage.
const useHighScores = () => {
  const [scores, setScores] = useLocalStorage('rika:snake:scores', [], isScoreList)

  // Saves a finished game. Returns its place on the list (1 = new record), or 0 if it did not make the list.
  const addScore = (score, level) => {
    if (score <= 0) return 0
    const entry = { score, level, date: Date.now() }
    const next = [...scores, entry].sort((a, b) => b.score - a.score).slice(0, MAX_SCORES)
    setScores(next)
    return next.indexOf(entry) + 1
  }

  const clearScores = () => setScores([])

  return { scores, addScore, clearScores }
}

export default useHighScores

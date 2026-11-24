import { addDays } from './dates.js'

// Aggregating the entries: everything here is a plain function of the data,
// so the components can compute their numbers on every render without extra state.

export const SLEEP_GOAL = 7 // hours of sleep that count as "enough"
export const MIN_DAYS = 3 // days needed in each group before a comparison says anything

export const average = (numbers) => (numbers.length ? numbers.reduce((sum, n) => sum + n, 0) / numbers.length : null)

// The saved entries of a list of days; days without an entry are skipped.
export const entriesOn = (entries, days) => days.map((iso) => entries[iso]).filter(Boolean)

export const moodAverage = (list) => average(list.map((entry) => entry.mood))

// The trend: average mood of the 7 days ending on `iso`. It smooths out single good or bad days.
// With fewer than 3 logged days in the window there is no trend yet.
export const rollingAverage = (entries, iso, length = 7) => {
  const window = entriesOn(
    entries,
    Array.from({ length }, (_, i) => addDays(iso, -i)),
  )
  return window.length >= 3 ? moodAverage(window) : null
}

// Yes/no questions about a day. null means "not logged", so that day stays out of the comparison.
export const sleptEnough = (entry) => (typeof entry.sleep === 'number' ? entry.sleep >= SLEEP_GOAL : null)
export const exercised = (entry) => (typeof entry.exercise === 'boolean' ? entry.exercise : null)

// Average mood on the days where `question` says yes, and on the days where it says no.
export const compareMood = (list, question) => {
  const yes = list.filter((entry) => question(entry) === true)
  const no = list.filter((entry) => question(entry) === false)
  return {
    yes: { days: yes.length, average: moodAverage(yes) },
    no: { days: no.length, average: moodAverage(no) },
  }
}

// The numbers of one week (or any list of days).
export const summarize = (entries, days) => {
  const logged = days.filter((iso) => entries[iso])
  const list = logged.map((iso) => entries[iso])
  const sleeps = list.map((entry) => entry.sleep).filter((hours) => typeof hours === 'number')
  const byMood = [...logged].sort((a, b) => entries[b].mood - entries[a].mood)
  return {
    logged: list.length,
    average: moodAverage(list),
    sleep: average(sleeps),
    sleepDays: sleeps.length,
    exerciseDays: list.filter((entry) => entry.exercise === true).length,
    best: byMood[0] ?? null,
    hardest: byMood.at(-1) ?? null,
  }
}

// Days in a row with an entry, ending today. If today is not logged yet, the streak
// that ended yesterday still counts (the day is not over).
export const currentStreak = (entries, today) => {
  let day = entries[today] ? today : addDays(today, -1)
  let count = 0
  while (entries[day]) {
    count += 1
    day = addDays(day, -1)
  }
  return count
}

export const longestStreak = (entries) => {
  const days = Object.keys(entries).sort()
  let best = 0
  let run = 0
  days.forEach((day, i) => {
    run = i > 0 && addDays(days[i - 1], 1) === day ? run + 1 : 1
    best = Math.max(best, run)
  })
  return best
}

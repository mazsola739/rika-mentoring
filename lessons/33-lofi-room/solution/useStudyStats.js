import { useStoredState } from './useStoredState.js'
import { dayBefore, dayKey, lastDays } from './days.js'

const EMPTY_DAY = { focusMs: 0, sessions: 0 }
const isRecord = (value) => typeof value === 'object' && value !== null && !Array.isArray(value)

// Days in a row with some focus time, counting back from today. If today has none yet,
// the streak is still alive until midnight, so counting starts from yesterday.
const countStreak = (days) => {
  const studied = (date) => (days[dayKey(date)]?.focusMs ?? 0) > 0
  let date = studied(new Date()) ? new Date() : dayBefore(new Date())
  let streak = 0
  while (studied(date)) {
    streak += 1
    date = dayBefore(date)
  }
  return streak
}

// Study statistics, one record per calendar day: { '2026-11-24': { focusMs, sessions } }.
// Only the raw numbers are stored; today, the week and the streak are worked out from them.
export const useStudyStats = () => {
  const [days, setDays] = useStoredState('rika:lofi-room:stats', {}, { isValid: isRecord })

  const addToToday = (field, amount) =>
    setDays((current) => {
      const key = dayKey()
      const day = { ...EMPTY_DAY, ...current[key] }
      return { ...current, [key]: { ...day, [field]: day[field] + amount } }
    })

  return {
    today: { ...EMPTY_DAY, ...days[dayKey()] },
    week: lastDays(7).map((date) => ({ date, focusMs: days[dayKey(date)]?.focusMs ?? 0 })),
    streak: countStreak(days),
    addFocusTime: (ms) => {
      if (ms > 0) addToToday('focusMs', ms)
    },
    addSession: () => addToToday('sessions', 1),
  }
}

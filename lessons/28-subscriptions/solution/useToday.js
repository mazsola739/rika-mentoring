import { useEffect, useState } from 'react'
import { todayISO } from './dates.js'

// "Today" as a date string that updates itself after midnight while the page is open.
export const useToday = () => {
  const [today, setToday] = useState(todayISO)

  useEffect(() => {
    const timer = setInterval(() => setToday(todayISO()), 60_000)
    return () => clearInterval(timer)
  }, [])

  return today
}

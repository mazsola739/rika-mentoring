import { useEffect, useState } from 'react'

// The current time in milliseconds, refreshed every minute: "in 2 hours", the reminders
// and the "today" of the filters stay right while the page is open.
const useNow = (interval = 60_000) => {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), interval)
    return () => clearInterval(timer)
  }, [interval])

  return now
}

export default useNow

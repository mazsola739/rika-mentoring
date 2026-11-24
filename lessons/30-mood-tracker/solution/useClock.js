import { useEffect, useState } from 'react'

// The current time, refreshed every 30 seconds. "Today" moves on after midnight
// and the reminder notices its time even when the page stays open all day.
const useClock = (every = 30_000) => {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), every)
    return () => clearInterval(timer)
  }, [every])
  return now
}

export default useClock

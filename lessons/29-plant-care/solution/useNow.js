import { useEffect, useState } from 'react'

// A clock that ticks once a minute, so "I'm thirsty!" appears without a page reload.
export const useNow = (interval = 60_000) => {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), interval)
    return () => clearInterval(timer)
  }, [interval])

  return now
}

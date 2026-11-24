import { useCallback, useEffect, useRef, useState } from 'react'
import wait from './wait.js'

// One shooting session: a countdown before every shot, a flash after it,
// and cancel() stops it all (an AbortController cancels the waiting timers).
const useShutter = () => {
  const [busy, setBusy] = useState(false)
  const [count, setCount] = useState(null) // 5, 4, 3, 2, 1 during the countdown
  const [shot, setShot] = useState(0) // which shot is being taken, from 1
  const [flash, setFlash] = useState(0) // grows on every shot; the new number replays the flash
  const abortRef = useRef(null)

  // Leaving the page in the middle of a countdown cancels it.
  useEffect(() => () => abortRef.current?.abort(), [])

  // Takes `shots` shots with a `seconds` long countdown before each. snap(signal) makes one shot.
  // Returns what snap returned, or throws an AbortError when cancelled.
  const run = useCallback(async ({ shots, seconds, snap }) => {
    const controller = new AbortController()
    abortRef.current = controller
    const { signal } = controller
    setBusy(true)
    try {
      const results = []
      for (let i = 0; i < shots; i++) {
        setShot(i + 1)
        if (i > 0) await wait(seconds ? 600 : 1200, signal) // a moment to strike a new pose
        for (let n = seconds; n > 0; n--) {
          setCount(n)
          await wait(1000, signal)
        }
        setCount(null)
        results.push(await snap(signal))
        setFlash((f) => f + 1)
      }
      return results
    } finally {
      setBusy(false)
      setCount(null)
      setShot(0)
    }
  }, [])

  const cancel = useCallback(() => abortRef.current?.abort(), [])

  return { busy, count, shot, flash, run, cancel }
}

export default useShutter

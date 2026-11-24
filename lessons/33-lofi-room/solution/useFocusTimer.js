import { useEffect, useRef, useState } from 'react'

export const DURATIONS = { focus: 25 * 60 * 1000, break: 5 * 60 * 1000 }

// A 25/5 focus timer. While it runs we store the moment it ends, not a counter:
// intervals in background tabs can be delayed, but Date.now() is always right.
// onComplete(mode) runs when a phase ends; onFocusTime(ms) gets every stretch of focused time
// (on pause, reset, switch and at the end), for the study statistics.
export const useFocusTimer = ({ onComplete, onFocusTime } = {}) => {
  const [mode, setMode] = useState('focus')
  const [endsAt, setEndsAt] = useState(null) // timestamp while running, null while stopped
  const [left, setLeft] = useState(DURATIONS.focus) // ms left while stopped
  const [now, setNow] = useState(() => Date.now())
  const runStartRef = useRef(0) // when the current run started

  // Keep the latest callbacks without restarting the interval when they change.
  const callbacksRef = useRef({ onComplete, onFocusTime })
  useEffect(() => {
    callbacksRef.current = { onComplete, onFocusTime }
  })

  useEffect(() => {
    if (endsAt === null) return
    const tick = () => {
      if (Date.now() < endsAt) {
        setNow(Date.now())
        return
      }
      if (mode === 'focus') callbacksRef.current.onFocusTime?.(endsAt - runStartRef.current)
      const next = mode === 'focus' ? 'break' : 'focus'
      setEndsAt(null)
      setMode(next)
      setLeft(DURATIONS[next])
      callbacksRef.current.onComplete?.(mode)
    }
    const id = setInterval(tick, 250)
    // The cleanup stops the interval on pause, on reset and when the component unmounts.
    return () => clearInterval(id)
  }, [endsAt, mode])

  const running = endsAt !== null
  const remaining = running ? Math.max(0, endsAt - now) : left

  // A running focus stretch ends: hand its length to the statistics.
  const recordFocus = () => {
    if (running && mode === 'focus') callbacksRef.current.onFocusTime?.(Math.min(Date.now(), endsAt) - runStartRef.current)
  }

  const runUntil = (end) => {
    runStartRef.current = Date.now()
    setNow(Date.now())
    setEndsAt(end)
  }

  return {
    mode,
    running,
    remaining,
    endsAt,
    progress: 1 - remaining / DURATIONS[mode],
    start() {
      if (!running) runUntil(Date.now() + left)
    },
    pause() {
      if (!running) return
      recordFocus()
      setLeft(Math.max(0, endsAt - Date.now()))
      setEndsAt(null)
    },
    reset() {
      recordFocus()
      setEndsAt(null)
      setLeft(DURATIONS[mode])
    },
    switchTo(nextMode) {
      recordFocus()
      setEndsAt(null)
      setMode(nextMode)
      setLeft(DURATIONS[nextMode])
    },
    // Join a focus block that ends at a given moment (the shared room's "focus together").
    focusUntil(end) {
      recordFocus()
      setMode('focus')
      setLeft(Math.max(0, end - Date.now()))
      runUntil(end)
    },
  }
}

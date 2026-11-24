import { useEffect, useRef } from 'react'

// The game loop: calls onTick once every `delay` milliseconds while `running` is true.
// requestAnimationFrame calls `loop` before every screen refresh (and sleeps in a hidden tab);
// the loop adds up the time and takes a step whenever `delay` has passed.
const useGameLoop = (onTick, delay, running) => {
  // The loop starts once and keeps running, so it reads onTick and delay from refs:
  // they always hold the newest values without restarting the loop.
  const tickRef = useRef(onTick)
  const delayRef = useRef(delay)
  useEffect(() => {
    tickRef.current = onTick
    delayRef.current = delay
  })

  useEffect(() => {
    if (!running) return
    let frame = 0
    let last = performance.now()
    let elapsed = 0
    const loop = (now) => {
      elapsed += now - last
      last = now
      if (elapsed >= delayRef.current) {
        elapsed %= delayRef.current // keep the leftover time, so the rhythm stays even
        tickRef.current()
      }
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)
    // Pause, game over or leaving the page: stop asking for frames.
    return () => cancelAnimationFrame(frame)
  }, [running])
}

export default useGameLoop

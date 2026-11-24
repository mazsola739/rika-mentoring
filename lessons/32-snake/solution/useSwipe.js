import { useRef } from 'react'

// Swipe controls with pointer events (finger, pen or mouse): drag at least `threshold` pixels
// and onSwipe gets 'up', 'down', 'left' or 'right'. Keep dragging to turn again.
// Returns the handlers to spread on the element: <canvas {...swipe} />
const useSwipe = (onSwipe, threshold = 24) => {
  const startRef = useRef(null) // where the current drag started, or null

  const onPointerDown = (event) => {
    startRef.current = { x: event.clientX, y: event.clientY }
    // Keep getting the moves even when the finger slides off the element.
    event.currentTarget.setPointerCapture?.(event.pointerId)
  }

  const onPointerMove = (event) => {
    const start = startRef.current
    if (!start) return
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (Math.max(Math.abs(dx), Math.abs(dy)) < threshold) return
    // The longer side of the movement wins.
    onSwipe(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up')
    startRef.current = { x: event.clientX, y: event.clientY }
  }

  const onPointerEnd = () => {
    startRef.current = null
  }

  return { onPointerDown, onPointerMove, onPointerUp: onPointerEnd, onPointerCancel: onPointerEnd }
}

export default useSwipe

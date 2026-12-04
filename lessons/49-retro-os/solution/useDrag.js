import { useRef } from 'react'

// Dragging with pointer events (they cover mouse, pen and finger). Spread the result onto an element:
//   <div {...useDrag(from, onMove)} />
// `from()` returns the starting values (a window's x and y, say); `onMove(dx, dy, start)` is called while the pointer
// moves, with how far it has travelled. setPointerCapture keeps the events coming even when the pointer leaves the element.
export const useDrag = (from, onMove) => {
  const start = useRef(null)
  return {
    onPointerDown: (event) => {
      if (event.button !== 0 || event.target.closest('button')) return // a click on a button must stay a click
      event.currentTarget.setPointerCapture(event.pointerId)
      start.current = { x: event.clientX, y: event.clientY, from: from() }
    },
    onPointerMove: (event) => {
      if (start.current) onMove(event.clientX - start.current.x, event.clientY - start.current.y, start.current.from)
    },
    onPointerUp: () => {
      start.current = null
    },
  }
}

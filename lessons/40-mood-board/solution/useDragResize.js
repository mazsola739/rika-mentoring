import { useRef, useState } from 'react'
import { fitBox } from './boardGeometry.js'

// Hand-made dragging and resizing with pointer events (they work the same for mouse, pen and touch).
// While the pointer moves, only a local `draft` box changes, so just this one item re-renders.
// The board (and with it localStorage) gets the final box once, when the pointer is released.
const useDragResize = (item, boardRef, onDone) => {
  const [draft, setDraft] = useState(null)
  // Where the drag started. A ref, because changing it must not re-render anything.
  const dragRef = useRef(null)

  // mode: 'move' (the item itself was grabbed) or 'resize' (the corner handle)
  const start = (event, mode) => {
    event.stopPropagation()
    // Pointer capture: the element keeps getting the moves even when the pointer leaves it.
    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = {
      mode,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      // Our unit is the board width: 1.0 = that many pixels right now.
      unit: boardRef.current.getBoundingClientRect().width,
      from: { x: item.x, y: item.y, w: item.w, h: item.h },
    }
  }

  const move = (event) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    const dx = (event.clientX - drag.startX) / drag.unit
    const dy = (event.clientY - drag.startY) / drag.unit
    const { from } = drag
    const next = drag.mode === 'move' ? { ...from, x: from.x + dx, y: from.y + dy } : { ...from, w: from.w + dx, h: from.h + dy }
    drag.box = fitBox(next, item.ratio) // the ref keeps the latest box for `end`
    setDraft(drag.box)
  }

  const end = (event) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    dragRef.current = null
    if (drag.box) onDone(drag.box) // a click without a move changes nothing
    setDraft(null)
  }

  return { box: draft ?? item, dragging: draft !== null, start, move, end }
}

export default useDragResize

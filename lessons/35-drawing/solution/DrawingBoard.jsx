import { useLayoutEffect, useRef } from 'react'
import { HEIGHT, WIDTH, drawEntry, drawStrokeEnd, drawStrokeSegments, drawStrokeStart, isShape, paintLayer } from './render.js'
import { newId } from './drawingReducer.js'

// The drawing surface: one <canvas> per layer, stacked on top of each other, and a preview canvas
// on top of them all. The preview shows a shape while it is being dragged and the strokes other
// tabs are drawing right now. Pointer events cover the mouse, a finger and a pen with one API.
const DrawingBoard = ({ me, layers, entries, hidden, activeLayer, tool, color, size, drafts, label, onDraft, onDropDraft, onCommit, onBlocked, onInput }) => {
  const layerRefs = useRef(new Map()) // layer id → its <canvas> element
  const previewRef = useRef(null)
  const cursorRef = useRef(null)
  const liveRef = useRef(null) // my stroke or shape in progress: a ref, so a move does not re-render
  const pointerRef = useRef(null) // the pointer that draws; a second finger is ignored

  // The 2D drawing context of a layer's canvas: the object with the drawing methods.
  const contextOf = (layerId) => layerRefs.current.get(layerId)?.getContext('2d')

  // Repaint the layers whenever the drawing changes: a finished stroke, an undo, a change in another tab.
  // A layout effect runs before the browser shows the frame, so the canvases never flicker.
  useLayoutEffect(() => {
    const live = liveRef.current
    layers.forEach((layer) => {
      const ctx = contextOf(layer.id)
      if (!ctx) return
      const layerEntries = entries.filter((entry) => entry.layer === layer.id)
      // My stroke in progress is not in the drawing yet, but it must not vanish meanwhile.
      const mine = live && live.layer === layer.id && !isShape(live.tool) ? live : null
      paintLayer(ctx, layerEntries, mine)
    })
  }, [layers, entries])

  const paintPreview = () => {
    const ctx = previewRef.current?.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, WIDTH, HEIGHT)
    // Others' strokes in progress (an eraser has nothing to show until it is finished).
    Object.values(drafts)
      .filter((draft) => draft.tool !== 'eraser' && !hidden.includes(draft.layer))
      .forEach((draft) => drawEntry(ctx, draft))
    const live = liveRef.current
    if (live && isShape(live.tool)) drawEntry(ctx, live)
  }

  // Repaint the preview when another tab's draft changes or a layer is hidden or shown.
  useLayoutEffect(() => {
    paintPreview()
  }, [drafts, hidden])

  // From screen pixels to canvas pixels: the canvas has 1200 × 900 pixels, the screen shows it smaller or larger.
  const toPoint = (event) => {
    const rect = previewRef.current.getBoundingClientRect()
    const x = ((event.clientX - rect.left) * WIDTH) / rect.width
    const y = ((event.clientY - rect.top) * HEIGHT) / rect.height
    // Pens report pressure (0–1); a mouse and a finger draw with a steady width.
    const pressure = event.pointerType === 'pen' && event.pressure > 0 ? 0.35 + event.pressure * 1.3 : 1
    return [Math.round(x), Math.round(y), Math.round(pressure * 100) / 100]
  }

  // A circle under the mouse shows how big the brush is.
  const moveCursor = (event) => {
    const cursor = cursorRef.current
    if (event.pointerType !== 'mouse') return
    const rect = previewRef.current.getBoundingClientRect()
    const diameter = Math.max(4, (size * rect.width) / WIDTH)
    cursor.hidden = false
    cursor.style.width = `${diameter}px`
    cursor.style.height = `${diameter}px`
    cursor.style.translate = `${event.clientX - rect.left - diameter / 2}px ${event.clientY - rect.top - diameter / 2}px`
  }

  const onPointerDown = (event) => {
    onInput(event.pointerType)
    if (pointerRef.current !== null) return
    if (event.pointerType === 'mouse' && event.button !== 0) return
    if (hidden.includes(activeLayer)) {
      onBlocked()
      return
    }
    // Capture: the moves keep coming to this canvas even if the pointer leaves it.
    event.currentTarget.setPointerCapture(event.pointerId)
    pointerRef.current = event.pointerId
    const start = toPoint(event)
    const entry = { id: newId(), by: me, layer: activeLayer, tool, color, size, points: isShape(tool) ? [start, start] : [start] }
    liveRef.current = entry
    if (isShape(tool)) paintPreview()
    else drawStrokeStart(contextOf(activeLayer), entry)
    onDraft(entry)
  }

  const onPointerMove = (event) => {
    moveCursor(event)
    const entry = liveRef.current
    if (!entry || event.pointerId !== pointerRef.current) return
    if (isShape(entry.tool)) {
      // A shape only moves its end point; the preview is painted again from scratch.
      entry.points[1] = toPoint(event)
      paintPreview()
    } else {
      // Coalesced events: every position the pointer passed since the last frame, so fast strokes stay smooth.
      const coalesced = event.nativeEvent.getCoalescedEvents?.() ?? []
      const moves = coalesced.length ? coalesced : [event.nativeEvent]
      const from = entry.points.length
      moves.forEach((move) => entry.points.push(toPoint(move)))
      // (No context: another tab has just deleted this layer. The finished stroke will be ignored too.)
      const ctx = contextOf(entry.layer)
      if (ctx) drawStrokeSegments(ctx, entry, from)
    }
    onDraft(entry)
  }

  const finish = (event) => {
    const entry = liveRef.current
    if (!entry || event.pointerId !== pointerRef.current) return
    liveRef.current = null
    pointerRef.current = null
    if (isShape(entry.tool)) {
      paintPreview()
      const [[x1, y1], [x2, y2]] = entry.points
      if (x1 === x2 && y1 === y2) {
        onDropDraft(entry.id) // a click without dragging makes no shape
        return
      }
    } else {
      const ctx = contextOf(entry.layer)
      if (ctx) drawStrokeEnd(ctx, entry)
    }
    onCommit({ ...entry, at: Date.now() })
  }

  return (
    <div className={`dr-board${hidden.includes(activeLayer) ? ' is-blocked' : ''}`}>
      {layers.map((layer) => (
        <canvas
          key={layer.id}
          ref={(element) => {
            layerRefs.current.set(layer.id, element)
            return () => layerRefs.current.delete(layer.id)
          }}
          width={WIDTH}
          height={HEIGHT}
          hidden={hidden.includes(layer.id)}
          aria-hidden="true"
        />
      ))}
      <canvas
        ref={previewRef}
        className="dr-board__top"
        width={WIDTH}
        height={HEIGHT}
        role="img"
        aria-label={label}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finish}
        onPointerCancel={finish}
        onPointerLeave={() => {
          cursorRef.current.hidden = true
        }}
      />
      <span ref={cursorRef} className={`dr-cursor${tool === 'eraser' ? ' is-eraser' : ''}`} hidden aria-hidden="true" />
    </div>
  )
}

export default DrawingBoard

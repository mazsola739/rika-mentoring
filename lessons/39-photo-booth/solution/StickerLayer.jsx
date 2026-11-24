import { useRef } from 'react'
import { useText } from '@shared/i18n.js'
import { stickerSrc } from './stickers.js'
import { TEXT } from './text.js'

const STEP = 0.02 // one arrow key press moves the sticker 2% of the picture
export const MIN_SIZE = 0.06
export const MAX_SIZE = 0.9

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

// The stickers on top of the live preview. Positions are shares of the picture (0–1), so the same
// numbers work on any screen size and on the photo canvas. When `draggable` is false (the stickers
// follow the face), they are just pictures.
const StickerLayer = ({ stickers, draggable, onChange, onRemove, onActivate }) => {
  const t = useText(TEXT)
  const dragRef = useRef(null) // { kind, startX, startY, x, y, width, height } while dragging

  const startDrag = (event, sticker) => {
    const layer = event.currentTarget.parentElement.getBoundingClientRect()
    dragRef.current = {
      kind: sticker.kind,
      startX: event.clientX, // where the pointer started…
      startY: event.clientY,
      x: sticker.x, // …and where the sticker was then
      y: sticker.y,
      width: layer.width, // the picture's size turns pixels into shares
      height: layer.height,
    }
    // Pointer capture: the sticker keeps getting the moves even when the pointer runs off it.
    event.currentTarget.setPointerCapture(event.pointerId)
    onActivate(sticker.kind)
  }

  const drag = (event) => {
    const d = dragRef.current
    if (!d) return
    onChange(d.kind, {
      x: clamp(d.x + (event.clientX - d.startX) / d.width, 0, 1),
      y: clamp(d.y + (event.clientY - d.startY) / d.height, 0, 1),
    })
  }

  const cancelDrag = () => {
    dragRef.current = null
  }

  // The sticker lands where the pointer is let go (the browser may skip the last move event).
  const endDrag = (event) => {
    drag(event)
    cancelDrag()
  }

  const handleKey = (event, sticker) => {
    const step = event.shiftKey ? STEP * 3 : STEP
    const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }
    if (moves[event.key]) {
      const [dx, dy] = moves[event.key]
      onChange(sticker.kind, { x: clamp(sticker.x + dx, 0, 1), y: clamp(sticker.y + dy, 0, 1) })
    } else if (event.key === '+' || event.key === '=') {
      onChange(sticker.kind, { size: clamp(sticker.size * 1.1, MIN_SIZE, MAX_SIZE) })
    } else if (event.key === '-') {
      onChange(sticker.kind, { size: clamp(sticker.size / 1.1, MIN_SIZE, MAX_SIZE) })
    } else if (event.key === 'Delete' || event.key === 'Backspace') {
      onRemove(sticker.kind)
    } else {
      return
    }
    event.preventDefault() // the arrow keys should not scroll the page
  }

  return (
    <div className="pb-stickers">
      {stickers.map((sticker) => {
        // left/top is the centre (the CSS moves the sticker back by half its size).
        const style = { left: `${sticker.x * 100}%`, top: `${sticker.y * 100}%`, width: `${sticker.size * 100}%` }
        const image = <img src={stickerSrc(sticker.kind)} alt="" draggable="false" />
        return draggable ? (
          <button
            key={sticker.kind}
            type="button"
            className="pb-sticker is-draggable"
            style={style}
            aria-label={t.stickerLabel(t.stickerNames[sticker.kind])}
            onPointerDown={(event) => startDrag(event, sticker)}
            onPointerMove={drag}
            onPointerUp={endDrag}
            onPointerCancel={cancelDrag}
            onKeyDown={(event) => handleKey(event, sticker)}
            onFocus={() => onActivate(sticker.kind)}
          >
            {image}
          </button>
        ) : (
          <span key={sticker.kind} className="pb-sticker" style={style} aria-hidden="true">
            {image}
          </span>
        )
      })}
    </div>
  )
}

export default StickerLayer

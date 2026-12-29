import { useRef, useState } from 'react'
import { BOARD_H, BOARD_W } from '../seed.js'

const MIN = 70
const clamp = (value, low, high) => Math.min(Math.max(value, low), high)

// One thing on the board. While you drag, the new place lives only here (`live`); the board hears about it when you let go.
const Item = ({ item, selected, t, onChange, onFront, onSelect, onRemove }) => {
  const [live, setLive] = useState(null)
  const start = useRef(null)
  const now = live ?? item

  const down = (event) => {
    if (event.target.closest('[data-nodrag]')) return
    event.currentTarget.setPointerCapture(event.pointerId)
    start.current = { mode: event.target.dataset.handle ? 'resize' : 'move', px: event.clientX, py: event.clientY, ...item }
    onFront(item.id)
    onSelect(item.id)
  }

  const move = (event) => {
    const s = start.current
    if (!s) return
    const dx = event.clientX - s.px
    const dy = event.clientY - s.py
    if (s.mode === 'move') {
      setLive({ ...item, x: clamp(s.x + dx, 0, BOARD_W - item.w), y: clamp(s.y + dy, 0, BOARD_H - item.h) })
    } else {
      setLive({ ...item, w: clamp(s.w + dx, MIN, BOARD_W - item.x), h: clamp(s.h + dy, MIN, BOARD_H - item.y) })
    }
  }

  const up = () => {
    if (live) onChange(item.id, { x: live.x, y: live.y, w: live.w, h: live.h })
    setLive(null)
    start.current = null
  }

  return (
    <div
      className={`mood__item mood__item--${item.type}${selected ? ' is-selected' : ''}${live ? ' is-moving' : ''}`}
      style={{ left: now.x, top: now.y, width: now.w, height: now.h, zIndex: item.z, background: item.type === 'color' ? item.color : undefined }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    >
      {item.type === 'image' && <img className="mood__img" src={item.src} alt="" draggable={false} />}
      {item.type === 'note' && <textarea className="mood__text" data-nodrag value={item.text} aria-label={t.noteText} placeholder={t.newNote} onChange={(event) => onChange(item.id, { text: event.target.value })} />}
      {item.type === 'color' && (
        <label className="mood__swatch" data-nodrag>
          <input type="color" value={item.color} aria-label={t.color} onChange={(event) => onChange(item.id, { color: event.target.value })} />
          <span>{item.color}</span>
        </label>
      )}
      <button type="button" className="mood__remove" data-nodrag aria-label={t.remove} onClick={() => onRemove(item.id)}>
        ×
      </button>
      <span className="mood__grip" data-handle="resize" role="presentation" title={t.resize} />
    </div>
  )
}

export default Item

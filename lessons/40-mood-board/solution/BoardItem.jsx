import { useLang, useText } from '@shared/i18n.js'
import { TEXT, inLang } from './text.js'
import { colorName, inkFor } from './colors.js'
import { fitBox } from './boardGeometry.js'
import { isUpload } from './useBoards.js'
import useDragResize from './useDragResize.js'

// A screen reader name for an item, e.g. "Note: Warm sunset light…" or "Color tile: Gold".
export const itemLabel = (item, t, lang) => {
  if (item.type === 'note') return `${t.note}: ${inLang(item.text, lang)}`
  if (item.type === 'color') return t.colorTile(colorName(item.color, lang))
  return isUpload(item) ? t.upload : `${t.picture}: ${inLang(item.alt, lang)}`
}

// One note, color tile or picture on the board. It can be dragged, resized with its corner
// handle, and moved or resized with the keyboard too.
const BoardItem = ({ item, boardRef, selected, editing, helpId, onSelect, onChange, onFront, onRemove, onEdit, onEditDone }) => {
  const t = useText(TEXT)
  const lang = useLang()
  const { box, dragging, start, move, end } = useDragResize(item, boardRef, (next) => onChange(item.id, next))

  const grab = (event, mode) => {
    if (editing || (event.pointerType === 'mouse' && event.button !== 0)) return
    start(event, mode)
    onSelect(item.id)
    onFront(item.id)
  }

  const onKeyDown = (event) => {
    if (editing || event.target !== event.currentTarget) return
    const step = event.shiftKey ? 0.05 : 0.01
    const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }
    if (moves[event.key]) {
      event.preventDefault()
      const [dx, dy] = moves[event.key]
      onChange(item.id, fitBox({ ...item, x: item.x + dx, y: item.y + dy }, item.ratio))
    } else if (event.key === '+' || event.key === '=' || event.key === '-') {
      event.preventDefault()
      const d = event.key === '-' ? -0.02 : 0.02
      onChange(item.id, fitBox({ ...item, w: item.w + d, h: item.h + d }, item.ratio))
    } else if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault()
      onRemove(item.id)
    } else if (event.key === 'Enter' && item.type === 'note') {
      event.preventDefault()
      onEdit(item.id)
    }
  }

  // 1cqw is 1 % of the board's width (the board is a CSS size container), so a box stored as
  // fractions of the width becomes CSS by multiplying by 100.
  const style = {
    left: `${box.x * 100}cqw`,
    top: `${box.y * 100}cqw`,
    width: `${box.w * 100}cqw`,
    height: `${box.h * 100}cqw`,
    zIndex: item.z,
    ...(item.type === 'note' ? { '--note': item.color, '--note-ink': inkFor(item.color) } : null),
    ...(item.type === 'color' ? { background: item.color } : null),
  }

  return (
    <div
      className={`mb-item mb-item--${item.type}${selected ? ' is-selected' : ''}${dragging ? ' is-dragging' : ''}`}
      style={style}
      tabIndex={0}
      role="group"
      aria-roledescription={t.item}
      aria-label={itemLabel(item, t, lang)}
      aria-describedby={helpId}
      onPointerDown={(e) => grab(e, 'move')}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={end}
      onFocus={(e) => e.target === e.currentTarget && onSelect(item.id)}
      onKeyDown={onKeyDown}
      onDoubleClick={() => item.type === 'note' && onEdit(item.id)}
    >
      {item.type === 'note' &&
        (editing ? (
          <textarea
            className="mb-note__input"
            defaultValue={inLang(item.text, lang)}
            placeholder={t.notePlaceholder}
            aria-label={t.note}
            autoFocus
            onFocus={(e) => e.target.select()}
            onBlur={(e) => onEditDone(item.id, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape' || (e.key === 'Enter' && (e.ctrlKey || e.metaKey))) e.currentTarget.blur()
            }}
          />
        ) : (
          <p className="mb-note__text">{inLang(item.text, lang) || t.notePlaceholder}</p>
        ))}
      {item.type === 'image' && <img src={item.src} alt="" draggable={false} />}

      {selected && !editing && (
        <span className="mb-handle" onPointerDown={(e) => grab(e, 'resize')} aria-hidden="true" title={t.resize} />
      )}
    </div>
  )
}

export default BoardItem

import { useId } from 'react'
import { useText } from '@shared/i18n.js'
import { TEXT } from './text.js'
import BoardItem from './BoardItem.jsx'

// The board itself: a 4:3 area; its items are absolutely positioned inside it.
// `boardRef` points at its DOM node: dragging needs its width in pixels, the PNG export its colors.
const Board = ({ board, boardRef, selectedId, editingId, onSelect, onChange, onFront, onRemove, onEdit, onEditDone }) => {
  const t = useText(TEXT)
  const helpId = useId()

  return (
    <>
      <div
        ref={boardRef}
        className="mb-board"
        onPointerDown={(e) => {
          // A press on the empty board clears the selection.
          if (e.target === e.currentTarget) onSelect(null)
        }}
      >
        {board.items.length === 0 && <p className="mb-empty">{t.emptyBoard}</p>}
        {board.items.map((item) => (
          <BoardItem
            key={item.id}
            item={item}
            boardRef={boardRef}
            selected={item.id === selectedId}
            editing={item.id === editingId}
            helpId={helpId}
            onSelect={onSelect}
            onChange={onChange}
            onFront={onFront}
            onRemove={onRemove}
            onEdit={onEdit}
            onEditDone={onEditDone}
          />
        ))}
      </div>
      <p id={helpId} className="visually-hidden">
        {t.help}
      </p>
    </>
  )
}

export default Board

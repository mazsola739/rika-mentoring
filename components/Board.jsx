import { DndContext, DragOverlay, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { useState } from 'react'
import Column from './Column.jsx'

const Board = ({ board, t, dispatch }) => {
  const [activeId, setActiveId] = useState(null)
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }))
  const active = board.columns.flatMap((column) => column.cards).find((card) => card.id === activeId)

  const onDragEnd = ({ active, over }) => {
    setActiveId(null)
    if (!over) return
    // Dropped on a card: go before it. Dropped on a column: go to the end.
    dispatch({ type: 'move', id: active.id, column: over.data.current.column, before: over.data.current.card ? over.id : null })
  }

  return (
    <DndContext sensors={sensors} onDragStart={({ active }) => setActiveId(active.id)} onDragEnd={onDragEnd} onDragCancel={() => setActiveId(null)}>
      <div className="kb__board">
        {board.columns.map((column) => (
          <Column key={column.id} column={column} t={t} dispatch={dispatch} />
        ))}
      </div>
      {/* The copy that follows the pointer; the real card stays in its place, dimmed. */}
      <DragOverlay>{active ? <div className={`kb__ticket kb__ghost kb__priority--${active.priority}`}>{active.title}</div> : null}</DragOverlay>
    </DndContext>
  )
}

export default Board

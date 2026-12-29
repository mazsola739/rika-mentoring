import { DndContext, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { STATUSES } from '../seed.js'
import Column from './Column.jsx'

const Board = ({ apps, hideRejected, t, onUpdate, onRemove }) => {
  // A small distance first, so a plain click on the handle does not count as a drag.
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }))

  // `active.id` is the card that was dropped, `over.id` the column it was dropped on.
  const onDragEnd = ({ active, over }) => {
    if (over) onUpdate(active.id, { status: over.id })
  }

  const columns = hideRejected ? STATUSES.filter((status) => status !== 'rejected') : STATUSES

  return (
    <DndContext sensors={sensors} onDragEnd={onDragEnd}>
      <div className="jobs__board">
        {columns.map((status) => (
          <Column key={status} status={status} apps={apps.filter((app) => app.status === status)} t={t} onUpdate={onUpdate} onRemove={onRemove} />
        ))}
      </div>
    </DndContext>
  )
}

export default Board

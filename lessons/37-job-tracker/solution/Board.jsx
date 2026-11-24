import { useState } from 'react'
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { useText } from '@shared/i18n.js'
import { STATUSES } from './jobs.js'
import columnKeyboard from './columnKeyboard.js'
import JobCard from './JobCard.jsx'
import { TEXT } from './text.js'

// Made once, outside the component: a new function on every render would set up the sensor again.
const keyboardCoordinates = columnKeyboard(STATUSES)
// The card glides to its place when dropped, unless the visitor asked for less motion.
const reduceMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// A column is a drop zone: useDroppable tells it when a card is over it.
const BoardColumn = ({ status, color, count, children }) => {
  const t = useText(TEXT)
  const { setNodeRef, isOver } = useDroppable({ id: status })

  return (
    <section
      ref={setNodeRef}
      className={`jt-col${isOver ? ' is-over' : ''}`}
      style={{ '--jt-col': color }}
      aria-labelledby={`jt-col-${status}`}
    >
      <header className="jt-col__head">
        <span className="jt-col__dot" aria-hidden="true" />
        <h3 id={`jt-col-${status}`}>{t.statuses[status]}</h3>
        <span className="jt-col__count">{count}</span>
      </header>
      {count > 0 ? <ul className="jt-col__list">{children}</ul> : <p className="jt-col__empty">{t.board.emptyColumn}</p>}
    </section>
  )
}

// A card that can be dragged. The mouse and touch listeners are on the whole card, so it can be
// grabbed anywhere; the keyboard starts a drag only on the handle (setActivatorNodeRef).
const DraggableCard = ({ job, ...cardProps }) => {
  const t = useText(TEXT)
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, isDragging } = useDraggable({
    id: job.id,
    data: { status: job.status },
    attributes: { roleDescription: t.board.roleDescription },
  })

  return (
    <li ref={setNodeRef} className="jt-col__item" {...listeners}>
      <JobCard job={job} isDragging={isDragging} handleProps={{ ref: setActivatorNodeRef, ...attributes }} {...cardProps} />
    </li>
  )
}

const Board = ({ jobs, now, colorOf, resumeOf, onMove, onEdit }) => {
  const t = useText(TEXT)
  const [activeId, setActiveId] = useState(null) // the card being dragged, for the DragOverlay
  const activeJob = jobs.find((job) => job.id === activeId) ?? null
  const companyOf = (id) => jobs.find((job) => job.id === id)?.company ?? ''

  // Three ways to pick up a card: the mouse (after 6 px of movement, so a click stays a click),
  // a finger (after holding still for 250 ms, so a swipe still scrolls the page) and the keyboard.
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: keyboardCoordinates }),
  )

  // What a screen reader hears during a drag (dnd-kit reads these out in a live region).
  const accessibility = {
    screenReaderInstructions: { draggable: t.board.instructions },
    announcements: {
      onDragStart: ({ active }) => t.board.picked(companyOf(active.id)),
      onDragOver: ({ active, over }) => (over ? t.board.over(companyOf(active.id), t.statuses[over.id]) : t.board.outside),
      // A drop into a new column is announced by the app ("… moved to …"), so it is not repeated here.
      onDragEnd: ({ active, over }) => {
        if (!over) return t.board.cancelled(companyOf(active.id))
        if (over.id === active.data.current?.status) return t.board.stays(companyOf(active.id), t.statuses[over.id])
        return undefined
      },
      onDragCancel: ({ active }) => t.board.cancelled(companyOf(active.id)),
    },
  }

  const handleDragEnd = ({ active, over }) => {
    setActiveId(null)
    if (over) onMove(active.id, over.id) // over.id is the id of the column: the new status
  }

  return (
    <DndContext
      sensors={sensors}
      accessibility={accessibility}
      onDragStart={({ active }) => setActiveId(active.id)}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveId(null)}
    >
      <div className="jt-board">
        {STATUSES.map((status) => {
          const items = jobs.filter((job) => job.status === status)
          return (
            <BoardColumn key={status} status={status} color={colorOf(status)} count={items.length}>
              {items.map((job) => (
                <DraggableCard key={job.id} job={job} now={now} resume={resumeOf(job)} onEdit={onEdit} />
              ))}
            </BoardColumn>
          )
        })}
      </div>

      {/* The copy of the card that follows the pointer (or the arrow keys) while dragging. */}
      <DragOverlay className="jt-col__item" dropAnimation={reduceMotion ? null : undefined}>
        {activeJob && <JobCard job={activeJob} now={now} resume={resumeOf(activeJob)} preview />}
      </DragOverlay>
    </DndContext>
  )
}

export default Board

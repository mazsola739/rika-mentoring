import { useRef, useState } from 'react'
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MeasuringStrategy,
  MouseSensor,
  TouchSensor,
  closestCenter,
  closestCorners,
  pointerWithin,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { useLang, useText } from '@shared/i18n.js'
import { COLUMNS, findCard, localize, moveCard } from './kanbanReducer.js'
import Column from './Column.jsx'
import Card from './Card.jsx'
import { TEXT } from './text.js'

const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

// Measure the drop targets again while dragging: the columns change size as a card moves between them.
const MEASURING = { droppable: { strategy: MeasuringStrategy.Always } }

const isColumn = (target) => COLUMNS.includes(target.id)
// The column of a drop target: a column is its own, a card is in the column of its SortableContext.
const columnOf = (target) => (isColumn(target) ? target.id : target.data.current?.sortable?.containerId)

// Where would the dragged card go if it was dropped over `over`?
// Over an empty column: into it. Over a card: before it, or after it if the dragged card is lower.
const dropTarget = (columns, active, over) => {
  if (COLUMNS.includes(over.id)) return { column: over.id, index: columns[over.id].length }
  const place = findCard(columns, over.id)
  if (!place) return null
  const rect = active.rect.current.translated
  const below = rect ? rect.top + rect.height / 2 > over.rect.top + over.rect.height / 2 : false
  return { column: place.column, index: place.index + (below ? 1 : 0) }
}

const Board = ({ board, onMoveCard, onAddCard, onEditCard }) => {
  const lang = useLang()
  const t = useText(TEXT)
  // While a card is dragged it moves in this copy of the columns; the real board changes only on the drop,
  // with one moveCard action (so one save and one message to the other tabs, not one per column it crossed).
  const [preview, setPreview] = useState(null)
  const [activeId, setActiveId] = useState(null)
  const dropped = useRef(null) // where the last drop put the card, for the screen reader announcement
  const lastOver = useRef(null) // the last drop target found under the pointer
  const columns = preview ?? board.columns

  // Which drop target is the dragged card over? (dnd-kit asks this on every move.)
  // An empty column is a target itself; in a column with cards, the cards are the targets.
  const usable = (target) => !isColumn(target) || columns[target.id].length === 0
  const detectCollisions = (args) => {
    // Keyboard: there is no pointer, so the closest card (or empty column) wins.
    if (!args.pointerCoordinates) {
      return closestCorners({ ...args, droppableContainers: args.droppableContainers.filter(usable) })
    }
    // Mouse and touch: the column under the pointer decides, then the card in it closest to the dragged one.
    // (Measured by distance alone, a card that just changed columns could flip back and forth.)
    const column = pointerWithin({ ...args, droppableContainers: args.droppableContainers.filter(isColumn) })[0]?.id
    if (!column) return lastOver.current ? [{ id: lastOver.current }] : [] // between two columns: no change
    const targets = args.droppableContainers.filter((target) => columnOf(target) === column && usable(target))
    const hits = closestCenter({ ...args, droppableContainers: targets })
    if (window.__kbDebug) console.info('HITS', column, targets.map((x) => x.id).join(','), hits.slice(0, 2).map((h) => h.id + ':' + Math.round(h.data.value)).join(' '), Math.round(args.collisionRect.top))
    lastOver.current = hits[0]?.id ?? null
    return hits
  }

  // Mouse: the drag starts after 6 px, so a click stays a click. Touch: press and hold for 200 ms, so a quick
  // swipe still scrolls the page. Keyboard: Space or Enter on the handle, then the arrow keys.
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const titleOf = (id) => localize(findCard(board.columns, id)?.card.title, lang)

  const handleDragStart = ({ active }) => {
    lastOver.current = null
    setActiveId(active.id)
    setPreview(board.columns)
  }

  // Over another column: move the card there in the preview, so that list opens a gap for it.
  // (Inside one column the sortable list makes room by itself.)
  const handleDragOver = ({ active, over }) => {
    if (window.__kbDebug) console.info('OVER', over?.id, JSON.stringify(preview && Object.fromEntries(Object.entries(preview).map(([k, v]) => [k, v.map((c) => c.id.slice(5))]))))
    if (!over || !preview) return
    const from = findCard(preview, active.id)
    const to = dropTarget(preview, active, over)
    if (!from || !to || from.column === to.column) return
    setPreview(moveCard(preview, active.id, to.column, to.index))
  }

  const handleDragEnd = ({ active, over }) => {
    if (window.__kbDebug) console.info('END', over?.id)
    let final = preview
    setPreview(null)
    setActiveId(null)
    if (!final) return

    // Inside one column the list only showed the new order while dragging: now make it real.
    const from = findCard(final, active.id)
    const overPlace = over ? findCard(final, over.id) : null
    if (from && overPlace && overPlace.column === from.column && overPlace.index !== from.index) {
      final = { ...final, [from.column]: arrayMove(final[from.column], from.index, overPlace.index) }
    }

    const start = findCard(board.columns, active.id)
    const end = findCard(final, active.id)
    if (!start || !end) return
    dropped.current = t.dnd.position(t.columns[end.column], end.index + 1, final[end.column].length)
    if (start.column !== end.column || start.index !== end.index) onMoveCard(active.id, end.column, end.index)
  }

  const handleDragCancel = () => {
    setPreview(null)
    setActiveId(null)
  }

  // What screen readers hear during a drag (dnd-kit reads these out in its own live region).
  const placeOf = (over) => {
    const sortable = over?.data.current?.sortable
    if (sortable) return t.dnd.position(t.columns[sortable.containerId], sortable.index + 1, sortable.items.length)
    if (over && COLUMNS.includes(over.id)) return t.dnd.column(t.columns[over.id])
    return ''
  }
  // Still over its own starting place: nothing new to say (undefined = no announcement).
  const atStart = (active, over) => {
    const start = findCard(board.columns, active.id)
    const sortable = over.data.current?.sortable
    return over.id === active.id && start?.column === sortable?.containerId && start?.index === sortable?.index
  }
  const announcements = {
    onDragStart: ({ active }) => t.dnd.start(titleOf(active.id), placeOf(active)),
    onDragOver: ({ active, over }) => (over && !atStart(active, over) ? t.dnd.over(titleOf(active.id), placeOf(over)) : undefined),
    onDragEnd: ({ active }) => t.dnd.end(titleOf(active.id), dropped.current ?? ''),
    onDragCancel: ({ active }) => t.dnd.cancel(titleOf(active.id)),
  }

  const active = activeId ? findCard(columns, activeId) : null

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={detectCollisions}
      measuring={MEASURING}
      accessibility={{ announcements, screenReaderInstructions: { draggable: t.dnd.instructions } }}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <div className={`kb-board${active ? ' is-dragging' : ''}`}>
        <div className="kb-columns">
          {COLUMNS.map((column) => (
            <Column
              key={column}
              column={column}
              cards={columns[column]}
              members={board.members}
              isTarget={active?.column === column}
              onAdd={onAddCard}
              onEdit={onEditCard}
            />
          ))}
        </div>
      </div>

      {/* The copy that follows the pointer. It sits outside .kb-board: a container query there would
          make position: fixed relative to the board instead of the window. */}
      <DragOverlay className="kb-overlay" dropAnimation={reduceMotion ? null : undefined}>
        {active && <Card card={active.card} members={board.members} done={active.column === 'done'} overlay />}
      </DragOverlay>
    </DndContext>
  )
}

export default Board

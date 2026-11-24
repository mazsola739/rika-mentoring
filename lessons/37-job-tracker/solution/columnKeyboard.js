// dnd-kit's keyboard sensor moves a picked-up card 25 pixels per arrow key press by default.
// On a board it is easier if every press jumps to the next or the previous column:
// → and ↓ go to the next column, ← and ↑ to the previous one (on a phone the columns are stacked).
const STEPS = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }

// columns: the column ids in order. Returns a coordinate getter for KeyboardSensor.
const columnKeyboard = (columns) => (event, { context: { active, collisionRect, droppableRects, over } }) => {
  const step = STEPS[event.code]
  if (!step) return undefined
  event.preventDefault() // the arrow keys must not scroll the page meanwhile
  if (!active || !collisionRect) return undefined

  // Where the card is now: over a column, or (at the very start) in its own column.
  const current = columns.indexOf(over?.id ?? active.data.current?.status)
  const target = columns[current + step]
  const rect = target ? droppableRects.get(target) : null
  if (!rect) return undefined // already in the first or the last column

  // The card's new top-left corner: centred in the target column, just below its top edge.
  return { x: rect.left + (rect.width - collisionRect.width) / 2, y: rect.top + 8 }
}

export default columnKeyboard

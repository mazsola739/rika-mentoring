import { useState } from 'react'

// Undo and redo for this tab, on top of the shared drawing.
// The undo stack is simply this tab's own entries in the drawing, newest last: undo takes the
// top one off. What was undone waits on the redo stack. Another tab's strokes are never undone here.
const useHistory = (drawing, apply, me) => {
  const [redoStack, setRedoStack] = useState([])
  const mine = drawing.entries.filter((entry) => entry.by === me)
  // A stroke on a layer that has been deleted since cannot come back.
  const redoable = redoStack.filter((entry) => drawing.layers.some((layer) => layer.id === entry.layer))

  const add = (entry) => {
    apply({ type: 'add', entry })
    setRedoStack([]) // after a new change the undone ones are gone, as in every editor
  }

  const undo = () => {
    const last = mine.at(-1)
    if (!last) return false
    apply({ type: 'remove', id: last.id })
    setRedoStack([...redoable, last])
    return true
  }

  const redo = () => {
    const next = redoable.at(-1)
    if (!next) return false
    apply({ type: 'add', entry: next })
    setRedoStack(redoable.slice(0, -1))
    return true
  }

  return { add, undo, redo, canUndo: mine.length > 0, canRedo: redoable.length > 0 }
}

export default useHistory

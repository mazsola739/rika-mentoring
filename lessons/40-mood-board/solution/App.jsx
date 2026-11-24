import { useRef, useState } from 'react'
import AppFrame, { useLesson } from '@shared/ui/AppFrame.jsx'
import { useText } from '@shared/i18n.js'
import { TEXT } from './text.js'
import { BOARD_HEIGHT } from './boardGeometry.js'
import useBoards from './useBoards.js'
import useSharedBoard from './useSharedBoard.js'
import BoardTabs, { boardName } from './BoardTabs.jsx'
import SharedBoardNotice from './SharedBoardNotice.jsx'
import SelectionBar from './SelectionBar.jsx'
import Board from './Board.jsx'
import ExportButton from './ExportButton.jsx'
import SharePanel from './SharePanel.jsx'
import AddPanel from './AddPanel.jsx'
import PhotoSearch from './PhotoSearch.jsx'
import './app.css'

const MoodBoard = () => {
  const t = useText(TEXT)
  const { palette } = useLesson()
  const boards = useBoards()
  const shared = useSharedBoard()
  const { active } = boards
  // The board's DOM node: dragging divides pixel distances by its width, the export reads its colors.
  const boardRef = useRef(null)
  const [selectedId, setSelectedId] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [shareOpen, setShareOpen] = useState(false)

  const noteColors = [...palette.colors, '#FFFFFF']
  const selected = active.items.find((i) => i.id === selectedId) ?? null
  const activeName = boardName(active, boards.boards.indexOf(active), t)

  const clearSelection = () => {
    setSelectedId(null)
    setEditingId(null)
  }

  // A new item is selected at once; a new note opens for typing.
  const add = (item) => {
    const id = boards.addItem(item)
    setSelectedId(id)
    if (item.type === 'note') setEditingId(id)
  }

  const remove = (id) => {
    boards.removeItem(id)
    if (selectedId === id) clearSelection()
  }

  const finishEdit = (id, text) => {
    boards.updateItem(id, { text })
    setEditingId(null)
  }

  const switchBoard = (id) => {
    clearSelection()
    boards.selectBoard(id)
  }

  // The picture's palette as a row of small tiles right below it (or above it, if there is no room below).
  const pinPalette = (colors) => {
    const size = Math.min(0.08, selected.w / colors.length)
    const below = selected.y + selected.h + 0.012
    const y = below + size <= BOARD_HEIGHT ? below : Math.max(0, selected.y - size - 0.012)
    const x = Math.min(selected.x, 1 - colors.length * size)
    boards.addItems(colors.map((color, i) => ({ type: 'color', color, x: x + i * size, y, w: size, h: size })))
  }

  const acceptShared = (board) => {
    clearSelection()
    boards.addBoard(board.name || t.sharedName, board.items)
    shared.clear()
  }

  return (
    <div className="mb">
      <SharedBoardNotice shared={shared} onAccept={acceptShared} />

      <BoardTabs
        boards={boards.boards}
        active={active}
        onSelect={switchBoard}
        onAdd={() => {
          clearSelection()
          boards.addBoard()
        }}
        onRename={boards.renameBoard}
        onRemove={boards.removeBoard}
      />

      {boards.saveFailed && (
        <p className="mb-alert" role="alert">
          {t.storageFull}
        </p>
      )}

      <SelectionBar
        item={selected}
        editing={editingId === selected?.id}
        colors={noteColors}
        onColor={(color) => boards.updateItem(selected.id, { color })}
        onEdit={() => (editingId === selected.id ? document.activeElement?.blur() : setEditingId(selected.id))}
        onFront={() => boards.bringToFront(selected.id)}
        onRemove={() => remove(selected.id)}
        onAddColor={(color) => boards.addItem({ type: 'color', color, w: 0.1, h: 0.1 })}
        onPinPalette={pinPalette}
      />

      <Board
        board={active}
        boardRef={boardRef}
        selectedId={selectedId}
        editingId={editingId}
        onSelect={setSelectedId}
        onChange={boards.updateItem}
        onFront={boards.bringToFront}
        onRemove={remove}
        onEdit={setEditingId}
        onEditDone={finishEdit}
      />

      <div className="mb-row mb-actions">
        <button
          type="button"
          className="btn btn--ghost"
          aria-expanded={shareOpen}
          aria-controls={shareOpen ? 'mb-share' : undefined}
          onClick={() => setShareOpen((open) => !open)}
        >
          {t.share}
        </button>
        <ExportButton board={active} name={activeName} boardRef={boardRef} />
      </div>
      {shareOpen && <SharePanel id="mb-share" board={active} onClose={() => setShareOpen(false)} />}

      <AddPanel colors={palette.colors} noteColor={palette.colors.at(-1)} onAdd={add} />
      <PhotoSearch onAdd={add} />
    </div>
  )
}

const App = () => {
  return (
    <AppFrame slug="mood-board">
      <MoodBoard />
    </AppFrame>
  )
}

export default App

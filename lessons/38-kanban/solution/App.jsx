import { useState } from 'react'
import AppFrame from '@shared/ui/AppFrame.jsx'
import { useLang, useText } from '@shared/i18n.js'
import { createId, emptyColumns, findCard, localize } from './kanbanReducer.js'
import useKanban from './useKanban.js'
import BoardTabs from './BoardTabs.jsx'
import BoardHeader from './BoardHeader.jsx'
import Board from './Board.jsx'
import SyncBar from './SyncBar.jsx'
import CardDialog from './CardDialog.jsx'
import BoardDialog from './BoardDialog.jsx'
import { TEXT } from './text.js'
import './app.css'

const Kanban = () => {
  const lang = useLang()
  const t = useText(TEXT)
  const { boards, status, reload, apply, reset, saveStatus, retrySave, otherTabs, lastRemote } = useKanban()
  const [activeId, setActiveId] = useState(null) // which board this tab shows (each tab can show another one)
  const [dialog, setDialog] = useState(null) // null | { kind: 'card', column, card } | { kind: 'board', board }
  const [message, setMessage] = useState('') // for screen readers: what the last action did

  // If the chosen board is gone (deleted here or in another tab), the first board is shown.
  const board = boards.find((b) => b.id === activeId) ?? boards[0] ?? null

  if (status === 'loading') {
    return (
      <div className="kb kb-state" role="status">
        <span className="kb-spinner" aria-hidden="true" />
        {t.loading}
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="kb kb-state kb-state--error" role="alert">
        <p>{t.loadError}</p>
        <button type="button" className="btn" onClick={reload}>
          {t.tryAgain}
        </button>
      </div>
    )
  }

  const saveCard = ({ column, ...fields }) => {
    if (dialog.card) {
      const cardId = dialog.card.id
      apply({ type: 'updateCard', boardId: board.id, cardId, changes: fields })
      const place = findCard(board.columns, cardId)
      if (place && place.column !== column) {
        apply({ type: 'moveCard', boardId: board.id, cardId, to: column, index: board.columns[column].length })
      }
      setMessage(t.saved(localize(fields.title, lang)))
    } else {
      apply({ type: 'addCard', boardId: board.id, column, card: { id: createId(), ...fields } })
      setMessage(t.added(localize(fields.title, lang)))
    }
  }

  const deleteCard = () => {
    apply({ type: 'deleteCard', boardId: board.id, cardId: dialog.card.id })
    setMessage(t.deleted(localize(dialog.card.title, lang)))
  }

  const saveBoard = ({ name, members }) => {
    if (dialog.board) {
      apply({ type: 'updateBoard', boardId: dialog.board.id, changes: { name, members } })
      setMessage(t.boardSaved(localize(name, lang)))
    } else {
      const newBoard = { id: createId(), name, members, columns: emptyColumns() }
      apply({ type: 'addBoard', board: newBoard })
      setActiveId(newBoard.id)
      setMessage(t.boardAdded(name))
    }
  }

  const deleteBoard = () => {
    apply({ type: 'deleteBoard', boardId: dialog.board.id })
    setActiveId(null)
    setMessage(t.boardDeleted(localize(dialog.board.name, lang)))
  }

  const restoreSamples = () => {
    if (!window.confirm(t.resetConfirm)) return
    setActiveId(null)
    reset()
  }

  return (
    <div className="kb">
      <SyncBar otherTabs={otherTabs} lastRemote={lastRemote} boards={boards} saveStatus={saveStatus} onRetry={retrySave} />

      <BoardTabs boards={boards} activeId={board?.id} onSelect={setActiveId} onNew={() => setDialog({ kind: 'board', board: null })} />

      {board ? (
        <>
          <BoardHeader
            board={board}
            onSettings={() => setDialog({ kind: 'board', board })}
            onAddCard={() => setDialog({ kind: 'card', column: 'todo', card: null })}
          />
          <Board
            board={board}
            onMoveCard={(cardId, to, index) => apply({ type: 'moveCard', boardId: board.id, cardId, to, index })}
            onAddCard={(column) => setDialog({ kind: 'card', column, card: null })}
            onEditCard={(card, column) => setDialog({ kind: 'card', column, card })}
          />
          <p className="kb-help">{t.help}</p>
        </>
      ) : (
        <div className="kb-state">
          <p>{t.noBoards}</p>
          <button type="button" className="btn" onClick={() => setDialog({ kind: 'board', board: null })}>
            {t.createBoard}
          </button>
        </div>
      )}

      <div className="kb-footer">
        <button type="button" className="kb-link" onClick={restoreSamples}>
          {t.reset}
        </button>
      </div>

      <p className="visually-hidden" aria-live="polite">
        {message}
      </p>

      {dialog?.kind === 'card' && board && (
        <CardDialog
          card={dialog.card}
          column={dialog.column}
          members={board.members}
          onSave={saveCard}
          onDelete={deleteCard}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.kind === 'board' && (
        <BoardDialog board={dialog.board} onSave={saveBoard} onDelete={deleteBoard} onClose={() => setDialog(null)} />
      )}
    </div>
  )
}

const App = () => {
  return (
    <AppFrame slug="kanban">
      <Kanban />
    </AppFrame>
  )
}

export default App

import { useLang, useText } from '@shared/i18n.js'
import { findCard, localize } from './kanbanReducer.js'
import { TEXT } from './text.js'

// A change from another tab, in words.
const describeRemote = (action, boards, t, lang) => {
  if (!action) return ''
  const board = boards.find((b) => b.id === (action.boardId ?? action.board?.id))
  const cardTitle = (cardId) => localize(board && findCard(board.columns, cardId)?.card.title, lang)
  switch (action.type) {
    case 'addCard':
      return t.remote.addCard(localize(action.card.title, lang))
    case 'updateCard':
      return t.remote.updateCard(cardTitle(action.cardId))
    case 'moveCard':
      return t.remote.moveCard(cardTitle(action.cardId), t.columns[action.to])
    case 'deleteCard':
      return t.remote.deleteCard
    case 'addBoard':
      return t.remote.addBoard(localize(action.board.name, lang))
    case 'updateBoard':
      return t.remote.updateBoard(localize(board?.name, lang))
    case 'deleteBoard':
      return t.remote.deleteBoard
    default:
      return ''
  }
}

// Live status: how many other tabs are open, the last change from them, and whether everything is saved.
const SyncBar = ({ otherTabs, lastRemote, boards, saveStatus, onRetry }) => {
  const lang = useLang()
  const t = useText(TEXT)
  const remote = describeRemote(lastRemote, boards, t, lang)

  return (
    <div className="kb-sync">
      <div className="kb-sync__live">
        <span className={`kb-live-dot${otherTabs > 0 ? ' is-on' : ''}`} aria-hidden="true" />
        <span>{otherTabs > 0 ? t.live.others(otherTabs) : t.live.alone}</span>
        <a className="kb-link" href="?view=solution" target="_blank" rel="noopener noreferrer">
          {t.live.openTab}
          <span className="visually-hidden"> ({t.live.newTab})</span>
        </a>
      </div>

      <div className={`kb-save kb-save--${saveStatus}`}>
        {saveStatus === 'error' ? (
          <span role="alert">
            {t.save.error}{' '}
            <button type="button" className="kb-link" onClick={onRetry}>
              {t.save.retry}
            </button>
          </span>
        ) : (
          <span>{saveStatus === 'saving' ? t.save.saving : t.save.saved}</span>
        )}
      </div>

      <p className="kb-sync__remote" aria-live="polite">
        {remote}
      </p>
    </div>
  )
}

export default SyncBar

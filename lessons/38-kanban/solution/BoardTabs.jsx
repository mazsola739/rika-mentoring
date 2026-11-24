import { useLang, useText } from '@shared/i18n.js'
import { countCards, localize } from './kanbanReducer.js'
import { TEXT } from './text.js'

// The list of boards: one button per board (the open one is pressed) and one for a new board.
const BoardTabs = ({ boards, activeId, onSelect, onNew }) => {
  const lang = useLang()
  const t = useText(TEXT)

  return (
    <nav className="kb-tabs" aria-label={t.boards}>
      <ul className="kb-tabs__list">
        {boards.map((board) => {
          const count = countCards(board)
          return (
            <li key={board.id}>
              <button type="button" className="chip kb-tab" aria-pressed={board.id === activeId} onClick={() => onSelect(board.id)}>
                {localize(board.name, lang)}
                <span className="kb-tab__count">
                  <span aria-hidden="true">{count}</span>
                  <span className="visually-hidden">, {t.cardsIn(count)}</span>
                </span>
              </button>
            </li>
          )
        })}
        <li>
          <button type="button" className="chip kb-tab kb-tab--new" onClick={onNew}>
            <span aria-hidden="true">+</span> {t.newBoard}
          </button>
        </li>
      </ul>
    </nav>
  )
}

export default BoardTabs

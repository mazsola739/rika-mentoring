import { useLang, useText } from '@shared/i18n.js'
import { countCards, localize } from './kanbanReducer.js'
import Avatar from './Avatar.jsx'
import { SettingsIcon } from './icons.jsx'
import { TEXT } from './text.js'

// The open board's name, its team, how far it is, and its two main buttons.
const BoardHeader = ({ board, onSettings, onAddCard }) => {
  const lang = useLang()
  const t = useText(TEXT)
  const total = countCards(board)
  const done = board.columns.done.length

  return (
    <div className="kb-head">
      <div className="kb-head__title">
        <h2>{localize(board.name, lang)}</h2>
        <div className="kb-team">
          <span className="kb-team__label">{t.team}:</span>
          {board.members.length === 0 ? (
            <span className="kb-team__empty">{t.noTeam}</span>
          ) : (
            <ul className="kb-team__list">
              {board.members.map((member) => (
                <li key={member.id}>
                  <Avatar member={member} />
                  {member.name}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="kb-head__actions">
        <button type="button" className="btn btn--ghost" onClick={onSettings}>
          <SettingsIcon /> {t.boardSettings}
        </button>
        <button type="button" className="btn" onClick={onAddCard}>
          <span aria-hidden="true">+</span> {t.addCard}
        </button>
      </div>

      <div className="kb-progress">
        <span className="kb-progress__label">{t.progress(done, total)}</span>
        <span className="kb-progress__bar" aria-hidden="true">
          <span style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
        </span>
      </div>
    </div>
  )
}

export default BoardHeader

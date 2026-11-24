import { useText } from '@shared/i18n.js'
import { TEXT } from './text.js'

// The card over the board when the snake is not moving: before the start, in a pause and after the game.
// Its button starts, continues or restarts the game (onPlay).
const GameOverlay = ({ status, game, levelName, place, onPlay }) => {
  const t = useText(TEXT)
  const text = t[status] // t.ready, t.paused or t.over

  return (
    <div className="sn-overlay">
      <div className="sn-overlay__card">
        <p className="sn-overlay__title">{text.title}</p>
        {status === 'ready' && (
          <p className="sn-overlay__level">
            {t.level}: {levelName}
          </p>
        )}
        {status === 'over' && (
          <>
            <p>{game.crash ? t.crash[game.crash] : t.full}</p>
            <p>{t.scored(game.score)}</p>
            {place > 0 && <p className="sn-overlay__record">{place === 1 ? t.newBest : t.ranked(place)}</p>}
          </>
        )}
        <p className="sn-overlay__hint">{text.hint}</p>
        <button type="button" className="btn" onClick={onPlay}>
          {text.button}
        </button>
      </div>
    </div>
  )
}

export default GameOverlay

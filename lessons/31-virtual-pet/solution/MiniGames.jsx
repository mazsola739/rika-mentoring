import { useEffect, useRef, useState } from 'react'
import { MIN_ENERGY } from './petRules.js'
import ColorMemory from './ColorMemory.jsx'
import HideAndSeek from './HideAndSeek.jsx'

const GAMES = { seek: HideAndSeek, memory: ColorMemory }

// Picks a mini-game and runs it. A finished game reports its score with onGameOver(score, max).
const MiniGames = ({ pet, onGameOver, t }) => {
  const [game, setGame] = useState(null) // 'seek', 'memory' or null for the list
  const [run, setRun] = useState(0) // a new key starts the game from scratch
  const [finished, setFinished] = useState(false)
  const headingRef = useRef(null)

  // The buttons you pressed disappear when a game opens or closes, so the focus moves to the heading
  // and the keyboard carries on from there. Nothing moves on the first render (run is still 0).
  useEffect(() => {
    if (run > 0) headingRef.current.focus()
  }, [game, run])

  let blocked = null
  if (pet.sleeping) blocked = t.games.asleep(pet.name)
  else if (pet.stats.energy < MIN_ENERGY) blocked = t.games.tired(pet.name)

  const start = (key) => {
    setGame(key)
    setRun(run + 1)
    setFinished(false)
  }

  const finish = (score, max) => {
    setFinished(true)
    onGameOver(score, max)
  }

  // A sleeping pet does not play: the game closes when you put it to bed.
  const Game = game && !pet.sleeping ? GAMES[game] : null

  return (
    <section className="vp-card vp-games" aria-labelledby="vp-games-title">
      <h4 id="vp-games-title" ref={headingRef} tabIndex={-1}>
        {t.games.title}
      </h4>
      {Game ? (
        <>
          <Game key={run} pet={pet} onFinish={finish} t={t} />
          <div className="vp-row">
            {finished && (
              <button type="button" className="btn" onClick={() => start(game)} disabled={blocked !== null}>
                {t.games.again}
              </button>
            )}
            <button type="button" className="btn btn--ghost" onClick={() => setGame(null)}>
              {t.games.back}
            </button>
          </div>
          {finished && blocked && <p className="vp-hint">{blocked}</p>}
        </>
      ) : (
        <>
          <p className="vp-muted">{t.games.intro}</p>
          <div className="vp-row">
            {Object.keys(GAMES).map((key) => (
              <button key={key} type="button" className="btn btn--ghost" onClick={() => start(key)} disabled={blocked !== null}>
                {t[key].title}
              </button>
            ))}
          </div>
          {blocked && <p className="vp-hint">{blocked}</p>}
        </>
      )}
    </section>
  )
}

export default MiniGames

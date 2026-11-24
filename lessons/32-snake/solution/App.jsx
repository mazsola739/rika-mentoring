import { useEffect, useMemo, useRef, useState } from 'react'
import AppFrame, { useLesson } from '@shared/ui/AppFrame.jsx'
import { useText } from '@shared/i18n.js'
import { createGame, speedOf, step, tickMs, turn } from './engine.js'
import { LEVELS, levelById } from './levels.js'
import { TEXT } from './text.js'
import useGameLoop from './useGameLoop.js'
import useKeyboard from './useKeyboard.js'
import useSwipe from './useSwipe.js'
import useHighScores from './useHighScores.js'
import Scoreboard from './Scoreboard.jsx'
import GameCanvas from './GameCanvas.jsx'
import GameOverlay from './GameOverlay.jsx'
import DirectionPad from './DirectionPad.jsx'
import LevelPicker from './LevelPicker.jsx'
import HighScores from './HighScores.jsx'
import './app.css'

const KEY_DIRS = {
  arrowup: 'up',
  arrowdown: 'down',
  arrowleft: 'left',
  arrowright: 'right',
  w: 'up',
  s: 'down',
  a: 'left',
  d: 'right',
}

// Canvas colours from the lesson palette: a night-blue board, a snake in the lesson colour, golden food.
const boardColors = (palette) => ({
  board: palette.colors[0], // night
  head: palette.solid,
  tail: palette.colors[1], // peacock green
  food: palette.accent, // gold
  obstacle: palette.colors[5], // magenta
})

const SnakeGame = () => {
  const t = useText(TEXT)
  const { palette } = useLesson()
  const colors = useMemo(() => boardColors(palette), [palette])

  const [levelId, setLevelId] = useState(LEVELS[0].id)
  const [game, setGame] = useState(() => createGame(LEVELS[0].obstacles))
  const [status, setStatus] = useState('ready') // 'ready' | 'running' | 'paused' | 'over'
  const [place, setPlace] = useState(0) // the last game's place on the high score list, 0 = not on it
  const { scores, addScore, clearScores } = useHighScores()
  const stageRef = useRef(null)

  // The newest game, for the loop and the event handlers. A ref changes at once,
  // while the `game` state only changes with the next render.
  const gameRef = useRef(game)
  const updateGame = (next) => {
    gameRef.current = next
    setGame(next) // re-render, so the canvas and the score show the new game
  }

  const tick = () => {
    const next = step(gameRef.current)
    updateGame(next)
    if (next.over) {
      setStatus('over')
      setPlace(addScore(next.score, levelId))
    }
  }
  useGameLoop(tick, tickMs(game), status === 'running')

  const focusBoard = () => stageRef.current?.focus({ preventScroll: true })

  const newGame = (id) => {
    updateGame(createGame(levelById(id).obstacles))
    setPlace(0)
  }

  const start = () => {
    if (status === 'over') newGame(levelId)
    setStatus('running')
    focusBoard()
  }

  const togglePause = () => {
    if (status === 'running') setStatus('paused')
    else start() // ready, paused or over
  }

  // A direction starts or continues the game; after a crash only Start does.
  const steer = (dir) => {
    if (status === 'over') return
    if (status !== 'running') start()
    updateGame(turn(gameRef.current, dir))
  }

  const chooseLevel = (id) => {
    setLevelId(id)
    newGame(id)
    setStatus('ready')
  }

  useKeyboard((e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    const target = e.target instanceof Element ? e.target : null
    if (target?.closest('input, textarea, select')) return
    // While the snake moves, the keys always steer (and do not scroll the page).
    // Otherwise they only count on the board, so the page still scrolls with the arrows.
    if (status !== 'running' && !stageRef.current?.contains(document.activeElement)) return

    const key = e.key?.toLowerCase() // some synthetic events (autofill) have no key
    if (KEY_DIRS[key]) {
      e.preventDefault()
      steer(KEY_DIRS[key])
    } else if ((key === ' ' && !target?.closest('button')) || key === 'p') {
      // Space on a focused button clicks that button instead.
      e.preventDefault()
      togglePause()
    }
  })

  // Leaving the tab pauses the game instead of letting the snake crash unseen.
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) setStatus((s) => (s === 'running' ? 'paused' : s))
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  const swipe = useSwipe(steer)
  const levelName = t.levels[levelId]
  const best = scores[0]?.score ?? 0

  return (
    <div className="sn">
      <p className="sn__intro">{t.intro}</p>

      <div className="sn__layout">
        <div className="sn__play">
          <div className="sn__bar">
            <Scoreboard score={game.score} best={Math.max(best, game.score)} speed={speedOf(game)} />
            <button
              type="button"
              className="btn btn--ghost"
              onClick={togglePause}
              disabled={status === 'ready' || status === 'over'}
            >
              {status === 'paused' ? t.resume : t.pause}
            </button>
          </div>

          <div className="sn-stage" ref={stageRef} tabIndex={0} role="application" aria-label={t.stage}>
            <GameCanvas game={game} colors={colors} label={t.canvas(levelName, game.score)} {...swipe} />
            {status !== 'running' && (
              <GameOverlay status={status} game={game} levelName={levelName} place={place} onPlay={start} />
            )}
          </div>

          <DirectionPad onSteer={steer} />
          <p className="sn__keys">{t.keys}</p>
        </div>

        <div className="sn__side">
          <LevelPicker value={levelId} onChange={chooseLevel} disabled={status === 'running'} />
          <HighScores scores={scores} latest={status === 'over' ? place : 0} onClear={clearScores} />
        </div>
      </div>

      <p className="visually-hidden" aria-live="polite">
        {status === 'over' ? t.announceOver(game.score, place) : status === 'paused' ? t.paused.title : ''}
      </p>
    </div>
  )
}

const App = () => {
  return (
    <AppFrame slug="snake">
      <SnakeGame />
    </AppFrame>
  )
}

export default App

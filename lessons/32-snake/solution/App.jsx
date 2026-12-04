import { useEffect, useRef, useState } from 'react'
import { useText } from '@shared/i18n.js'
import './app.css'
import { CELL, draw } from './draw.js'
import { SIZE, newGame, step, turn } from './game.js'
import { LEVELS, levelOf } from './levels.js'
import { TEXT } from './text.js'
import { useLocalStorage } from './useLocalStorage.js'

const KEYS = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  w: { x: 0, y: -1 },
  s: { x: 0, y: 1 },
  a: { x: -1, y: 0 },
  d: { x: 1, y: 0 },
}

const App = () => {
  const t = useText(TEXT)
  const canvasRef = useRef(null)
  const gameRef = useRef(newGame()) // the game itself: the loop and the keys always see the latest one
  const swipeRef = useRef(null)
  const [status, setStatus] = useState('ready') // ready, playing, paused, over
  const [score, setScore] = useState(0)
  const [best, setBest] = useLocalStorage('snake-best', 0)

  const level = levelOf(score)
  const delay = Math.max(60, 150 - score * 5)

  const redraw = () => {
    const game = gameRef.current
    draw(canvasRef.current.getContext('2d'), game, LEVELS[levelOf(game.score)])
  }

  useEffect(redraw, [status])

  // The game loop: one step every `delay` milliseconds, while playing.
  useEffect(() => {
    if (status !== 'playing') return
    const id = setInterval(() => {
      gameRef.current = step(gameRef.current, LEVELS[levelOf(gameRef.current.score)])
      setScore(gameRef.current.score)
      redraw()
      if (gameRef.current.over) {
        setBest((old) => Math.max(old, gameRef.current.score))
        setStatus('over')
      }
    }, delay)
    return () => clearInterval(id)
  }, [status, delay])

  const start = () => {
    gameRef.current = newGame()
    setScore(0)
    setStatus('playing')
  }
  const togglePause = () => setStatus(status === 'playing' ? 'paused' : 'playing')

  useEffect(() => {
    const onKey = (event) => {
      const dir = KEYS[event.key]
      if (dir) {
        event.preventDefault()
        gameRef.current = turn(gameRef.current, dir)
      }
      if (event.key === ' ' && (status === 'playing' || status === 'paused')) {
        event.preventDefault()
        togglePause()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [status])

  // Swipe: where the finger went down, and where it came up.
  const onPointerDown = (event) => {
    swipeRef.current = { x: event.clientX, y: event.clientY }
  }
  const onPointerUp = (event) => {
    if (!swipeRef.current) return
    const dx = event.clientX - swipeRef.current.x
    const dy = event.clientY - swipeRef.current.y
    swipeRef.current = null
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return
    const dir = Math.abs(dx) > Math.abs(dy) ? { x: Math.sign(dx), y: 0 } : { x: 0, y: Math.sign(dy) }
    gameRef.current = turn(gameRef.current, dir)
  }

  return (
    <main className="snake">
      <h1 className="snake__title">{t.title}</h1>
      <div className="snake__board">
        <div className="snake__stats">
          <span>
            {t.score}: {score}
          </span>
          <span>
            {t.level}: {level + 1}
          </span>
          <span>
            {t.best}: {best}
          </span>
        </div>
        <canvas
          ref={canvasRef}
          className="snake__canvas"
          width={SIZE * CELL}
          height={SIZE * CELL}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
        />
        {status === 'over' && <p className="snake__over">{t.over}</p>}
        <div className="snake__actions">
          {(status === 'ready' || status === 'over') && (
            <button type="button" className="snake__button" onClick={start}>
              {status === 'over' ? t.again : t.start}
            </button>
          )}
          {(status === 'playing' || status === 'paused') && (
            <button type="button" className="snake__button snake__button--ghost" onClick={togglePause}>
              {status === 'paused' ? t.resume : t.pause}
            </button>
          )}
        </div>
        <p className="snake__hint">{t.hint}</p>
      </div>
    </main>
  )
}

export default App

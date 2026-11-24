import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import { TEXT } from './text.js'
import { formatTime } from './formatTime.js'
import { useStoredState } from './useStoredState.js'
import Visualizer from './Visualizer.jsx'

// The player's screen: play state, time, visualizer, the scrolling title and the mode lights.
const Display = ({ player, skin }) => {
  const t = useText(TEXT)
  const { current, currentIndex, playing, time, duration, shuffle, repeat } = player
  const [showRemaining, setShowRemaining] = useState(false)
  const [visMode, setVisMode] = useStoredState('rika:winamp:visualizer', 'bars') // 'bars' | 'wave'

  const shownTime = showRemaining && duration ? `-${formatTime(duration - time)}` : formatTime(time)
  const title = current ? `${currentIndex + 1}. ${current.title}` : t.noTrack
  const state = playing ? 'play' : current && time > 0 ? 'pause' : 'stop'

  return (
    <div className="wa-display">
      <div className="wa-screen wa-lcd">
        <div className="wa-lcd__row">
          <span className={`wa-state is-${state}`} role="img" aria-label={t.state[state]} />
          <button
            type="button"
            className="wa-time"
            onClick={() => setShowRemaining((v) => !v)}
            aria-label={`${showRemaining ? t.remaining : t.elapsed}: ${shownTime}`}
            title={showRemaining ? t.remaining : t.elapsed}
          >
            {shownTime}
          </button>
        </div>
        <Visualizer
          getAnalyser={player.getAnalyser}
          playing={playing}
          mode={visMode === 'wave' ? 'wave' : 'bars'}
          skin={skin}
          label={t.visualizer[visMode === 'wave' ? 'wave' : 'bars']}
          onToggle={() => setVisMode((m) => (m === 'wave' ? 'bars' : 'wave'))}
        />
      </div>

      <div className="wa-info">
        <div className={`wa-screen wa-marquee${playing ? ' is-running' : ''}`} aria-live="polite">
          <span className="visually-hidden">{title}</span>
          <span className="wa-marquee__track" aria-hidden="true">
            <span>{title}</span>
            {playing && <span>{title}</span>}
          </span>
        </div>
        <div className="wa-meta">
          <span className="wa-meta__format">{current?.format ?? '–'}</span>
          {/* The lights only repeat what the Shuffle and Repeat buttons already say (aria-pressed). */}
          <span className={`wa-led${shuffle ? ' is-on' : ''}`} aria-hidden="true">
            SHUF
          </span>
          <span className={`wa-led${repeat !== 'off' ? ' is-on' : ''}`} aria-hidden="true">
            {repeat === 'one' ? 'REP 1' : 'REP'}
          </span>
        </div>
      </div>
    </div>
  )
}

export default Display

import { useText } from '@shared/i18n.js'
import { TEXT } from './text.js'

const ICONS = {
  prev: 'M6 5h2v14H6zM20 5v14L9 12z',
  play: 'M7 5v14l12-7z',
  pause: 'M6 5h4v14H6zM14 5h4v14h-4z',
  stop: 'M6 6h12v12H6z',
  next: 'M16 5h2v14h-2zM4 5v14l11-7z',
}

const TransportButton = ({ icon, label, onClick, keyHint }) => {
  return (
    <button type="button" className="wa-btn wa-transport" onClick={onClick} aria-label={label} title={`${label} (${keyHint})`}>
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
        <path d={ICONS[icon]} fill="currentColor" />
      </svg>
    </button>
  )
}

// A button that is on or off (aria-pressed), with a little light.
const ToggleButton = ({ pressed, onClick, children, title }) => {
  return (
    <button type="button" className="wa-btn wa-toggle" aria-pressed={pressed} onClick={onClick} title={title}>
      <span className="wa-toggle__led" aria-hidden="true" />
      {children}
    </button>
  )
}

const VolumeSlider = ({ volume, onChange }) => {
  const t = useText(TEXT)
  return (
    <label className="wa-volume">
      <span className="visually-hidden">{t.volume}</span>
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
        <path d="M4 9.5v5h3.5L12 18V6L7.5 9.5z" fill="currentColor" />
        <path d="M15.5 9a4 4 0 0 1 0 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <input
        type="range"
        min="0"
        max="1"
        step="0.01"
        value={volume}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-valuetext={`${Math.round(volume * 100)}%`}
        style={{ '--progress': `${volume * 100}%` }}
      />
    </label>
  )
}

// Transport buttons (with the classic Z X C V B keys), shuffle, repeat and volume.
const Controls = ({ player }) => {
  const t = useText(TEXT)
  return (
    <div className="wa-controls">
      <div className="wa-transports">
        <TransportButton icon="prev" label={t.prev} onClick={player.prev} keyHint="Z" />
        <TransportButton icon="play" label={t.play} onClick={player.play} keyHint="X" />
        <TransportButton icon="pause" label={t.pause} onClick={player.pause} keyHint="C" />
        <TransportButton icon="stop" label={t.stop} onClick={player.stop} keyHint="V" />
        <TransportButton icon="next" label={t.next} onClick={player.next} keyHint="B" />
      </div>

      <div className="wa-toggles">
        <ToggleButton pressed={player.shuffle} onClick={player.toggleShuffle}>
          {t.shuffle}
        </ToggleButton>
        <ToggleButton pressed={player.repeat !== 'off'} onClick={player.cycleRepeat} title={t.repeatHint}>
          {t.repeat[player.repeat] ?? t.repeat.off}
        </ToggleButton>
      </div>

      <VolumeSlider volume={player.volume} onChange={player.setVolume} />
    </div>
  )
}

export default Controls

import { useText } from '@shared/i18n.js'
import { TEXT } from './text.js'
import { formatTime } from './formatTime.js'

// A range input from 0 to the track's length. Dragging it sets audio.currentTime;
// while the music plays, timeupdate moves it along. --progress paints the filled part.
const SeekBar = ({ player }) => {
  const t = useText(TEXT)
  const { current, time, duration } = player
  const value = Math.min(time, duration || 0)

  return (
    <input
      type="range"
      className="wa-seek"
      min="0"
      max={duration || 0}
      step="0.1"
      value={value}
      disabled={!current || !duration}
      onChange={(e) => player.seek(Number(e.target.value))}
      aria-label={t.seek}
      aria-valuetext={t.timeOf(formatTime(time), formatTime(duration))}
      style={{ '--progress': `${duration ? (value / duration) * 100 : 0}%` }}
    />
  )
}

export default SeekBar

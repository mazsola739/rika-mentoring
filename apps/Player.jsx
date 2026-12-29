import { useEffect, useState } from 'react'
import { useText } from '@shared/i18n.js'
import { TEXT } from '../text.js'

const LENGTHS = [183, 215, 142, 198] // seconds; there is no sound, only a pretend player
const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

const Player = () => {
  const t = useText(TEXT)
  const [track, setTrack] = useState(0)
  const [time, setTime] = useState(0)
  const [playing, setPlaying] = useState(false)

  // While playing, one second is added every second. The cleanup stops the timer on pause or close.
  useEffect(() => {
    if (!playing) return
    const timer = setInterval(() => setTime((seconds) => seconds + 1), 1000)
    return () => clearInterval(timer)
  }, [playing])

  // At the end of a track, go on to the next one.
  useEffect(() => {
    if (time < LENGTHS[track]) return
    setTrack((track + 1) % LENGTHS.length)
    setTime(0)
  }, [time, track])

  const choose = (i) => {
    setTrack(i)
    setTime(0)
    setPlaying(true)
  }

  return (
    <div className="os__player">
      <div className={`os__bars${playing ? ' os__bars--on' : ''}`} aria-hidden="true">
        {Array.from({ length: 16 }, (_, i) => (
          <span key={i} />
        ))}
      </div>
      <div>
        {t.tracks[track]} · {clock(time)} / {clock(LENGTHS[track])}
      </div>
      <div className="os__track" role="progressbar" aria-valuemin={0} aria-valuemax={LENGTHS[track]} aria-valuenow={time}>
        <div style={{ width: `${(time / LENGTHS[track]) * 100}%` }} />
      </div>
      <div className="os__controls">
        <button type="button" className="os__btn" onClick={() => setPlaying(!playing)}>
          {playing ? t.pause : t.play}
        </button>
      </div>
      <ul className="os__tracks">
        {t.tracks.map((name, i) => (
          <li key={name}>
            <button type="button" aria-current={i === track} onClick={() => choose(i)}>
              {name} ({clock(LENGTHS[i])})
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default Player

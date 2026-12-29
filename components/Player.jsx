import { useEffect, useRef, useState } from 'react'
import { useText } from '@shared/i18n.js'
import { POSTER } from '../clips.js'
import { useLocalStorage } from '../useLocalStorage.js'
import { TEXT } from '../text.js'

const SPEEDS = [0.5, 1, 1.5, 2]
const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`

// One clip with our own controls. The <video> element is the truth: events tell us how it is, state only mirrors it.
function Player({ clip, autoPlay, onEnded }) {
  const t = useText(TEXT)
  const videoRef = useRef(null)
  const boxRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(1)
  const [muted, setMuted] = useState(false)
  const [rate, setRate] = useState(1)
  const [captions, setCaptions] = useState(true)
  const [fullscreen, setFullscreen] = useState(false)
  const [progress, setProgress] = useLocalStorage('video-progress', {})

  const video = () => videoRef.current
  const toggle = () => (video().paused ? video().play() : video().pause())
  const toggleFullscreen = () => (document.fullscreenElement ? document.exitFullscreen() : boxRef.current.requestFullscreen())
  const nudge = (seconds) => (video().currentTime = Math.min(Math.max(video().currentTime + seconds, 0), duration))
  const louder = (step) => (video().volume = Math.min(Math.max(video().volume + step, 0), 1))

  // Resume where the viewer left off (unless the clip was almost finished).
  const onLoadedMetadata = () => {
    setDuration(video().duration)
    const saved = progress[clip.id]
    if (saved && saved < video().duration - 1) video().currentTime = saved
  }

  const onTimeUpdate = () => {
    setTime(video().currentTime)
    setProgress((old) => ({ ...old, [clip.id]: video().currentTime }))
  }

  useEffect(() => {
    const track = video().textTracks[0]
    if (track) track.mode = captions ? 'showing' : 'hidden'
  }, [captions, clip])

  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === boxRef.current)
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  const onKeyDown = (event) => {
    if (event.target !== event.currentTarget) return // only when the player itself has the focus
    const actions = {
      ' ': toggle,
      k: toggle,
      m: () => (video().muted = !video().muted),
      f: toggleFullscreen,
      ArrowLeft: () => nudge(-5),
      ArrowRight: () => nudge(5),
      ArrowUp: () => louder(0.1),
      ArrowDown: () => louder(-0.1),
    }
    const action = actions[event.key.length === 1 ? event.key.toLowerCase() : event.key]
    if (action) {
      event.preventDefault()
      action()
    }
  }

  return (
    <div className="video__player" ref={boxRef} tabIndex={0} onKeyDown={onKeyDown}>
      <video
        ref={videoRef}
        className="video__screen"
        src={clip.src}
        poster={POSTER}
        autoPlay={autoPlay}
        onClick={toggle}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={onEnded}
        onLoadedMetadata={onLoadedMetadata}
        onTimeUpdate={onTimeUpdate}
        onVolumeChange={() => {
          setVolume(video().volume)
          setMuted(video().muted)
        }}
        onRateChange={() => setRate(video().playbackRate)}
      >
        <track kind="subtitles" src={clip.subtitles} srcLang="en" label="English" default />
      </video>

      <div className="video__controls">
        <input
          className="video__seek"
          type="range"
          min="0"
          max={duration}
          step="0.1"
          value={time}
          aria-label={t.seek}
          onChange={(event) => (video().currentTime = Number(event.target.value))}
        />
        <button type="button" className="video__control" onClick={toggle}>
          {playing ? t.pause : t.play}
        </button>
        <span className="video__time">
          {clock(time)} / {clock(duration)}
        </span>
        <button type="button" className="video__control" aria-pressed={muted} onClick={() => (video().muted = !muted)}>
          {muted ? t.unmute : t.mute}
        </button>
        <input
          className="video__volume"
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={muted ? 0 : volume}
          aria-label={t.volume}
          onChange={(event) => {
            video().muted = false
            video().volume = Number(event.target.value)
          }}
        />
        <select className="video__select" value={rate} aria-label={t.speed} onChange={(event) => (video().playbackRate = Number(event.target.value))}>
          {SPEEDS.map((speed) => (
            <option key={speed} value={speed}>
              {speed}×
            </option>
          ))}
        </select>
        <span className="video__spacer" />
        <button type="button" className="video__control" aria-pressed={captions} onClick={() => setCaptions(!captions)}>
          {t.captions}
        </button>
        {document.pictureInPictureEnabled && (
          <button type="button" className="video__control" onClick={() => video().requestPictureInPicture()}>
            {t.pip}
          </button>
        )}
        <button type="button" className="video__control" aria-pressed={fullscreen} onClick={toggleFullscreen}>
          {fullscreen ? t.exitFullscreen : t.fullscreen}
        </button>
      </div>
    </div>
  )
}

export default Player

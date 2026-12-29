import { useEffect, useRef, useState } from 'react'
import { useText } from '@shared/i18n.js'
import './app.css'
import Playlist, { clock } from './components/Playlist.jsx'
import Scope from './components/Scope.jsx'
import { duration, play, position, setVolume, stop } from './engine.js'
import { TEXT } from './text.js'
import { TRACKS } from './tracks.js'
import { useLocalStorage } from './useLocalStorage.js'

const REPEAT = ['off', 'all', 'one']
const SKINS = ['classic', 'sunset', 'ice']

const shuffled = (list, first) => {
  const rest = list.filter((track) => track !== first).sort(() => Math.random() - 0.5)
  return [first, ...rest]
}

const App = () => {
  const t = useText(TEXT)
  const [order, setOrder] = useState(TRACKS) // the playlist in the order it is played
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [volume, setVolumeState] = useState(0.6)
  const [shuffle, setShuffle] = useState(false)
  const [repeat, setRepeat] = useState('off')
  const [skin, setSkin] = useLocalStorage('player-skin', 'classic')
  const track = order[index]

  // Start track number `at` of the list from `from` seconds.
  const start = (at, from = 0) => {
    setIndex(at)
    setSeconds(from)
    setPlaying(true)
    play(order[at], from, () => endRef.current())
  }

  // What happens when a track ends. The timer inside the engine was made earlier, so it calls through a ref: always the latest version.
  const endRef = useRef(null)
  endRef.current = () => {
    if (repeat === 'one') return start(index)
    if (index + 1 < order.length) return start(index + 1)
    if (repeat === 'all') return start(0)
    setPlaying(false)
    setSeconds(0)
    setIndex(0)
  }

  const togglePlay = () => {
    if (playing) {
      setSeconds(stop())
      setPlaying(false)
    } else {
      start(index, seconds)
    }
  }

  const previous = () => (seconds > 3 ? start(index) : start((index + order.length - 1) % order.length))
  const next = () => start((index + 1) % order.length)

  const toggleShuffle = () => {
    setShuffle(!shuffle)
    const newOrder = shuffle ? TRACKS : shuffled(TRACKS, track)
    setOrder(newOrder)
    setIndex(newOrder.indexOf(track))
  }

  const seek = (value) => (playing ? start(index, value) : setSeconds(value))

  // While playing, ask the engine for the position five times a second.
  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => setSeconds(position() ?? 0), 200)
    return () => clearInterval(id)
  }, [playing])

  useEffect(() => {
    setVolume(volume)
  }, [volume])

  useEffect(() => () => stop(), [])

  return (
    <main className="amp-page">
      <h1 className="amp-page__title">{t.title}</h1>
      <section className={`amp amp--${skin}`}>
        <div className="amp__lcd">
          <div className="amp__title">
            {track.title} — {track.artist}
          </div>
          <div className="amp__time" role="timer">
            {clock(seconds)} / {clock(duration(track))}
          </div>
          <Scope playing={playing} />
        </div>
        <div className="amp__row">
          <input className="amp__range" type="range" min="0" max={Math.floor(duration(track))} value={Math.floor(seconds)} onChange={(event) => seek(Number(event.target.value))} aria-label={t.seek} />
        </div>
        <div className="amp__row">
          <button type="button" className="amp__button" onClick={previous} aria-label={t.prev}>
            &lt;&lt;
          </button>
          <button type="button" className="amp__button" onClick={togglePlay} aria-label={playing ? t.pause : t.play}>
            {playing ? '||' : '>'}
          </button>
          <button type="button" className="amp__button" onClick={next} aria-label={t.next}>
            &gt;&gt;
          </button>
          <button type="button" className={shuffle ? 'amp__button is-on' : 'amp__button'} aria-pressed={shuffle} onClick={toggleShuffle}>
            {t.shuffle}
          </button>
          <button type="button" className={repeat === 'off' ? 'amp__button' : 'amp__button is-on'} onClick={() => setRepeat(REPEAT[(REPEAT.indexOf(repeat) + 1) % REPEAT.length])}>
            {t.repeat}: {t.repeatModes[repeat]}
          </button>
        </div>
        <div className="amp__row">
          <span>{t.volume}</span>
          <input className="amp__range" type="range" min="0" max="1" step="0.05" value={volume} onChange={(event) => setVolumeState(Number(event.target.value))} aria-label={t.volume} />
        </div>
        <Playlist tracks={order} currentId={track.id} onPick={(at) => start(at)} />
        <div className="amp__skins">
          <span>{t.skins}:</span>
          {SKINS.map((name) => (
            <button key={name} type="button" className={skin === name ? 'amp__button is-on' : 'amp__button'} aria-pressed={skin === name} onClick={() => setSkin(name)}>
              {t.skinNames[name]}
            </button>
          ))}
        </div>
      </section>
      <p className="amp__note" style={{ margin: 0, fontSize: '0.85rem', color: '#5b6576' }}>
        {t.note}
      </p>
    </main>
  )
}

export default App

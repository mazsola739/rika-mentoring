# What we build

A retro music player in the spirit of the desktop players of the early 2000s: a dark bevelled panel, a little green display with the title and the time, square
buttons, a playlist, a seek bar, a volume slider, shuffle and repeat, and bars that dance to the sound. It has its own look, a **skin**, and you can switch between three. There are no music files: the
tunes are lists of notes, and the browser **plays them itself** with the Web Audio API, so you also learn what a player really does: schedule, stop, seek and measure sound.

:::levels
- A tune list, a display, play, pause, previous and next. | about 2 hours
- A playlist you can click, a seek bar, volume, shuffle and repeat. | about 2.5 hours
- A visualizer that follows the sound, and three swappable skins. | about 1.5 hours
:::

**Helpful to know (recommended, not required):** components, state, `useEffect` with cleanup, `useRef`, the canvas, the basics of Web Audio. Each is explained briefly where it appears.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 36-winamp/start https://github.com/mazsola739/rika-mentoring.git winamp
cd winamp
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `winamp` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows the title "Retro Player". `src/App.css` is ready (class names `amp`, `amp__lcd`, `amp__button`, `amp__list`, …; the three skins are the classes `amp--classic`, `amp--sunset`, `amp--ice`). `src/tracks.js` holds five
tunes, and `src/useLocalStorage.js` is a ready hook that works like `useState`, but also saves the value in the browser.
:::

### A tune is data

Open `src/tracks.js`. A track is an [[object]]: `id`, `title`, `artist`, `bpm` (the tempo), `wave` (the shape of the sound wave: `square`, `sawtooth`, `triangle` or `sine`) and `notes`: a list where each number is a MIDI note (60 is the middle C) and
`null` is a rest. Each entry is an eighth note. The song is a pattern repeated with `loop`, which builds a long list by repeating a short one (`Array.from(...).flat()`). Notes are played by oscillators, so a "file" is only a few hundred numbers.
All names are fictional.

### The sound engine

The engine is a plain JavaScript file with no React in it, kept apart from the interface: React draws the buttons, the engine makes the sound. It keeps one `AudioContext`, one master volume
(a `GainNode`), and what is playing now. The **Web Audio API** works like a studio with cables: an **oscillator** makes a tone, a **gain** is a volume knob, and `connect` plugs them into each other up to the speakers (`destination`). Create `src/engine.js`:

```js file=src/engine.js
// The sound of the player: a tune is a list of notes, played by oscillators on the Web Audio clock.
let context = null
let master = null
let current = null // what is playing now: { oscillators, startedAt, offset, timer }

const setup = () => {
  if (!context) {
    context = new AudioContext()
    master = context.createGain()
    master.connect(context.destination)
  }
  if (context.state === 'suspended') context.resume()
  return context
}

const stepLength = (track) => 30 / track.bpm // an eighth note, in seconds
export const duration = (track) => track.notes.length * stepLength(track)

// Starts a track at `offset` seconds. `onEnd` is called when it has played to the end.
export const play = (track, offset, onEnd) => {
  stop()
  const c = setup()
  const length = stepLength(track)
  const now = c.currentTime
  const oscillators = []
  track.notes.forEach((note, i) => {
    const start = now + i * length - offset
    if (note === null || start < now) return
    const oscillator = c.createOscillator()
    const gain = c.createGain()
    oscillator.type = track.wave
    oscillator.frequency.value = 440 * 2 ** ((note - 69) / 12)
    gain.gain.setValueAtTime(0.22, start)
    gain.gain.exponentialRampToValueAtTime(0.001, start + length * 0.95)
    oscillator.connect(gain).connect(master)
    oscillator.start(start)
    oscillator.stop(start + length)
    oscillators.push(oscillator)
  })
  current = { oscillators, startedAt: now, offset, timer: setTimeout(onEnd, (duration(track) - offset) * 1000) }
}

// Stops the sound and says how many seconds of the track had played.
export const stop = () => {
  if (!current) return 0
  clearTimeout(current.timer)
  current.oscillators.forEach((oscillator) => oscillator.stop())
  const seconds = current.offset + (context.currentTime - current.startedAt)
  current = null
  return seconds
}
```

The whole track is **scheduled at once**: every note gets a start time on the audio clock (`now + i * length - offset`) and the browser plays them exactly on time. `offset` is the second where to start: notes
that would start before it are skipped (`start < now`), so playing from the middle works with the same code. Each note's gain fades from 0.22 to nearly nothing, a plucked sound. `stop` stops all oscillators (an
oscillator that is already stopped cannot restart, so a new `play` creates new ones), cancels the end timer, and returns how far the track got: that is how **pause** will remember its place.

### The first player

In `App`: the list of tracks, the current index, a `playing` flag, and buttons. `play(track, 0, () => setPlaying(false))` starts a track from the beginning, and the engine's `onEnd` flips `playing` back
when the tune is over (`setPlaying` never changes, so it is safe to hand to a timer):

```jsx file=src/App.jsx
import { useEffect, useState } from 'react'
import './App.css'
import { duration, play, stop } from './engine.js'
import { TRACKS } from './tracks.js'

const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`

const App = () => {
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const track = TRACKS[index]

  const start = (at) => {
    setIndex(at)
    setPlaying(true)
    play(TRACKS[at], 0, () => setPlaying(false))
  }

  const togglePlay = () => {
    if (playing) {
      stop()
      setPlaying(false)
    } else {
      start(index)
    }
  }

  // When the player closes, the sound stops.
  useEffect(() => () => stop(), [])

  return (
    <main className="amp-page">
      <h1 className="amp-page__title">Retro Player</h1>
      <section className="amp amp--classic">
        <div className="amp__lcd">
          <div className="amp__title">
            {track.title} — {track.artist}
          </div>
          <div className="amp__time">{clock(duration(track))}</div>
        </div>
        <div className="amp__row">
          <button type="button" className="amp__button" onClick={() => start((index + TRACKS.length - 1) % TRACKS.length)} aria-label="Previous">
            &lt;&lt;
          </button>
          <button type="button" className="amp__button" onClick={togglePlay} aria-label={playing ? 'Pause' : 'Play'}>
            {playing ? '||' : '>'}
          </button>
          <button type="button" className="amp__button" onClick={() => start((index + 1) % TRACKS.length)} aria-label="Next">
            &gt;&gt;
          </button>
        </div>
      </section>
    </main>
  )
}

export default App
```

`(index + 1) % TRACKS.length` goes to the next track and wraps to the first after the last; `(index + TRACKS.length - 1) % TRACKS.length` is the same backwards (adding the length first keeps the number from going negative).
The pause button here still restarts the track from the beginning: the position comes at the next level. `const App = () => { … }` is the component written as an arrow function; `useState` keeps a value React remembers (setting it draws again), and `useEffect` runs code after the component appears, with the returned function as its cleanup.

:::check Check
The display shows "Pixel Sunrise — The Byte Band" and the length. Press ">": a bright, bouncy chiptune plays. "||" stops it. ">>" and "<<" change the track and start it at once. When the tune ends by itself the button goes back
to ">". The beginner level is done: commit it.
:::

:::mistake Common mistake
Calling `new AudioContext()` while the page loads, and then wondering about the silence. Browsers keep a context **suspended** until the user has clicked something; `setup()` makes it on the first `play` (a click) and calls `resume()` if needed.
:::

## Intermediate level {level=2}

### Where are we? The position and the seek bar

The engine knows the position: `offset + (now - startedAt)`. Add the reading function (it gives `null` when nothing plays), and make pause remember the place instead of restarting:

```js file=src/engine.js
export const position = () => (current ? current.offset + (context.currentTime - current.startedAt) : null)
```

In `App`, a `seconds` state holds the place. While playing, an effect asks the engine five times a second (and its cleanup stops the asking). Pause stores what `stop()` returned, and play continues from it:

```jsx file=src/App.jsx
import { duration, play, position, stop } from './engine.js'

// …inside App:
const [seconds, setSeconds] = useState(0)

const start = (at, from = 0) => {
  setIndex(at)
  setSeconds(from)
  setPlaying(true)
  play(TRACKS[at], from, () => setPlaying(false))
}

const togglePlay = () => {
  if (playing) {
    setSeconds(stop())
    setPlaying(false)
  } else {
    start(index, seconds)
  }
}

const seek = (value) => (playing ? start(index, value) : setSeconds(value))

useEffect(() => {
  if (!playing) return
  const id = setInterval(() => setSeconds(position() ?? 0), 200)
  return () => clearInterval(id)
}, [playing])

// …in the JSX, the time and a bar under the display:
<div className="amp__time" role="timer">
  {clock(seconds)} / {clock(duration(track))}
</div>

<div className="amp__row">
  <input className="amp__range" type="range" min="0" max={Math.floor(duration(track))} value={Math.floor(seconds)} onChange={(event) => seek(Number(event.target.value))} aria-label="Seek" />
</div>
```

Seeking while playing means **starting again at a new offset**, which `start(index, value)` does; when paused, only the number changes, and the next play begins there. Pressing "previous" with more than 3 seconds played should restart
the current tune instead, as every player does: `const previous = () => (seconds > 3 ? start(index) : start((index + TRACKS.length - 1) % TRACKS.length))`.

### Volume

A slider from 0 to 1 sets the master gain. The engine remembers it in a variable even before the context exists (the context only starts at the first click), and applies it when it is made:

```js file=src/engine.js
let volume = 0.6

// …in setup, right after master is created:
master.gain.value = volume

export const setVolume = (value) => {
  volume = value
  if (master) master.gain.value = value
}
```

```jsx file=src/App.jsx
import { duration, play, position, setVolume, stop } from './engine.js'

// …in App:
const [volume, setVolumeState] = useState(0.6)

useEffect(() => {
  setVolume(volume)
}, [volume])

// …in the JSX:
<div className="amp__row">
  <span>Volume</span>
  <input className="amp__range" type="range" min="0" max="1" step="0.05" value={volume} onChange={(event) => setVolumeState(Number(event.target.value))} aria-label="Volume" />
</div>
```

### A playlist you can click

The playlist shows every track with its length; the playing one is highlighted, and a click starts a track. It is the same list as `TRACKS` for now. Create `src/components/Playlist.jsx`:

```jsx file=src/components/Playlist.jsx
import { duration } from '../engine.js'

export const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`

const Playlist = ({ tracks, currentId, onPick }) => (
  <ul className="amp__list" aria-label="Playlist">
    {tracks.map((track, index) => (
      <li key={track.id}>
        <button type="button" className={track.id === currentId ? 'amp__track is-current' : 'amp__track'} onClick={() => onPick(index)}>
          <span>
            {index + 1}. {track.title}
          </span>
          <span>{clock(duration(track))}</span>
        </button>
      </li>
    ))}
  </ul>
)

export default Playlist
```

Move the `clock` function out of `App` (it is exported from here now: `import Playlist, { clock } from './components/Playlist.jsx'`) and add `<Playlist tracks={TRACKS} currentId={track.id} onPick={(at) => start(at)} />` under the buttons.

### Shuffle and repeat

A playlist has an **order**: the list that is played, which shuffling changes. So the order becomes state (`useState(TRACKS)`), and everywhere that used `TRACKS` in `App` uses `order`. Shuffling makes a new order with the
current track first; turning it off goes back to `TRACKS`. Repeat cycles through three modes. And now comes the tricky part: **what happens when a tune ends**. The engine's timer was created when the tune started, so
the function it calls remembers the state of **that** moment (the old index, the old repeat mode). The remedy: put the function in a [[ref]] (`useRef`: a box whose `.current` stays the same across draws) that is refreshed on every draw, and let the timer call
through the ref, which always holds the latest version:

```jsx file=src/App.jsx
import { useRef } from 'react'

const REPEAT = ['off', 'all', 'one']

const shuffled = (list, first) => {
  const rest = list.filter((track) => track !== first).sort(() => Math.random() - 0.5)
  return [first, ...rest]
}

// …inside App:
const [order, setOrder] = useState(TRACKS)
const [shuffle, setShuffle] = useState(false)
const [repeat, setRepeat] = useState('off')
const track = order[index]

const start = (at, from = 0) => {
  setIndex(at)
  setSeconds(from)
  setPlaying(true)
  play(order[at], from, () => endRef.current())
}

// What happens when a track ends.
const endRef = useRef(null)
endRef.current = () => {
  if (repeat === 'one') return start(index)
  if (index + 1 < order.length) return start(index + 1)
  if (repeat === 'all') return start(0)
  setPlaying(false)
  setSeconds(0)
  setIndex(0)
}

const toggleShuffle = () => {
  setShuffle(!shuffle)
  const newOrder = shuffle ? TRACKS : shuffled(TRACKS, track)
  setOrder(newOrder)
  setIndex(newOrder.indexOf(track))
}

// …in the JSX, with the other buttons:
<button type="button" className={shuffle ? 'amp__button is-on' : 'amp__button'} aria-pressed={shuffle} onClick={toggleShuffle}>
  Shuffle
</button>
<button type="button" className={repeat === 'off' ? 'amp__button' : 'amp__button is-on'} onClick={() => setRepeat(REPEAT[(REPEAT.indexOf(repeat) + 1) % REPEAT.length])}>
  Repeat: {repeat}
</button>
```

Use `order` for the "previous" and "next" buttons and for the playlist too. `sort(() => Math.random() - 0.5)` is a quick shuffle, good enough for five songs (a real shuffle uses the Fisher-Yates algorithm).

:::check Check
Play, and drag the seek bar: the music jumps to that second. Pause at 0:10, press play: it continues from 0:10. Change the volume while playing: the sound follows. Click the third song in the list: it starts. Switch "Repeat: one" and wait for the end of a short tune: it
starts again by itself. With "Repeat: off" the last song ends and the player stops at the first. "Shuffle" reorders the list with the playing song on top. The intermediate level is done: commit it.
:::

## Advanced level {level=3}

### A visualizer that follows the sound

The Web Audio API can **measure** the sound: an `AnalyserNode` sits between the master gain and the speakers and, when asked, tells how loud each frequency band is. Add it in `setup`, and a function to read it:

```js file=src/engine.js
let analyser = null

// …in setup, instead of master.connect(context.destination):
analyser = context.createAnalyser() // measures the sound, for the visualizer
analyser.fftSize = 64
master.connect(analyser)
analyser.connect(context.destination)

// The loudness of 32 frequency bands, 0 to 255 each.
export const spectrum = () => {
  const data = new Uint8Array(32)
  if (analyser) analyser.getByteFrequencyData(data)
  return data
}
```

`fftSize = 64` gives 32 bands. The analyser passes the sound through unchanged: it only watches. Now a component that draws the bars on a canvas, **once per animation frame** while the music plays. `requestAnimationFrame` asks the browser to call
our function before the next screen refresh (about 60 times a second), and `cancelAnimationFrame` in the cleanup stops it. A `<canvas>` is a rectangle you paint with commands (`fillRect` paints one bar), and a ref gives us the element. Create `src/components/Scope.jsx`:

```jsx file=src/components/Scope.jsx
import { useEffect, useRef } from 'react'
import { spectrum } from '../engine.js'

const Scope = ({ playing }) => {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const color = getComputedStyle(canvas).color // the skin's colour
    let frame
    const draw = () => {
      const bars = playing ? spectrum() : new Uint8Array(32)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.fillStyle = color
      const width = canvas.width / bars.length
      bars.forEach((value, i) => {
        const height = (value / 255) * canvas.height
        ctx.fillRect(i * width + 1, canvas.height - height, width - 2, height)
      })
      if (playing) frame = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(frame)
  }, [playing])

  return <canvas ref={canvasRef} className="amp__scope" width="256" height="40" aria-hidden="true" />
}

export default Scope
```

When `playing` turns false, the effect runs once more, draws a last, empty frame (all bars zero) and does not ask for another. Import it at the top of `App.jsx` (`import Scope from './components/Scope.jsx'`) and put `<Scope playing={playing} />` in the display, under the time.

### Skins

A skin is a set of colours. The CSS defines the colours as **custom properties** on `.amp` (`--body`, `--lcd`, `--glow`, …), and each skin class (`amp--sunset`, `amp--ice`) only replaces their values. Everything that uses `var(--glow)` changes at once. In `App`
the skin is state, saved in the browser, and its name is part of the class:

```jsx file=src/App.jsx
import { useLocalStorage } from './useLocalStorage.js'

const SKINS = ['classic', 'sunset', 'ice']

// …inside App:
const [skin, setSkin] = useLocalStorage('player-skin', 'classic')

// …the section: <section className={`amp amp--${skin}`}>, and under the playlist:
<div className="amp__skins">
  <span>Skin:</span>
  {SKINS.map((name) => (
    <button key={name} type="button" className={skin === name ? 'amp__button is-on' : 'amp__button'} aria-pressed={skin === name} onClick={() => setSkin(name)}>
      {name}
    </button>
  ))}
</div>
```

The exercise already has `src/useLocalStorage.js`. The visualizer reads its colour from the skin once, when the effect runs: add `skin` to its effect dependencies (pass it as a prop) to make
the bars change with the skin at once.

:::check Check
Play a track: the display's bars dance to the sound, and fall to nothing on pause. Click "Sunset": the whole panel turns plum and orange, "Ice" blue and white, and the choice is still there after a refresh. The lesson is done: commit it.
:::

:::try Try it
Make the playlist editable: a button to remove a track and one to move it up. Or make the seek bar show a bit more: draw the elapsed part of the tune in the display's colour. A real Spotify-connected player would add a login with OAuth: that needs an account and a server,
so we leave it out here.
:::

# What we build

A cosy corner to study in: a night-time picture with glowing windows, soft **lofi music**, and a mixer where you add the sound of rain, a
café or a fire, each with its own volume. A focus timer counts your study time, and a to-do list and a few statistics sit in the room too.
The surprise: **there are no sound files**. All the sound is made by the browser itself, with the **Web Audio API**: oscillators make the
notes, noise shaped by filters makes the rain. You also learn to run several things at once and to stop every one of them cleanly.

:::levels
- A night scene drawn in SVG, and lofi music made of chords by the browser. | about 2 hours
- Rain, café and fire sounds with separate volume sliders, and a focus timer. | about 2 hours
- A second theme (a forest), a to-do list in the room, and study statistics. | about 1.5 hours
:::

**Helpful to know (recommended, not required):** components, state, `useEffect` with cleanup, `useRef`, `localStorage`. Each is explained briefly where it appears. Have your speakers or headphones on, quietly.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 33-lofi-room/start https://github.com/mazsola739/rika-mentoring.git lofi-room
cd lofi-room
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `lofi-room` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows the title "Lofi Study Room". `src/App.css` is ready (class names `room`, `room__scene`, `room__slider`, `room__clock`, …), with
the twinkling of the stars already in it. `src/useLocalStorage.js` is there for later.
:::

### The picture: a night city in SVG

The background is an inline [[SVG]] drawn from data: a list of stars and a list of buildings, and each building gets rows and columns of
windows, a few of them dark. Nothing is random, so the picture is the same on every draw. Create `src/components/Scene.jsx`:

```jsx file=src/components/Scene.jsx
const STARS = [[30, 24], [70, 50], [110, 18], [150, 40], [190, 14], [230, 52], [270, 22], [310, 44], [350, 16], [380, 56], [50, 80], [330, 84]]

const BUILDINGS = [
  { x: 0, w: 60, h: 90 },
  { x: 60, w: 44, h: 130 },
  { x: 104, w: 70, h: 100 },
  { x: 174, w: 50, h: 150 },
  { x: 224, w: 66, h: 110 },
  { x: 290, w: 48, h: 140 },
  { x: 338, w: 62, h: 95 },
]

const Stars = () =>
  STARS.map(([x, y], i) => <circle key={i} className="room__star" cx={x} cy={y} r={i % 3 === 0 ? 1.8 : 1.2} fill="#fff" />)

const City = () => (
  <>
    <defs>
      <linearGradient id="sky-city" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#070b1a" />
        <stop offset="1" stopColor="#3b2a7a" />
      </linearGradient>
    </defs>
    <rect width="400" height="220" fill="url(#sky-city)" />
    <Stars />
    <circle cx="320" cy="44" r="18" fill="#fff4d6" />
    <circle cx="328" cy="40" r="16" fill="#1d1745" />
    {BUILDINGS.map((b) => (
      <g key={b.x}>
        <rect x={b.x} y={220 - b.h} width={b.w} height={b.h} fill="#0d1230" />
        <g className="room__window-light" fill="#feb800">
          {Array.from({ length: Math.floor(b.w / 14) }, (_, column) =>
            Array.from({ length: Math.floor(b.h / 20) }, (_, row) =>
              (b.x + column * 7 + row * 13) % 3 === 0 ? null : <rect key={`${column}-${row}`} x={b.x + 7 + column * 14} y={220 - b.h + 8 + row * 20} width="7" height="10" />,
            ),
          )}
        </g>
      </g>
    ))}
  </>
)

// The picture behind everything. The windows glow brighter while the music plays.
const Scene = ({ playing }) => (
  <svg className={playing ? 'room__scene is-playing' : 'room__scene'} viewBox="0 0 400 220" role="img" aria-hidden="true">
    <City />
  </svg>
)

export default Scene
```

A component can return a **list** of elements (`Stars` returns the array of circles `map` makes), and `<>…</>` is a fragment: a wrapper
that adds nothing to the page. The moon is a light circle with a slightly shifted dark circle on top of it, which leaves a crescent. A window is lit when the
number `(b.x + column * 7 + row * 13) % 3` is not 0: a made-up formula that looks random but is always the same for the same window. `aria-hidden="true"` hides
a purely decorative picture from screen readers. `const Stars = () => …` is a component written as an arrow function, and `({ playing })` picks out a [[prop]], a value the parent passes in.

### Sound from nothing: the Web Audio API

The Web Audio API works like a **studio with cables**. You make little machines (nodes): an **oscillator** produces a tone at a frequency, a **gain** is a volume knob, a
**filter** shapes the sound, and `destination` is the speakers. You plug them into each other with `connect`. Create `src/audio/engine.js`, starting with the
context and the notes:

```js file=src/audio/engine.js
// All the sound of the room is made here, with the Web Audio API: no sound files.
let context = null

// One AudioContext for the whole page. Browsers only let it start after a click, so it is made on first use.
export const audio = () => {
  context ??= new AudioContext()
  if (context.state === 'suspended') context.resume()
  return context
}

const freq = (midi) => 440 * 2 ** ((midi - 69) / 12) // MIDI note number → frequency in Hz

// A single soft note: it fades in, then out.
const tone = (c, out, midi, start, length, peak, type) => {
  const oscillator = c.createOscillator()
  const gain = c.createGain()
  oscillator.type = type
  oscillator.frequency.value = freq(midi)
  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(peak, start + length * 0.15) // fade in
  gain.gain.linearRampToValueAtTime(0, start + length) // and out
  oscillator.connect(gain).connect(out)
  oscillator.start(start)
  oscillator.stop(start + length)
}
```

`??=` means "if it is still empty, fill it". The context is made on the first use because browsers do not allow sound before the user does
something on the page (a click): the music button will be that click. `freq` is the formula of music: note number 69 is the A at 440 Hz, and each
semitone up multiplies the frequency by the 12th root of 2. The notes are scheduled on the **audio clock** (`c.currentTime`, in seconds), which is far more precise than a JavaScript timer.
`connect` returns the node it connected to, so connections chain: oscillator → gain → out.

### Lofi music: chords and a soft melody

Lofi is slow chords, mellow ("warm") and a little random. We loop four jazzy chords (written as MIDI note numbers), one every 4 seconds, and on top of each some random notes of
a pentatonic scale, which sound good with any chord. A **low-pass filter** cuts the high, sharp part of the sound: that is what makes it "lofi". Add to `engine.js`:

```js file=src/audio/engine.js
const CHORDS = [
  [57, 60, 64, 67], // A minor 7
  [53, 57, 60, 64], // F major 7
  [48, 52, 55, 59], // C major 7
  [55, 59, 62, 66], // G 6
]
const MELODY = [69, 72, 74, 76, 79] // a pentatonic scale

let music = null

export const startMusic = () => {
  if (music) return
  const c = audio()
  const master = c.createGain()
  master.gain.setValueAtTime(0, c.currentTime)
  master.gain.linearRampToValueAtTime(0.5, c.currentTime + 1.5) // fade the whole music in
  const warm = c.createBiquadFilter()
  warm.type = 'lowpass'
  warm.frequency.value = 900
  warm.connect(master).connect(c.destination)

  let bar = 0
  const playBar = () => {
    const now = c.currentTime
    CHORDS[bar % CHORDS.length].forEach((midi) => tone(c, warm, midi, now, 4, 0.14, 'triangle'))
    ;[1, 2.5].forEach((delay) => {
      if (Math.random() < 0.6) tone(c, warm, MELODY[Math.floor(Math.random() * MELODY.length)], now + delay, 1.4, 0.1, 'sine')
    })
    bar += 1
  }
  playBar()
  music = { master, timer: setInterval(playBar, 4000) }
}

export const stopMusic = () => {
  if (!music) return
  const c = audio()
  clearInterval(music.timer)
  music.master.gain.cancelScheduledValues(c.currentTime)
  music.master.gain.setValueAtTime(music.master.gain.value, c.currentTime)
  music.master.gain.linearRampToValueAtTime(0, c.currentTime + 0.8)
  music = null
}
```

The `music` variable holds what is running, so a second click on "play" does nothing, and `stopMusic` knows what to stop: the timer that schedules the next
bar, and the volume, which fades out over 0.8 seconds (a sudden cut would click). The notes that are already scheduled finish on their own, quietly.
The `bar % CHORDS.length` makes the four chords repeat forever.

### The music button

In `App`, a button starts and stops the music, and the picture knows whether it plays. When the page closes (the effect's cleanup), the music must stop, so a click-started
sound can never outlive its page:

```jsx file=src/App.jsx
import { useEffect, useState } from 'react'
import './App.css'
import { startMusic, stopMusic } from './audio/engine.js'
import Scene from './components/Scene.jsx'

const App = () => {
  const [playing, setPlaying] = useState(false)

  // When the room closes, the music stops.
  useEffect(() => () => stopMusic(), [])

  const toggleMusic = () => {
    if (playing) stopMusic()
    else startMusic()
    setPlaying(!playing)
  }

  return (
    <main className="room">
      <h1 className="room__title">Lofi Study Room</h1>
      <Scene playing={playing} />
      <div className="room__row">
        <button type="button" className="room__button" onClick={toggleMusic} aria-pressed={playing}>
          {playing ? 'Music off' : 'Music on'}
        </button>
      </div>
    </main>
  )
}

export default App
```

`useEffect(() => () => stopMusic(), [])` looks odd, but reads simply: the effect itself does nothing, and **returns** the cleanup function, which runs when the
component goes away. (`useState` keeps a value between draws, here `playing`, and setting it draws again; `useEffect` runs code after the component appears.)

:::check Check
A night city with lit windows and twinkling stars. Click "Music on": slow, soft chords appear, with now and then a gentle note on top, and the windows glow brighter.
"Music off" fades it out. (If nothing is heard, check the volume of your computer and the browser tab: a muted tab shows a speaker icon.) The beginner level is done: commit it.
:::

:::mistake Common mistake
Making the `AudioContext` when the page loads. The browser keeps it **suspended** until the user clicks, so the sound seems broken. Make it (or call `resume()`)
inside a click handler.
:::

## Intermediate level {level=2}

### Noise: rain, café and fire

Many natural sounds are **noise**, a random signal, shaped by filters. White noise (all frequencies equally loud) through a high-pass filter is rain; a
deep, soft "brown" noise through a band-pass filter is the murmur of voices in a café; brown noise through a low-pass filter plus little random pops is a fire. Add to `engine.js`:

```js file=src/audio/engine.js
// Two seconds of noise that repeats seamlessly. "brown" noise is softer and deeper than "white".
const noiseSource = (c, kind) => {
  const buffer = c.createBuffer(1, c.sampleRate * 2, c.sampleRate)
  const data = buffer.getChannelData(0)
  let last = 0
  for (let i = 0; i < data.length; i++) {
    const white = Math.random() * 2 - 1
    last = (last + 0.02 * white) / 1.02
    data[i] = kind === 'brown' ? last * 3.5 : white
  }
  const source = c.createBufferSource()
  source.buffer = buffer
  source.loop = true
  source.start()
  return source
}

const filter = (c, type, frequency, q = 1) => {
  const node = c.createBiquadFilter()
  node.type = type
  node.frequency.value = frequency
  node.Q.value = q
  return node
}
```

A **buffer** is a short recording held in memory. We fill it with random numbers (`Math.random() * 2 - 1` is a number from -1 to 1, the range of a sound wave), and the
source plays it in a `loop`. For brown noise each sample leans on the one before it (`last`), which makes the sound smoother and deeper. Now one **builder** per sound:
each plugs its sound into `out` and **returns a function that stops it**:

```js file=src/audio/engine.js
const BUILDERS = {
  rain: (c, out) => {
    const source = noiseSource(c, 'white')
    source.connect(filter(c, 'highpass', 900)).connect(filter(c, 'lowpass', 7000)).connect(out)
    return () => source.stop()
  },
  cafe: (c, out) => {
    const source = noiseSource(c, 'brown')
    const murmur = c.createGain()
    const wave = c.createOscillator() // a slow wave makes the murmur swell and fade, like voices
    const depth = c.createGain()
    wave.frequency.value = 0.23
    depth.gain.value = 0.35
    murmur.gain.value = 0.65
    wave.connect(depth).connect(murmur.gain)
    wave.start()
    source.connect(filter(c, 'bandpass', 650, 0.7)).connect(murmur).connect(out)
    return () => {
      source.stop()
      wave.stop()
    }
  },
  fire: (c, out) => {
    const source = noiseSource(c, 'brown')
    source.connect(filter(c, 'lowpass', 450)).connect(out)
    const crackle = setInterval(() => {
      const pop = c.createBufferSource()
      const buffer = c.createBuffer(1, 800, c.sampleRate)
      buffer.getChannelData(0).forEach((_, i, data) => (data[i] = (Math.random() * 2 - 1) * (1 - i / data.length)))
      pop.buffer = buffer
      const gain = c.createGain()
      gain.gain.value = Math.random() * 0.5
      pop.connect(filter(c, 'highpass', 1800)).connect(gain).connect(out)
      pop.start()
    }, 180)
    return () => {
      source.stop()
      clearInterval(crackle)
    }
  },
}
```

The café builder has a trick worth seeing: a slow oscillator (0.23 times a second) is connected **to a parameter** (`murmur.gain`), not to the speakers. It makes the
volume swell and fade, so the murmur breathes. The fire's pops are tiny buffers (800 samples, a fraction of a second) that start loud and fade to nothing, sent through a high-pass filter,
one every 180 milliseconds, at a random volume.

### One volume per sound

`setAmbient(name, volume)` is the one function the interface needs: volume from 0 to 1. At 0 the sound is stopped and forgotten; above 0 it is started if it is not yet playing,
and its gain is set. `setTargetAtTime` glides to the new volume, so dragging a slider never clicks:

```js file=src/audio/engine.js
const running = {}

export const setAmbient = (name, volume) => {
  const c = audio()
  let sound = running[name]
  if (volume === 0) {
    if (!sound) return
    delete running[name]
    sound.gain.gain.setTargetAtTime(0, c.currentTime, 0.1)
    setTimeout(sound.stop, 600)
    return
  }
  if (!sound) {
    const gain = c.createGain()
    gain.gain.value = 0
    gain.connect(c.destination)
    sound = running[name] = { gain, stop: BUILDERS[name](c, gain) }
  }
  sound.gain.gain.setTargetAtTime(volume * 0.6, c.currentTime, 0.1)
}

export const stopAllAmbient = () => Object.keys(running).forEach((name) => setAmbient(name, 0))
```

The sounds live in a plain object (`running`) outside React, as the music did: they are **machines**, not something React draws. The stop is delayed by 600 ms so that the fade-out
can be heard before the source is cut. The mixer is a small component: three sliders from one list. Create `src/components/Mixer.jsx`:

```jsx file=src/components/Mixer.jsx
const SOUNDS = { rain: 'Rain', cafe: 'Café', fire: 'Fire' }

const Mixer = ({ volumes, onChange }) => (
  <section className="room__card room__mixer">
    <h2 className="room__heading">Sound mixer</h2>
    {Object.keys(SOUNDS).map((name) => (
      <label key={name} className="room__slider">
        <span>{SOUNDS[name]}</span>
        <input type="range" min="0" max="100" value={volumes[name]} onChange={(event) => onChange(name, Number(event.target.value))} />
        <span>{volumes[name]}</span>
      </label>
    ))}
  </section>
)

export default Mixer
```

In `App`, the volumes are state (the sliders need to show them), and each change also tells the engine; the cleanup stops all the sounds:

```jsx file=src/App.jsx
// …this replaces the old engine import:
import { setAmbient, startMusic, stopAllAmbient, stopMusic } from './audio/engine.js'
import Mixer from './components/Mixer.jsx'

// …inside App:
const [volumes, setVolumes] = useState({ rain: 0, cafe: 0, fire: 0 })

useEffect(
  () => () => {
    stopMusic()
    stopAllAmbient()
  },
  [],
)

const changeVolume = (name, value) => {
  setVolumes({ ...volumes, [name]: value })
  setAmbient(name, value / 100)
}

// …in the JSX, under the buttons:
<Mixer volumes={volumes} onChange={changeVolume} />
```

Replace the old `useEffect(() => () => stopMusic(), [])` with the new one above.

:::check Check
Drag "Rain" up: a soft shower, getting louder with the slider. Add "Fire": low crackling on top. "Café" gives a murmur that breathes. Each slider has its own volume,
and they play together with the music. Drag one back to 0: it fades and stops (open the browser's performance or the CPU, if you wish: a stopped sound costs nothing).
:::

### A focus timer

Studying in blocks of 25 minutes is a famous technique. The timer counts down, and when it ends a little chime plays. A timer that adds 1 to a counter every second drifts
(browsers slow timers in background tabs), so we **store the end time** and compute what is left from the real clock on each tick. Add the chime to `engine.js` (it reuses `tone`):

```js file=src/audio/engine.js
export const chime = () => {
  const c = audio()
  const now = c.currentTime
  ;[76, 83].forEach((midi, i) => tone(c, c.destination, midi, now + i * 0.35, 1.6, 0.2, 'sine'))
}
```

Create `src/components/FocusTimer.jsx`:

```jsx file=src/components/FocusTimer.jsx
import { useEffect, useState } from 'react'

const clock = (seconds) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`

const FocusTimer = ({ onDone }) => {
  const [minutes, setMinutes] = useState(25)
  const [left, setLeft] = useState(25 * 60)
  const [endsAt, setEndsAt] = useState(null) // null: not running

  useEffect(() => {
    if (endsAt === null) return
    const id = setInterval(() => {
      const seconds = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000))
      setLeft(seconds)
      if (seconds === 0) {
        setEndsAt(null)
        onDone(minutes)
      }
    }, 250)
    return () => clearInterval(id)
  }, [endsAt])

  const chooseMinutes = (value) => {
    setMinutes(value)
    setLeft(value * 60)
  }
  const reset = () => {
    setEndsAt(null)
    setLeft(minutes * 60)
  }

  return (
    <section className="room__card room__timer">
      <h2 className="room__heading">Focus timer</h2>
      <div className="room__clock" role="timer">
        {clock(left)}
      </div>
      <div className="room__row">
        <label>
          Minutes{' '}
          <input className="room__input" style={{ width: 70 }} type="number" min="1" max="90" value={minutes} disabled={endsAt !== null} onChange={(event) => chooseMinutes(Math.max(1, Number(event.target.value)))} />
        </label>
        {endsAt === null ? (
          <button type="button" className="room__button" onClick={() => setEndsAt(Date.now() + left * 1000)}>
            Start
          </button>
        ) : (
          <button type="button" className="room__button" onClick={() => setEndsAt(null)}>
            Pause
          </button>
        )}
        <button type="button" className="room__button room__button--ghost" onClick={reset}>
          Reset
        </button>
      </div>
    </section>
  )
}

export default FocusTimer
```

`endsAt` is the whole state of "running": `null` means stopped, a time means running until then. The effect starts a check four times a second **only while running**; pausing sets `endsAt` back
to `null`, and the cleanup stops the check. Pause keeps `left`, and "Start" again computes a new end time from it. In `App`:

```jsx file=src/App.jsx
// …this replaces the engine import:
import { chime, setAmbient, startMusic, stopAllAmbient, stopMusic } from './audio/engine.js'
import FocusTimer from './components/FocusTimer.jsx'

// …in the JSX, below the mixer:
<FocusTimer onDone={() => chime()} />
```

:::check Check
Set the minutes to 1 and press "Start": the clock counts down in seconds, "Pause" stops it, "Start" continues from the same second. At 00:00 a two-note chime plays. Change the tab for a while and
come back: the time is still right. The intermediate level is done: commit it.
:::

## Advanced level {level=3}

### A second theme: a forest

A room should have a mood to choose. A second picture, a forest at dusk, goes into `Scene.jsx` next to `City`, and `Scene` gets a `theme` prop:

```jsx file=src/components/Scene.jsx
const TREES = [20, 52, 96, 140, 178, 226, 262, 300, 346, 380]

const Forest = () => (
  <>
    <defs>
      <linearGradient id="sky-forest" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#083f58" />
        <stop offset="1" stopColor="#017b6b" />
      </linearGradient>
    </defs>
    <rect width="400" height="220" fill="url(#sky-forest)" />
    <Stars />
    <circle cx="80" cy="50" r="20" fill="#fff4d6" />
    <path d="M0 170 Q100 120 200 160 T400 150 V220 H0 Z" fill="#06404a" />
    <path d="M0 190 Q120 150 240 185 T400 175 V220 H0 Z" fill="#042a33" />
    {TREES.map((x, i) => (
      <path key={x} d={`M${x} ${200 - (i % 3) * 8} l-16 40 h32 z M${x} ${176 - (i % 3) * 8} l-12 32 h24 z`} fill="#031d24" />
    ))}
    <g className="room__window-light" fill="#feb800">
      {[[60, 150], [130, 168], [210, 140], [290, 160], [350, 145]].map(([x, y]) => (
        <circle key={x} className="room__star" cx={x} cy={y} r="2.4" />
      ))}
    </g>
  </>
)

// …and Scene chooses:
const Scene = ({ theme, playing }) => (
  <svg className={playing ? 'room__scene is-playing' : 'room__scene'} viewBox="0 0 400 220" role="img" aria-hidden="true">
    {theme === 'forest' ? <Forest /> : <City />}
  </svg>
)
```

The pieces are the same (sky, moon, shapes, the glowing group), only the data differs. Each tree is two triangles drawn with a path (`l` draws relative lines, `z` closes it); the fireflies
reuse the twinkling class. `useLocalStorage`, ready in `src/useLocalStorage.js`, works like `useState`, but also keeps the value in the browser. The choice is a saved setting, so the room is as you left it:

```jsx file=src/App.jsx
import { useLocalStorage } from './useLocalStorage.js'

// …inside App:
const [theme, setTheme] = useLocalStorage('room-theme', 'city')

// …in the JSX: <Scene theme={theme} playing={playing} />, and next to the music button:
{['city', 'forest'].map((name) => (
  <button key={name} type="button" className={theme === name ? 'room__choice is-active' : 'room__choice'} aria-pressed={theme === name} onClick={() => setTheme(name)}>
    {name === 'city' ? 'Night city' : 'Forest'}
  </button>
))}
```

### A to-do list in the room

A small to-do list, as one component with its own saved tasks: the tasks are an [[array]], and every change builds a new array instead of editing the old one. Create `src/components/Todos.jsx`:

```jsx file=src/components/Todos.jsx
import { useState } from 'react'
import { useLocalStorage } from '../useLocalStorage.js'

const Todos = () => {
  const [tasks, setTasks] = useLocalStorage('room-tasks', [])
  const [text, setText] = useState('')

  const add = (event) => {
    event.preventDefault()
    if (text.trim() === '') return
    setTasks([...tasks, { id: crypto.randomUUID(), text: text.trim(), done: false }])
    setText('')
  }

  return (
    <section className="room__card">
      <h2 className="room__heading">What are you studying today?</h2>
      <form className="room__form" onSubmit={add}>
        <input className="room__input" value={text} onChange={(event) => setText(event.target.value)} placeholder="New task" aria-label="New task" />
        <button type="submit" className="room__button">
          Add
        </button>
      </form>
      <ul className="room__list">
        {tasks.map((task) => (
          <li key={task.id} className="room__item">
            <input type="checkbox" className="room__check" checked={task.done} onChange={() => setTasks(tasks.map((item) => (item.id === task.id ? { ...item, done: !item.done } : item)))} />
            <span className={task.done ? 'room__text room__done' : 'room__text'}>{task.text}</span>
            <button type="button" className="room__icon" aria-label={`Delete: ${task.text}`} onClick={() => setTasks(tasks.filter((item) => item.id !== task.id))}>
              ×
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default Todos
```

In `App`, import it (`import Todos from './components/Todos.jsx'`) and put `<Todos />` below the timer. Adding, ticking (with `map`) and deleting (with `filter`) all fit in one short file.

### Study statistics

Every finished focus block is a **session**: a date and the minutes. They are saved, and a small component shows the last 7 days as bars, with today's and the total minutes. In `App`:

```jsx file=src/App.jsx
import Stats from './components/Stats.jsx'

// …in App:
const [sessions, setSessions] = useLocalStorage('room-sessions', [])

const focusDone = (minutes) => {
  chime()
  setSessions([...sessions, { date: new Date().toLocaleDateString('sv-SE'), minutes }])
}

// …in the JSX: <FocusTimer onDone={focusDone} /> and <Stats sessions={sessions} />
```

Create `src/components/Stats.jsx`:

```jsx file=src/components/Stats.jsx
const Stats = ({ sessions }) => {
  const day = (offset) => {
    const date = new Date()
    date.setDate(date.getDate() - offset)
    return date.toLocaleDateString('sv-SE')
  }
  const minutesOn = (date) => sessions.filter((session) => session.date === date).reduce((sum, session) => sum + session.minutes, 0)
  const days = Array.from({ length: 7 }, (_, i) => day(6 - i)).map((date) => ({ date, minutes: minutesOn(date) }))
  const most = Math.max(30, ...days.map((item) => item.minutes))

  return (
    <section className="room__card">
      <h2 className="room__heading">Study statistics</h2>
      <div className="room__stats" aria-hidden="true">
        {days.map((item) => (
          <div key={item.date} className="room__stat-bar" title={`${item.date}: ${item.minutes}`} style={{ height: `${(item.minutes / most) * 100}%` }} />
        ))}
      </div>
      <p className="room__hint">
        Today: {minutesOn(day(0))} min · Total: {sessions.reduce((sum, session) => sum + session.minutes, 0)} min
      </p>
    </section>
  )
}

export default Stats
```

The bars are plain `div`s with a height in percent: no chart library needed for something this simple. `Math.max(30, …)` keeps the bars from filling the whole box after one short session.
`...days.map(…)` spreads the list into separate arguments of `Math.max`.

:::check Check
Set the timer to 1 minute and let it finish: the chime plays and a bar appears for today, with "Today: 1 min". Switch to "Forest": a green dusk with glowing fireflies; refresh and it stays.
Add a few tasks and tick one. The lesson is done: commit it.
:::

:::try Try it
Add a vinyl-crackle sound in the mixer: very quiet short pops through a high-pass filter, like the fire but rarer. Or make the music slower or faster with a slider: the interval `4000` and the note length
are the two numbers to connect to it.
:::

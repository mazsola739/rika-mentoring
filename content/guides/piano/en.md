# What we build

A piano that you can play, with the mouse and with your computer keyboard. There is no sound file in it: every note is made
**live, in the browser**, by the Web Audio API, a built-in toolbox of tone generators. That makes this lesson about three
things: building an interface from an **array** (a piano is thirteen keys, you will not write thirteen buttons by hand), reacting to
the **keyboard** (events outside of any button), and making **sound**.

:::levels
- A row of piano keys that play a note when you click them. | about 1.5 hours
- Play with the computer keyboard, choose the octave and the type of sound. | about 2 hours
- Record what you play and play it back. | about 1.5 hours
:::

**Helpful to know (recommended, not required):** components, props, state and `useEffect`. Each is explained where it first appears. You need a speaker or headphones.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 17-piano/start https://github.com/mazsola739/rika-mentoring.git piano
cd piano
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `piano` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows the title "Musical Instrument". `src/App.css` is ready (classes `piano`, `piano__keys`, `piano__key`, …).
`src/notes.js` holds the thirteen notes of one octave: the name, the frequency in hertz (how fast the sound wave vibrates: a higher number is a
higher note), whether it is a black key, and the computer key that plays it.
:::

### Keys from an array

A piano is data: a list of notes. The interface follows from it with `map`. White keys sit side by side; each black key sits **on
top of the border** between two white ones. So we go through the list, make a slot for every white note, and put the black note that
follows it into the same slot (CSS places it over the edge). First the key itself, `src/components/Key.jsx`:

```jsx file=src/components/Key.jsx
function Key({ note, down, onPress, onRelease }) {
  const color = note.black ? 'piano__key--black' : 'piano__key--white'
  return (
    <button
      type="button"
      className={`piano__key ${color}${down ? ' is-down' : ''}`}
      aria-label={note.name}
      aria-pressed={down}
      onPointerDown={() => onPress(note)}
      onPointerUp={() => onRelease(note)}
      onPointerLeave={() => down && onRelease(note)}
    >
      {note.key.toUpperCase()}
    </button>
  )
}

export default Key
```

We use pointer events instead of `onClick` because a piano must sound at the **moment of pressing**, not after the mouse button comes
up (and pointer events work for touch screens too). `note`, `down`, `onPress` and `onRelease` are [[props]]: inputs that `App` gives the component. `onPointerLeave` lets go of the key when you slide away while holding. The
label shows the computer key that plays the note (used from the intermediate level on). Now `App`:

```jsx file=src/App.jsx mark=1-3,5,8-9,16-30
import { useState } from 'react'
import './App.css'
import Key from './components/Key.jsx'
import { NOTES } from './notes.js'

function App() {
  const [down, setDown] = useState([]) // keys held down, by their computer key

  const press = (note) => setDown((old) => (old.includes(note.key) ? old : [...old, note.key]))
  const release = (note) => setDown((old) => old.filter((id) => id !== note.key))

  return (
    <main className="piano">
      <h1 className="piano__title">Musical Instrument</h1>

      <div className="piano__keys" role="group" aria-label="Piano">
        {NOTES.map((note, i) =>
          note.black ? null : (
            <div key={note.key} className="piano__slot">
              <Key note={note} down={down.includes(note.key)} onPress={press} onRelease={release} />
              {NOTES[i + 1]?.black && (
                <Key note={NOTES[i + 1]} down={down.includes(NOTES[i + 1].key)} onPress={press} onRelease={release} />
              )}
            </div>
          ),
        )}
      </div>
    </main>
  )
}

export default App
```

`down` is a list of the keys that are held down right now, kept in [[state]] (`useState`: a value the component remembers; changing it draws the screen again). The `key` on each slot is a unique value by which React tells list items apart. `NOTES[i + 1]?.black` asks about the **next** note, and the `?.` makes it
safe at the end of the list, where there is no next one.

:::check Check
Thirteen keys appear: eight white and five black ones sitting on the borders. Press and hold one: it turns green while you
hold it. No sound yet.
:::

### Making a sound

The **Web Audio API** is a set of building blocks that you connect like a synthesizer: an **oscillator** makes a tone of a
frequency, a **gain** node sets the volume, and the **destination** is your speaker. We connect them in a chain. Create
`src/sound.js`:

```jsx file=src/sound.js mark=1,4-5,7-10,12-15,17-19
let context // created at the first sound: browsers only allow sound after a click or a key press

// Plays one note: an oscillator (a tone generator) with a short fade-in and a slow fade-out.
export function playNote(freq, type = 'sine') {
  context ??= new AudioContext()
  if (context.state === 'suspended') context.resume()

  const oscillator = context.createOscillator()
  const gain = context.createGain()
  oscillator.type = type
  oscillator.frequency.value = freq

  const now = context.currentTime
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(0.4, now + 0.02) // quick attack
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2) // slow release

  oscillator.connect(gain).connect(context.destination)
  oscillator.start(now)
  oscillator.stop(now + 1.2)
}
```

The volume goes from almost nothing up to 0.4 in 0.02 seconds and fades out over about a second: without that **envelope** the tone would
start and stop with an ugly click, and a real instrument never sounds like a switch. `exponentialRamp…` cannot reach exactly 0, so we
use 0.0001. `context ??= new AudioContext()` creates the context only the first time (`??=` assigns when the left side is empty).
Browsers refuse sound until the user has done something on the page; a key press is one, so creating it here is safe. Every note makes
its own small oscillator, which is thrown away after it stops: that is how the API is meant to be used. Call it from `press`:

```jsx file=src/App.jsx mark=1,3-5
import { playNote } from './sound.js'

// …inside App, press becomes:
const press = (note) => {
  playNote(note.freq)
  setDown((old) => (old.includes(note.key) ? old : [...old, note.key]))
}
```

:::check Check
Click the keys: a clear tone for each, rising from left to right. Two quick clicks overlap nicely. Commit the beginner level.
:::

:::mistake Common mistake
Creating `new AudioContext()` at the top of the file, before any click. The browser starts it "suspended" and stays silent, with
only a console warning. Create it (or `resume()` it) inside a handler of a user action.
:::

## Intermediate level {level=2}

### The computer keyboard

A real player uses ten fingers, and the keys of the keyboard are laid out to match: the home row (`A S D F G H J K`) for the
white keys and the row above for the black ones. We listen to `keydown` and `keyup` on the whole window, in an effect ([[useEffect]]: code React runs after drawing) that adds the
listeners and, in its cleanup (the function the effect returns), removes them:

```jsx file=src/App.jsx
// …inside App, after release:
useEffect(() => {
  const noteFor = (event) => NOTES.find((note) => note.key === event.key.toLowerCase())
  const onDown = (event) => {
    const note = noteFor(event)
    const typing = ['SELECT', 'INPUT'].includes(event.target.tagName) // a select also uses letters
    if (note && !typing && !event.repeat && !event.ctrlKey && !event.metaKey) press(note)
  }
  const onUp = (event) => {
    const note = noteFor(event)
    if (note) release(note)
  }
  window.addEventListener('keydown', onDown)
  window.addEventListener('keyup', onUp)
  return () => {
    window.removeEventListener('keydown', onDown)
    window.removeEventListener('keyup', onUp)
  }
}, [])
```

Holding a key makes the keyboard send `keydown` over and over; `event.repeat` is true for those repeats, and we ignore them so a held key
sounds once. We also ignore ++Ctrl++ and ++Cmd++ combinations, so ++Ctrl++ + ++R++ (reload) does not play a note. While a dropdown has the focus, letters belong to it (the typing line).
(Add `useEffect` to the `react` import.)

:::check Check
Press ++A++, ++S++, ++D++ on the keyboard: the notes sound and the keys light up while held; ++W++ and ++E++ play the black ones. Hold ++A++:
one note, not a machine gun. Press three keys together: a chord.
:::

### Octaves and instruments

Another octave is the same note at **double** the frequency (one octave up) or half (down). So from the base octave 4,
`freq * 2 ** (octave - 4)` gives any octave: 3 is half, 5 is double. The instrument is just the **shape of the wave** the oscillator
makes: `sine` is soft, `triangle` is like a flute, `square` like an old game, `sawtooth` buzzes like strings. The `type` we already pass to
`playNote`. Two selects, and `press` reads them:

```jsx file=src/App.jsx mark=1-2,4-8,10-13,16-27
const OCTAVES = [3, 4, 5]
const INSTRUMENTS = ['sine', 'triangle', 'square', 'sawtooth']

// …inside App:
const [octave, setOctave] = useState(4)
const [instrument, setInstrument] = useState('sine')

const press = (note) => {
  playNote(note.freq * 2 ** (octave - 4), instrument)
  setDown((old) => (old.includes(note.key) ? old : [...old, note.key]))
}

// …the keyboard effect now starts again when they change: }, [octave, instrument])

// …in the JSX, above the keys:
<div className="piano__bar">
  <label className="piano__field">
    Octave
    <select className="piano__input" value={octave} onChange={(event) => setOctave(Number(event.target.value))}>
      {OCTAVES.map((value) => (
        <option key={value} value={value}>{value}</option>
      ))}
    </select>
  </label>
  <label className="piano__field">
    Sound
    <select className="piano__input" value={instrument} onChange={(event) => setInstrument(event.target.value)}>
      {INSTRUMENTS.map((name) => (
        <option key={name} value={name}>{name}</option>
      ))}
    </select>
  </label>
</div>
```

The dependency list matters: the effect's listeners remember the `press` of the draw they were made in, so when the octave changes,
the effect must be created again, or the keyboard would keep playing the old octave.

:::check Check
Octave 3 sounds lower, 5 higher, in both mouse and keyboard play (after using a dropdown, click an empty part of the page so that the letters belong to the piano again). Changing the sound makes the same note softer or harsher. Commit the intermediate level.
:::

## Advanced level {level=3}

### Record and play back

The recorder remembers **what** was played and **when**: a list of `{ freq, type, at }`, where `at` is the milliseconds since the recording
started. The list is not shown while recording, so it lives in a ref (`useRef`: a box whose `.current` survives between draws, and changing it does not redraw); the state only
says whether we are recording, so the buttons can change. `id` is the key, to light it up in playback:

```jsx file=src/App.jsx
import { useEffect, useRef, useState } from 'react'

// …inside App:
const [mode, setMode] = useState('idle') // idle, recording
const [recorded, setRecorded] = useState([])
const recording = useRef({ start: 0, notes: [] })

// …press: play, and when recording also write down
const press = (note) => {
  const freq = note.freq * 2 ** (octave - 4)
  playNote(freq, instrument)
  setDown((old) => (old.includes(note.key) ? old : [...old, note.key]))
  if (mode === 'recording') recording.current.notes.push({ id: note.key, freq, type: instrument, at: Date.now() - recording.current.start })
}

const startRecording = () => {
  recording.current = { start: Date.now(), notes: [] }
  setMode('recording')
}
const stopRecording = () => {
  setRecorded(recording.current.notes)
  setMode('idle')
}
```

(The keyboard effect now also lists `mode` among its dependencies, for the same reason as the octave.) Playing back means asking the
browser to do something **later**: for each note, `setTimeout(play, at)`. We note down all the timer numbers in a ref, so that a new
playback, or leaving the page, can cancel the old ones with `clearTimeout`:

```jsx file=src/App.jsx mark=1,3-12,13
const timers = useRef([])

const playBack = () => {
  timers.current.forEach(clearTimeout)
  timers.current = recorded.flatMap((item) => [
    setTimeout(() => {
      playNote(item.freq, item.type)
      setDown((old) => [...old, item.id])
    }, item.at),
    setTimeout(() => setDown((old) => old.filter((id) => id !== item.id)), item.at + 200),
  ])
}
useEffect(() => () => timers.current.forEach(clearTimeout), [])
```

The last line is an effect that does nothing at the start and, in its cleanup, cancels every timer when the component goes away. Each note has two
timers: one to play it and light the key, one 200 ms later to switch the light off. `flatMap` makes one flat list of timer
numbers out of the pairs. The buttons, in the bar:

```jsx file=src/App.jsx
{mode === 'recording' ? (
  <button type="button" className="piano__button" onClick={stopRecording}>Stop</button>
) : (
  <button type="button" className="piano__button piano__button--ghost" onClick={startRecording}>Record</button>
)}
<button type="button" className="piano__button piano__button--ghost" disabled={recorded.length === 0 || mode === 'recording'} onClick={playBack}>
  Play back
</button>
{mode === 'recording' && <span className="piano__recording">Recording…</span>}
```

:::check Check
Press "Record", play a short tune, press "Stop", then "Play back": the same notes come out with the same rhythm, and the keys light
up. Changing the instrument before playback does not change the recording. "Play back" is disabled until something is recorded.
:::

:::try Try it
Save the recording in `localStorage` (`localStorage.setItem` with `JSON.stringify`, read back with `JSON.parse`) so that it stays after a refresh. Or add a "learn" mode: a short melody as a
list of key names, the next key highlighted, and a correct press moves to the following one. The Web Audio API can do much more
synthesis too: try `createBiquadFilter()` between the oscillator and the gain for a warmer sound, and for a MIDI keyboard look up
`navigator.requestMIDIAccess()` (Chrome and Edge).
:::

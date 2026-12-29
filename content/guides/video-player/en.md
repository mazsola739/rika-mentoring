# What we build

A video player with **your own controls**: a play button, a seek bar, volume, speed, fullscreen, keyboard shortcuts, subtitles and a
playlist. The browser already has a video player (the `controls` attribute), so why build one? Because it is the best way to learn two
things: how to **talk to an element of the page directly** (the `<video>` has methods like `play()` that you cannot describe in
JSX, you have to call them), and how to keep your screen **in step with something that lives outside React**, the video, which has its
own clock and its own state.

The three clips are drawn by a program (`public/clips/*.mp4`), so nothing is copyrighted, and the subtitles are small `.vtt` text
files.

:::levels
- A video with our own play / pause button. | about 1.5 hours
- Time and a seek bar, volume and mute, playback speed, fullscreen, and keyboard shortcuts. | about 2.5 hours
- A playlist, subtitles, resuming where you left off, and picture-in-picture. | about 2 hours
:::

**Helpful to know (recommended, not required):** components, props, state, `useRef` and `useEffect`. Each is explained where it first appears.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 18-video-player/start https://github.com/mazsola739/rika-mentoring.git video-player
cd video-player
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `video-player` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows the title "Video Player". `src/App.css` is ready (classes `video`, `video__screen`, `video__controls`, …).
`src/clips.js` lists three clips; the files themselves are in `public/clips/` (a `public` folder is served as it is, from the root of the
site, so `/clips/aurora.mp4` is their address), and `public/poster.svg` is the picture shown before the video starts. `src/useLocalStorage.js` is a ready hook that keeps a value in the browser (used at the advanced level).
:::

### The video element

`<video>` is an element like `<img>`: it has a `src`, and a `poster` (the picture shown until it starts). Without the `controls`
attribute it shows no buttons at all, only the picture: the buttons will be ours. `clip` is a [[prop|props]]: an input the component gets from `App`. Create `src/components/Player.jsx`:

```jsx file=src/components/Player.jsx
import { POSTER } from '../clips.js'

function Player({ clip }) {
  return (
    <div className="video__player">
      <video className="video__screen" src={clip.src} poster={POSTER} />
    </div>
  )
}

export default Player
```

And in `src/App.jsx`:

```jsx file=src/App.jsx mark=2-3,8
import './App.css'
import Player from './components/Player.jsx'
import { CLIPS } from './clips.js'

function App() {
  return (
    <main className="video">
      <h1 className="video__title">Video Player</h1>
      <Player clip={CLIPS[0]} />
    </main>
  )
}

export default App
```

:::check Check
A dark box with the poster appears: a round play sign on a green gradient. Clicking does nothing: there is nothing to click yet.
:::

### Our own play button

The video can play, but you cannot say "play" in JSX: it is an **action**, `video.play()`. For that we need the real element, and
`useRef` gives it: put `ref={videoRef}` on the element, and React fills `videoRef.current` with it (a ref is a box that stays between draws; changing it does not redraw). Then the button calls
`videoRef.current.play()`.

Should we keep a `playing` [[state]] (`useState`: a value the component remembers; changing it draws the screen again), to show "Play" or "Pause" on the button? Yes, but be careful who is the boss. The video is: it can
also stop by itself at the end, or when something else pauses it. If our state were the boss, they could disagree. So the video
**tells** us, with events (`onPlay`, `onPause`), and the state only mirrors what it said:

```jsx file=src/components/Player.jsx
import { useRef, useState } from 'react'
import { POSTER } from '../clips.js'

function Player({ clip }) {
  const videoRef = useRef(null)
  const [playing, setPlaying] = useState(false)

  const toggle = () => (videoRef.current.paused ? videoRef.current.play() : videoRef.current.pause())

  return (
    <div className="video__player">
      <video
        ref={videoRef}
        className="video__screen"
        src={clip.src}
        poster={POSTER}
        onClick={toggle}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <div className="video__controls">
        <button type="button" className="video__control" onClick={toggle}>
          {playing ? 'Pause' : 'Play'}
        </button>
      </div>
    </div>
  )
}

export default Player
```

`paused` is a property of the video element: true when it is not playing. One `toggle` serves both the button and a click on the
picture itself, as in the big players.

:::check Check
"Play" starts the clip with sound, and the button now says "Pause"; clicking the picture also toggles. At the end of the clip (6
seconds) the button goes back to "Play" **on its own**, because the video said `pause`: that is the gain of letting the video be the
boss. Commit the beginner level.
:::

:::mistake Common mistake
Writing `onClick={() => { video.play(); setPlaying(true) }}`: it sets the state without knowing whether the video really started (the
browser may refuse, or the file may still be loading). Let the event say what happened.
:::

## Intermediate level {level=2}

### Time and a seek bar

The video reports its position with `onTimeUpdate` (about four times a second), and its length once it knows it, with
`onLoadedMetadata`. A range input shows the position, and when the user drags it, we set `currentTime`: a property that, unlike
`paused`, you can **write** to jump to another moment.

```jsx file=src/components/Player.jsx
const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`

// …inside Player:
const [time, setTime] = useState(0)
const [duration, setDuration] = useState(0)

// …on the <video>:
onLoadedMetadata={() => setDuration(videoRef.current.duration)}
onTimeUpdate={() => setTime(videoRef.current.currentTime)}

// …in the controls, before the button:
<input
  className="video__seek"
  type="range"
  min="0"
  max={duration}
  step="0.1"
  value={time}
  aria-label="Seek"
  onChange={(event) => (videoRef.current.currentTime = Number(event.target.value))}
/>

// …after the button:
<span className="video__time">
  {clock(time)} / {clock(duration)}
</span>
```

`clock` turns seconds into `0:04`: whole minutes, then the remaining seconds with a leading zero (`padStart(2, '0')`).

:::check Check
While playing, the bar moves and the time counts. Drag the bar: the video jumps there, also while paused (you see the new frame).
:::

### Volume, mute and speed

The same pattern three more times: write the property of the video on a user action, and read the **events** to update the screen.
`volume` goes from 0 to 1, `muted` is a boolean, `playbackRate` is the speed. One `onVolumeChange` event covers both volume and mute.

```jsx file=src/components/Player.jsx
const SPEEDS = [0.5, 1, 1.5, 2]

// …state:
const [volume, setVolume] = useState(1)
const [muted, setMuted] = useState(false)
const [rate, setRate] = useState(1)

// …on the <video>:
onVolumeChange={() => { setVolume(videoRef.current.volume); setMuted(videoRef.current.muted) }}
onRateChange={() => setRate(videoRef.current.playbackRate)}

// …in the controls:
<button type="button" className="video__control" aria-pressed={muted} onClick={() => (videoRef.current.muted = !muted)}>
  {muted ? 'Unmute' : 'Mute'}
</button>
<input
  className="video__volume"
  type="range"
  min="0"
  max="1"
  step="0.05"
  value={muted ? 0 : volume}
  aria-label="Volume"
  onChange={(event) => {
    videoRef.current.muted = false
    videoRef.current.volume = Number(event.target.value)
  }}
/>
<select className="video__select" value={rate} aria-label="Speed" onChange={(event) => (videoRef.current.playbackRate = Number(event.target.value))}>
  {SPEEDS.map((speed) => (
    <option key={speed} value={speed}>{speed}×</option>
  ))}
</select>
```

Moving the volume slider also un-mutes: that is what people expect. `aria-pressed` tells a screen reader that the button is a switch that is
currently on or off.

:::check Check
The volume slider changes the loudness, "Mute" silences the video and moves the slider to zero, "Unmute" brings it back. At 2× the
clip runs twice as fast (and the pitch rises).
:::

### Fullscreen

We make the whole player fullscreen (not just the video), so that our controls stay visible. The browser's call is
`element.requestFullscreen()`, and `document.exitFullscreen()` leaves. The user can also leave with ++Esc++, which we do not see as a click, so
the state follows the document's `fullscreenchange` event, in an effect ([[useEffect]]: code React runs after drawing) that adds the listener and returns a cleanup function that removes it:

```jsx file=src/components/Player.jsx
const boxRef = useRef(null)
const [fullscreen, setFullscreen] = useState(false)

const toggleFullscreen = () => (document.fullscreenElement ? document.exitFullscreen() : boxRef.current.requestFullscreen())

useEffect(() => {
  const onChange = () => setFullscreen(document.fullscreenElement === boxRef.current)
  document.addEventListener('fullscreenchange', onChange)
  return () => document.removeEventListener('fullscreenchange', onChange)
}, [])

// …the outer div gets ref={boxRef}, and in the controls:
<button type="button" className="video__control" aria-pressed={fullscreen} onClick={toggleFullscreen}>
  {fullscreen ? 'Exit' : 'Fullscreen'}
</button>
```

(Add `useEffect` to the `react` import.)

:::check Check
"Fullscreen" fills the screen with the player and its controls; ++Esc++ leaves, and the button goes back to "Fullscreen".
:::

### Keyboard shortcuts

Video players have a shared language: Space plays, arrow keys seek, M mutes, F is fullscreen. We handle keys on the player's box,
and make the box focusable with `tabIndex={0}` (a click on the picture focuses it, too). The check
`event.target !== event.currentTarget` makes shortcuts work only when the **box itself** has the focus: when a button or slider has it,
Space and the arrows already do their own thing, and we would do it twice. A small object maps keys to actions:

```jsx file=src/components/Player.jsx
const nudge = (seconds) => (videoRef.current.currentTime = Math.min(Math.max(videoRef.current.currentTime + seconds, 0), duration))
const louder = (step) => (videoRef.current.volume = Math.min(Math.max(videoRef.current.volume + step, 0), 1))

// …
const onKeyDown = (event) => {
  if (event.target !== event.currentTarget) return // only when the player itself has the focus
  const actions = {
    ' ': toggle,
    k: toggle,
    m: () => (videoRef.current.muted = !videoRef.current.muted),
    f: toggleFullscreen,
    ArrowLeft: () => nudge(-5),
    ArrowRight: () => nudge(5),
    ArrowUp: () => louder(0.1),
    ArrowDown: () => louder(-0.1),
  }
  const action = actions[event.key.length === 1 ? event.key.toLowerCase() : event.key]
  if (action) {
    event.preventDefault() // no page scroll on Space and the arrows
    action()
  }
}

// …the outer div: <div className="video__player" ref={boxRef} tabIndex={0} onKeyDown={onKeyDown}>
```

`Math.min(Math.max(x, 0), limit)` keeps a number between 0 and a limit ("clamping"). Looking an action up in an object by the
key's name replaces a long chain of `if`s.

:::check Check
Click the picture (it starts and the box gets a green outline), then: Space pauses, ← and → jump 5 seconds, ↑ and ↓ change the
volume, M mutes, F goes fullscreen. Tab to the volume slider and press ←: it moves the slider, not the video. Commit.
:::

## Advanced level {level=3}

### A playlist

Three clips, a list to choose from, and the next one starts when one ends. The current clip is state in `App`; the player gets
`key={clip.id}`: a different `key` makes React treat it as a **new** player, so everything inside it (time, speed, ...) starts fresh for the
new clip, with no code to reset anything. `onEnded` is a prop that the player calls, so the player does not need to know about lists.

```jsx file=src/App.jsx
import { useState } from 'react'

// …inside App:
const [index, setIndex] = useState(0)
const [autoPlay, setAutoPlay] = useState(false) // the first clip waits for a click; the next ones start by themselves

const choose = (next) => {
  setIndex(next)
  setAutoPlay(true)
}

// …in the JSX:
<Player key={CLIPS[index].id} clip={CLIPS[index]} autoPlay={autoPlay} onEnded={() => index < CLIPS.length - 1 && choose(index + 1)} />

<ul className="video__list">
  {CLIPS.map((clip, i) => (
    <li key={clip.id}>
      <button type="button" className="video__item" aria-current={i === index} onClick={() => choose(i)}>
        {clip.title}
      </button>
    </li>
  ))}
</ul>
```

In `Player`, accept the props, `function Player({ clip, autoPlay, onEnded })`, and pass them to the video: `autoPlay={autoPlay}` and
`onEnded={onEnded}`. `aria-current` marks the current item for screen readers; the CSS also uses it for the look.

:::check Check
Click "Sunset": it starts at once. Let "Aurora" end: "Sunset" begins by itself, and after the last one it stops.
:::

### Subtitles

Subtitles are a **track** inside the video: `<track kind="subtitles" src="…vtt" srclang="en" label="English" default />`. The
`.vtt` file is plain text: a cue is a time range and a line (open `public/clips/aurora.vtt` and read it). The browser draws them; our job is
a button to switch them on and off, through the video's `textTracks`, and an effect that applies the state:

```jsx file=src/components/Player.jsx
const [captions, setCaptions] = useState(true)

useEffect(() => {
  const track = videoRef.current.textTracks[0]
  if (track) track.mode = captions ? 'showing' : 'hidden'
}, [captions, clip])

// …inside the <video> element:
<track kind="subtitles" src={clip.subtitles} srcLang="en" label="English" default />

// …in the controls:
<button type="button" className="video__control" aria-pressed={captions} onClick={() => setCaptions(!captions)}>
  Captions
</button>
```

:::check Check
Play a clip: a line at the bottom changes every two seconds. "Captions" hides and shows them.
:::

### Resume, and picture-in-picture

If the viewer leaves in the middle and comes back, the clip should continue from there. We save the position of each clip by its `id`
in `localStorage`, from `onTimeUpdate`, and use it once the clip is ready (`onLoadedMetadata`), unless it was almost finished:

```jsx file=src/components/Player.jsx
const [progress, setProgress] = useLocalStorage('video-progress', {})

// …the two handlers on the <video> become:
const onLoadedMetadata = () => {
  setDuration(videoRef.current.duration)
  const saved = progress[clip.id]
  if (saved && saved < videoRef.current.duration - 1) videoRef.current.currentTime = saved
}
const onTimeUpdate = () => {
  setTime(videoRef.current.currentTime)
  setProgress((old) => ({ ...old, [clip.id]: videoRef.current.currentTime }))
}

// …and on the <video>, in place of the two earlier arrow functions:
onLoadedMetadata={onLoadedMetadata}
onTimeUpdate={onTimeUpdate}
```

(Import `useLocalStorage` from `../useLocalStorage.js`: it works like `useState`, but also saves the value in the browser under the given name.) The last feature: **picture-in-picture**, a small floating window that stays on top of other
windows. One browser method, `requestPictureInPicture()`, and a button that exists only where the browser supports it:

```jsx file=src/components/Player.jsx
{document.pictureInPictureEnabled && (
  <button type="button" className="video__control" onClick={() => videoRef.current.requestPictureInPicture()}>
    Picture in picture
  </button>
)}
```

:::check Check
Watch half of "Ocean", refresh the page and click "Ocean" in the list again: it continues near where you left. A clip that ended starts from
the beginning. Where picture-in-picture is supported, the button pops the video out into a small window.
:::

:::try Try it
Add number keys: 1 to 9 jump to 10% to 90% of the clip, like the big players do (one more entry in the `actions` object, with
`videoRef.current.duration`). Or add a "Loop" button that sets the video's `loop` property, or a row of thumbnails for the playlist
that uses the poster. A line under the player that lists the shortcuts helps new visitors.
:::

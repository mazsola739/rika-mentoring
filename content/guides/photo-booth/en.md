# What we build

A photo booth that runs in the page. It shows you in a mirror, you pick a filter, press a button, and after a big 3-2-1 countdown the booth takes **four pictures** with a white flash. You get them as a photo strip, a film strip or a 2x2 polaroid, play them as a tiny flipbook, download the result and keep your favorites in a gallery. If your computer has no camera (or you say no), a moving test picture takes its place and everything still works. Nothing leaves your computer: the pictures are drawn and kept in the browser.

:::levels
- Ask for the camera, show it on a canvas, take one photo. | about 2 hours
- Pixel filters, a countdown, four shots, a photo strip and a download. | about 2.5 hours
- Frames, a flipbook preview and a gallery that remembers. | about 1.5 hours
:::

**Helpful to know (recommended, not required):** state, `useEffect` with cleanup, `useRef`, the canvas, `async` and `await`. Each is explained briefly where it appears.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 39-photo-booth/start https://github.com/mazsola739/rika-mentoring.git photo-booth
cd photo-booth
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `photo-booth` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows the title "Photo Booth". `src/App.css` is ready (class names `booth`, `booth__stage`, `booth__canvas`, `booth__chip`, …). `src/pattern.js` holds `drawPattern`, the test picture for computers without a camera: a function that draws moving color bands and a bouncing ball on a canvas.
:::

### Asking for the camera

A page cannot just use your camera: the browser asks for permission first, and the page learns the answer **later**, so it is an `async` function. The call is `navigator.mediaDevices.getUserMedia({ video: true })`. It gives back a **stream**, the live pictures, which you feed into a `<video>` element. The video element does not even have to be on the page: we only use it as a source for the canvas. Put all this in a **hook**, a function whose name starts with `use` and may use React’s `useState` (a value React remembers; setting it draws again) and `useEffect` (code that runs after the component appears), `src/useCamera.js`:

```js file=src/useCamera.js
import { useEffect, useState } from 'react'

// Asks the browser for the webcam. status: 'loading' | 'live' | 'pattern' (no camera: the page draws a test picture instead).
export const useCamera = () => {
  const [camera, setCamera] = useState({ status: 'loading', video: null })

  useEffect(() => {
    let cancelled = false
    let stream = null

    const start = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error('No camera API')
        stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 }, audio: false })
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop())
          return
        }
        // A <video> element that is never put on the page: only the canvas shows it.
        const video = document.createElement('video')
        video.srcObject = stream
        video.muted = true
        video.playsInline = true
        await video.play()
        if (!cancelled) setCamera({ status: 'live', video })
      } catch {
        if (!cancelled) setCamera({ status: 'pattern', video: null })
      }
    }
    start()

    // Let go of the camera when the page closes, so the little camera light goes off.
    return () => {
      cancelled = true
      stream?.getTracks().forEach((track) => track.stop())
    }
  }, [])

  return camera
}
```

Read it slowly, there are three things to learn. **One:** `await getUserMedia(...)` waits for the person's answer; if they say no, or there is no camera, it throws, and the `catch` switches to the test picture (`status: 'pattern'`). The hook never leaves the page without a picture. **Two:** the first check, `navigator.mediaDevices?.getUserMedia`, is missing on a page that is not served securely (the camera works only on `localhost` or `https`). **Three:** the `cancelled` flag and the cleanup. The permission can arrive after the page was already closed, and in development React runs effects twice, so the effect must clean up after itself: stop every track of the stream, which turns the camera light off.

### A canvas as the screen

Why a canvas and not just a `<video>`? Because the picture we **photograph** must be exactly the picture we **show**, with the mirror and (soon) the filter in it. A canvas is the one place where both are true. The component draws a new frame on every animation frame: `requestAnimationFrame` asks the browser to call our function before the next screen refresh, and calling it again each time makes a loop. Create `src/components/Stage.jsx`:

```jsx file=src/components/Stage.jsx
import { useEffect } from 'react'
import { drawPattern } from '../pattern.js'

export const WIDTH = 480
export const HEIGHT = 360

// The picture you see (and the picture that gets photographed): a canvas redrawn on every animation frame.
const Stage = ({ canvasRef, video }) => {
  useEffect(() => {
    const ctx = canvasRef.current.getContext('2d', { willReadFrequently: true })
    let frame
    const draw = (time) => {
      ctx.save()
      ctx.translate(WIDTH, 0)
      ctx.scale(-1, 1) // mirror it, like a mirror
      if (video) ctx.drawImage(video, 0, 0, WIDTH, HEIGHT)
      else drawPattern(ctx, WIDTH, HEIGHT, time)
      ctx.restore()
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [canvasRef, video])

  return (
    <div className="booth__stage">
      <canvas ref={canvasRef} className="booth__canvas" width={WIDTH} height={HEIGHT} />
    </div>
  )
}

export default Stage
```

`ctx.drawImage(video, …)` copies the current picture of the video onto the canvas, and `drawPattern` draws the test picture. The two lines `translate(WIDTH, 0)` and `scale(-1, 1)` flip the canvas left to right before drawing, so your movements look like in a mirror. `save()` and `restore()` put the flip away again, so it does not pile up from frame to frame. The `canvasRef` comes from outside: `App` needs the canvas too, to take the photo. It is a ref (`useRef`), a box whose `.current` holds the canvas element. `const Stage = ({ canvasRef, video }) => …` is a component written as an arrow function, taking its [[props]] from the parent.

### The first photo

`App` asks for the camera, holds the ref and the photo, and takes the picture: `canvas.toDataURL()` turns the current canvas into a long text, a **data URL**, that an `<img>` can show directly:

```jsx file=src/App.jsx
import { useRef, useState } from 'react'
import './App.css'
import Stage from './components/Stage.jsx'
import { useCamera } from './useCamera.js'

const App = () => {
  const camera = useCamera()
  const canvasRef = useRef(null)
  const [photo, setPhoto] = useState('')

  return (
    <main className="booth">
      <h1 className="booth__title">Photo Booth</h1>
      <p className="booth__meta">
        {camera.status === 'loading' && 'Starting the camera…'}
        {camera.status === 'live' && 'Live picture from your webcam. The picture never leaves this page.'}
        {camera.status === 'pattern' && 'No camera is available, so you see a test picture. Everything else works the same.'}
      </p>
      <Stage canvasRef={canvasRef} video={camera.video} />
      <div className="booth__row">
        <button type="button" className="booth__button" disabled={camera.status === 'loading'} onClick={() => setPhoto(canvasRef.current.toDataURL('image/png'))}>
          Take photo
        </button>
      </div>
      {photo && <img className="booth__result" src={photo} alt="Your photo" />}
    </main>
  )
}

export default App
```

:::check Check
The browser asks for the camera. Allow it: you see yourself in the mirror. "Take photo" puts the frozen picture below. Reload and choose "block": the colorful test picture plays, and the photo button works just the same. The beginner level is done: commit.
:::

:::mistake Common mistake
Drawing the `<video>` element itself and trying to take the photo from it. A video cannot be turned into a picture directly, but a canvas can. That is why everything goes through `drawImage` first. And do not forget to stop the camera tracks: a page that never lets go keeps the camera light on, even after you leave it.
:::

## Intermediate level {level=2}

### Filters: changing pixels

A canvas holds its picture as numbers: four per pixel (red, green, blue, alpha, each 0 to 255). `getImageData` gives you all of them in one long list, you change the list, and `putImageData` writes it back. Each filter is a tiny function that changes **one pixel**; `src/filters.js`:

```js file=src/filters.js
// Each filter changes one pixel: `d` is the list of numbers [r, g, b, a, r, g, b, a, …] and `i` the start of the pixel.
const PIXEL = {
  none: null,
  mono: (d, i) => {
    const gray = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]
    d[i] = d[i + 1] = d[i + 2] = gray
  },
  sepia: (d, i) => {
    const [r, g, b] = [d[i], d[i + 1], d[i + 2]]
    d[i] = 0.393 * r + 0.769 * g + 0.189 * b
    d[i + 1] = 0.349 * r + 0.686 * g + 0.168 * b
    d[i + 2] = 0.272 * r + 0.534 * g + 0.131 * b
  },
  invert: (d, i) => {
    d[i] = 255 - d[i]
    d[i + 1] = 255 - d[i + 1]
    d[i + 2] = 255 - d[i + 2]
  },
  pop: (d, i) => {
    // More contrast: push every color away from the middle gray.
    for (let c = 0; c < 3; c++) d[i + c] = (d[i + c] - 128) * 1.5 + 128
  },
  dusk: (d, i) => {
    d[i] *= 1.15
    d[i + 1] *= 0.85
    d[i + 2] *= 1.25
  },
}

export const FILTERS = Object.keys(PIXEL)

export const applyFilter = (ctx, width, height, name) => {
  const change = PIXEL[name]
  if (!change) return
  const image = ctx.getImageData(0, 0, width, height)
  for (let i = 0; i < image.data.length; i += 4) change(image.data, i)
  ctx.putImageData(image, 0, 0)
}
```

The numbers in `mono` are how much the eye sees of each color (green most). `sepia` mixes the three colors into warm brown tones. The list is a `Uint8ClampedArray`: values above 255 or below 0 are cut off by themselves, so `pop` and `dusk` need no checks. In a real game or editor this loop would be a GPU job; for 480x360 pixels it is fast enough every frame. `willReadFrequently: true`, which we already pass to `getContext`, tells the browser to keep this canvas where reading it back is cheap.

Wire it in. `Stage` takes a `filter` prop, applies it after drawing (the `applyFilter` line), and `filter` joins the dependency list:

```jsx file=src/components/Stage.jsx
import { useEffect } from 'react'
import { applyFilter } from '../filters.js'
import { drawPattern } from '../pattern.js'

export const WIDTH = 480
export const HEIGHT = 360

// The picture you see (and the picture that gets photographed): a canvas redrawn on every animation frame.
const Stage = ({ canvasRef, video, filter }) => {
  useEffect(() => {
    const ctx = canvasRef.current.getContext('2d', { willReadFrequently: true })
    let frame
    const draw = (time) => {
      ctx.save()
      ctx.translate(WIDTH, 0)
      ctx.scale(-1, 1) // mirror it, like a mirror
      if (video) ctx.drawImage(video, 0, 0, WIDTH, HEIGHT)
      else drawPattern(ctx, WIDTH, HEIGHT, time)
      ctx.restore()
      applyFilter(ctx, WIDTH, HEIGHT, filter)
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [canvasRef, video, filter])

  return (
    <div className="booth__stage">
      <canvas ref={canvasRef} className="booth__canvas" width={WIDTH} height={HEIGHT} />
    </div>
  )
}

export default Stage
```

In `App`, a `filter` state and a row of buttons:

```jsx file=src/App.jsx
import { FILTERS } from './filters.js'

// …in App:
const [filter, setFilter] = useState('none')

// …in the JSX, under the stage (and pass filter={filter} to <Stage>):
<div className="booth__row" role="group" aria-label="Filter">
  {FILTERS.map((name) => (
    <button key={name} type="button" className={filter === name ? 'booth__chip is-on' : 'booth__chip'} aria-pressed={filter === name} onClick={() => setFilter(name)}>
      {name}
    </button>
  ))}
</div>
```

Because the filter is applied **on the canvas**, the photo from `toDataURL` has it, with no extra code.

### A countdown and four shots

A photo booth does not click on press: it counts. That is a story in time (3, 2, 1, shoot, 3, 2, 1, shoot, …), and an `async` function with a `sleep` is the clearest way to tell it, as a plain loop instead of a pile of timers:

```jsx file=src/App.jsx
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
```

A `Promise` is "a value that arrives later"; `setTimeout(resolve, ms)` makes one that arrives after `ms` milliseconds, and `await sleep(800)` pauses the function until then (the page stays alive meanwhile). Add the state and the story. `snapshot` (in `src/strip.js`, below) copies the canvas as it looks **right now** into a new canvas, so a later frame cannot change an old shot:

```jsx file=src/App.jsx
import { useEffect } from 'react'
import { SHOTS, snapshot } from './strip.js'

// …in App:
const alive = useRef(true)
const [count, setCount] = useState(null) // 3, 2, 1 while counting down; null when idle
const [flash, setFlash] = useState(false)
const [shots, setShots] = useState([])
const busy = count !== null

// The page may close in the middle of a countdown.
useEffect(() => {
  alive.current = true
  return () => {
    alive.current = false
  }
}, [])

const run = async () => {
  setShots([])
  const taken = []
  for (let i = 0; i < SHOTS; i++) {
    for (let n = 3; n >= 1; n--) {
      setCount(n)
      await sleep(800)
      if (!alive.current) return
    }
    setCount(0)
    setFlash(true)
    taken.push(snapshot(canvasRef.current))
    setShots([...taken])
    await sleep(250)
    if (!alive.current) return
    setFlash(false)
  }
  setCount(null)
}
```

After every `await`, the page may be gone, so we ask `alive.current` and stop. The `Stage` shows the big number and the flash: pass `count` and `flash` as props and add inside the stage `div`, after the canvas:

```jsx file=src/components/Stage.jsx
import { useEffect } from 'react'
import { applyFilter } from '../filters.js'
import { drawPattern } from '../pattern.js'

export const WIDTH = 480
export const HEIGHT = 360

// The picture you see (and the picture that gets photographed): a canvas redrawn on every animation frame.
const Stage = ({ canvasRef, video, filter, count, flash }) => {
  useEffect(() => {
    const ctx = canvasRef.current.getContext('2d', { willReadFrequently: true })
    let frame
    const draw = (time) => {
      ctx.save()
      ctx.translate(WIDTH, 0)
      ctx.scale(-1, 1) // mirror it, like a mirror
      if (video) ctx.drawImage(video, 0, 0, WIDTH, HEIGHT)
      else drawPattern(ctx, WIDTH, HEIGHT, time)
      ctx.restore()
      applyFilter(ctx, WIDTH, HEIGHT, filter)
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [canvasRef, video, filter])

  return (
    <div className="booth__stage">
      <canvas ref={canvasRef} className="booth__canvas" width={WIDTH} height={HEIGHT} />
      {count > 0 && (
        <div className="booth__count" aria-live="assertive">
          {count}
        </div>
      )}
      {flash && <div className="booth__flash" />}
    </div>
  )
}

export default Stage
```

`aria-live="assertive"` makes a screen reader read each number out. Replace the photo button with one that starts `run` and shows the shot number while it runs. The old single photo is no longer needed: delete the `const [photo, setPhoto] = useState('')` line and the `{photo && <img … />}` line.

```jsx file=src/App.jsx
// …in the JSX, instead of the "Take photo" button:
<button type="button" className="booth__button" disabled={busy || camera.status === 'loading'} onClick={run}>
  {busy ? `Shot ${Math.min(shots.length + 1, SHOTS)} of ${SHOTS}` : done ? 'Again' : 'Take photos'}
</button>

// …and Stage gets the two new values:
<Stage canvasRef={canvasRef} video={camera.video} filter={filter} count={count} flash={flash} />
```

### The photo strip

Now put the four shots into one picture. This is more drawing: a white sheet (a new canvas made in memory, never put on the page), the four shots in a column, and a caption in the footer. Create `src/strip.js`:

```js file=src/strip.js
// Builds the finished picture from the four shots.
export const SHOTS = 4

const paper = (width, height, color) => {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = color
  ctx.fillRect(0, 0, width, height)
  return [canvas, ctx]
}

// A copy of what the stage shows right now (the filter is already in it).
export const snapshot = (source) => {
  const copy = document.createElement('canvas')
  copy.width = source.width
  copy.height = source.height
  copy.getContext('2d').drawImage(source, 0, 0)
  return copy
}

export const buildStrip = (shots, caption) => {
  const W = 300
  const H = 225
  const PAD = 24
  const GAP = 16
  const FOOTER = 56
  const [canvas, ctx] = paper(W + PAD * 2, PAD + shots.length * H + (shots.length - 1) * GAP + FOOTER, '#fff')
  shots.forEach((shot, i) => ctx.drawImage(shot, PAD, PAD + i * (H + GAP), W, H))
  ctx.fillStyle = '#1c2333'
  ctx.font = 'italic 20px system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(caption, canvas.width / 2, canvas.height - 24)
  return canvas
}
```

`drawImage(shot, x, y, w, h)` takes another canvas as a source and scales it into the box. In `App` the picture is **derived** from the shots, so it is calculated, not stored. `useMemo` remembers the result until the shots change, so we do not rebuild the strip on every draw:

```jsx file=src/App.jsx
import { useMemo } from 'react'
import { buildStrip } from './strip.js'

// …in App:
const done = shots.length === SHOTS
const picture = useMemo(() => (done ? buildStrip(shots, `Photo booth · ${new Date().toLocaleDateString()}`) : null), [shots, done])
const url = useMemo(() => (picture ? picture.toDataURL('image/png') : ''), [picture])

// …in the JSX, when the run is over:
{done && !busy && (
  <section className="booth__card">
    <h2 className="booth__heading">Your picture</h2>
    <img className="booth__result" src={url} alt="Your picture" />
    <div className="booth__row">
      <a className="booth__button" href={url} download="photo-booth.png">
        Download
      </a>
    </div>
  </section>
)}
```

A link with the `download` attribute saves its `href` as a file instead of opening it, and the `href` can be our data URL. That is the whole download feature.

:::check Check
Pick "Sepia" or "Negative": the live picture changes at once. Press "Take photos": a big 3-2-1, a white flash, again, four times, then the strip appears with the four shots and the date. "Download" saves a PNG. The button is disabled during the run. The intermediate level is done: commit.
:::

:::mistake Common mistake
Keeping the strip in state and updating it by hand each time something changes. It is a function of the shots (and, soon, the frame), so calculate it. Also, do not keep the raw canvas `shots` in the `localStorage`: a canvas cannot be stringified, only its data URL can.
:::

## Advanced level {level=3}

### Frames

A frame is just a different way of drawing the same four shots. Add two layouts to `src/strip.js` and one function that chooses. The film strip is the same column on a dark ground with holes along the edges; the polaroid puts the shots in a 2x2 grid on cream paper with a wide bottom margin. First turn the old `buildStrip` into a `column` function with a `dark` option, then add the holes and the polaroid:

```js file=src/strip.js
// …SHOTS, paper and snapshot stay; instead of the old buildStrip:
export const FRAMES = ['plain', 'film', 'polaroid']

const column = (shots, caption, dark) => {
  const W = 300
  const H = 225
  const PAD = 24
  const GAP = 16
  const FOOTER = 56
  const [canvas, ctx] = paper(W + PAD * 2, PAD + shots.length * H + (shots.length - 1) * GAP + FOOTER, dark ? '#111' : '#fff')
  shots.forEach((shot, i) => ctx.drawImage(shot, PAD, PAD + i * (H + GAP), W, H))
  if (dark) {
    // The little holes along both edges of a film strip.
    ctx.fillStyle = '#f0e6d2'
    for (let y = 10; y < canvas.height - 10; y += 28) {
      ctx.fillRect(7, y, 10, 14)
      ctx.fillRect(canvas.width - 17, y, 10, 14)
    }
  }
  ctx.fillStyle = dark ? '#f0e6d2' : '#1c2333'
  ctx.font = 'italic 20px system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(caption, canvas.width / 2, canvas.height - 24)
  return canvas
}

const polaroid = (shots, caption) => {
  const W = 220
  const H = 165
  const PAD = 20
  const [canvas, ctx] = paper(PAD * 3 + W * 2, PAD * 3 + H * 2 + 70, '#fffdf6')
  shots.forEach((shot, i) => ctx.drawImage(shot, PAD + (i % 2) * (W + PAD), PAD + Math.floor(i / 2) * (H + PAD), W, H))
  ctx.fillStyle = '#1c2333'
  ctx.font = 'italic 24px system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(caption, canvas.width / 2, canvas.height - 28)
  return canvas
}

export const buildStrip = (shots, frame, caption) => {
  if (frame === 'polaroid') return polaroid(shots, caption)
  return column(shots, caption, frame === 'film')
}
```

In the polaroid, `i % 2` is the column (0, 1, 0, 1) and `Math.floor(i / 2)` the row (0, 0, 1, 1): a way to lay out a list in a grid you will use again. In `App`, keep a `frame` state (`useState('plain')`), pass it to `buildStrip(shots, frame, caption)` and add `frame` to the `useMemo` dependencies, and show a row of buttons like the filters, with readable labels (the `buildStrip` import below replaces the two earlier `strip.js` imports). Because the picture is calculated, **switching the frame redraws it instantly**, with no shooting again.

```jsx file=src/App.jsx
import { buildStrip, FRAMES, SHOTS, snapshot } from './strip.js'

const FRAME_NAMES = { plain: 'Photo strip', film: 'Film strip', polaroid: 'Polaroid' }

// …in App (the new picture line replaces the old one):
const [frame, setFrame] = useState('plain')
const picture = useMemo(() => (done ? buildStrip(shots, frame, `Photo booth · ${new Date().toLocaleDateString()}`) : null), [shots, frame, done])

// …in the JSX, in the result card, above the picture:
<div className="booth__row" role="group" aria-label="Frame">
  {FRAMES.map((name) => (
    <button key={name} type="button" className={frame === name ? 'booth__chip is-on' : 'booth__chip'} aria-pressed={frame === name} onClick={() => setFrame(name)}>
      {FRAME_NAMES[name]}
    </button>
  ))}
</div>
```

### A flipbook

A GIF would need an encoder for a whole file format, which is a lesson of its own. A close cousin is easy: show the four shots one after another, in a loop, with a timer. `src/components/Flipbook.jsx`:

```jsx file=src/components/Flipbook.jsx
import { useEffect, useState } from 'react'

// Plays the shots one after another, like a tiny film.
const Flipbook = ({ urls }) => {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % urls.length), 450)
    return () => clearInterval(id)
  }, [urls.length])

  return <img className="booth__flip" src={urls[index]} alt="" />
}

export default Flipbook
```

The functional form `setIndex((i) => …)` gets the **latest** value, so the timer does not need `index` in its dependencies. Feed it small JPEGs: `const flipUrls = useMemo(() => shots.map((shot) => shot.toDataURL('image/jpeg', 0.7)), [shots])` and show `<Flipbook />` in the result card:

```jsx file=src/App.jsx
import Flipbook from './components/Flipbook.jsx'

// …in App:
const flipUrls = useMemo(() => shots.map((shot) => shot.toDataURL('image/jpeg', 0.7)), [shots])

// …in the JSX, in the result card, below the picture:
<Flipbook urls={flipUrls} />
```

### A gallery that remembers

Save the finished picture as a **JPEG** (much smaller than a PNG) in `localStorage`, newest first, at most eight of them, because the browser gives a page only a few megabytes. Writing can fail when the storage is full, so wrap it in `try`:

```jsx file=src/App.jsx
const KEY = 'booth-gallery'

const loadGallery = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? []
  } catch {
    return []
  }
}

// …in App:
const [gallery, setGallery] = useState(loadGallery)

const save = () => {
  const next = [picture.toDataURL('image/jpeg', 0.8), ...gallery].slice(0, 8)
  setGallery(next)
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // storage full: the picture stays on the page, it just is not remembered
  }
}

const removeFromGallery = (index) => {
  const next = gallery.filter((_, i) => i !== index)
  setGallery(next)
  localStorage.setItem(KEY, JSON.stringify(next))
}
```

`useState(loadGallery)` passes a function, so the reading runs once, at the start. Add a "Save to gallery" button next to "Download" and a gallery section with the saved pictures as `<img>` and a delete button on each:

```jsx file=src/App.jsx
// …in the JSX, next to the "Download" link:
<button type="button" className="booth__button" onClick={save}>
  Save to gallery
</button>

// …after the result card, before </main>:
{gallery.length > 0 && (
  <section className="booth__card">
    <h2 className="booth__heading">Gallery</h2>
    <ul className="booth__gallery">
      {gallery.map((src, index) => (
        <li key={index} className="booth__gallery-item">
          <img src={src} alt="" />
          <button type="button" className="booth__icon" aria-label="Delete" onClick={() => removeFromGallery(index)}>
            ×
          </button>
        </li>
      ))}
    </ul>
  </section>
)}
```

:::check Check
After a run, switch between "Photo strip", "Film strip" and "Polaroid": the result changes at once. The flipbook plays your four shots in a loop. "Save to gallery" adds a thumbnail; reload and it is still there; the cross removes it. With the camera blocked, all of it works with the test picture. The lesson is done: commit.
:::

:::try Try it
Add a stickers row: click a sticker (a star or a heart drawn with canvas paths), then click on the live picture to stamp it in place, and keep a list of `{ type, x, y }` that `Stage` draws on every frame. Stickers that follow your face and real GIF files are bigger projects (a face-detection model and an image encoder), so we leave them out.
:::

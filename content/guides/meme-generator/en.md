# What we build

A meme maker: pick a picture (a ready template, or your own photo), write captions on it, change the font, size and color, drag the captions where you want them, add emoji stickers, and **download the result as a picture file**. Nothing is
sent anywhere: the picture is drawn by your own browser, on a **canvas**. That is what the lesson is about: drawing with code (a picture, then text with an outline), turning the finished drawing back into a file, and reading a file the user chooses
from their own computer.

The templates come from the course's pretend server (`/api/memes`), which you ask for data like a real server. The pictures in it are drawn in code, so there is nothing to download or license.

:::levels
- Pick a template and write a top and a bottom caption on it, drawn on a canvas. | about 2 hours
- Templates from the pretend server, your own uploaded picture, font, size and color, and a download button. | about 2 hours
- Drag the captions, add and remove them, emoji stickers, and a gallery of saved memes (with sharing where the device supports it). | about 2.5 hours
:::

**Helpful to know beforehand** (recommended, not required): state and props, `useEffect`, rendering lists and loading data.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 25-meme-generator/start https://github.com/mazsola739/rika-mentoring.git meme-generator
cd meme-generator
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `meme-generator` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows the title "Meme Generator". `src/App.css` is ready (classes `meme`, `meme__canvas`, `meme__thumb`, …). `src/templates.js` holds three pictures drawn in code (`TEMPLATES`, each `{ id, name, url }`). The files `fakeApi.js`, `useFetch.js`
and `useLocalStorage.js` are for the next levels.
:::

### What is a canvas?

A `<canvas>` is an empty rectangle that you **draw on with code**: pictures, lines, text, colors. It is not made of elements like the rest of the page: once something is drawn, it is just colored pixels, and the canvas does not remember
"here is a caption". To change anything you **clear and draw everything again**. You get the pen from the canvas with `canvas.getContext('2d')`, and every drawing command (`drawImage`, `fillText`, …) is a method of that pen.

That fits React well: the *state* (picture, texts) is the truth, and a [[useEffect]] redraws the canvas whenever it changes. (State is data a component remembers, made with `useState`; an effect, `useEffect`, is code that runs after the component is drawn, again whenever the listed values change.)

### A file for drawing

Everything about drawing goes into one plain file, away from the components. `src/drawMeme.js`:

```js file=src/drawMeme.js
// System fonts only: no font files to load.
export const FONTS = {
  impact: 'Impact, "Arial Black", sans-serif',
}

const WIDTH = 600

// Loads a picture; resolves with the <img> once it is ready to be drawn.
export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('The picture could not be loaded.'))
    image.src = src
  })
}

function setFont(ctx, layer, font) {
  ctx.font = `bold ${layer.size}px ${font}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
}

// Draws the picture, then every text layer on top. x and y are fractions (0 to 1) of the width and height.
export function drawMeme(canvas, image, layers, font) {
  const ratio = image.naturalWidth ? image.naturalHeight / image.naturalWidth : 1
  canvas.width = WIDTH
  canvas.height = Math.round(WIDTH * ratio)
  const ctx = canvas.getContext('2d')
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height)

  ctx.lineJoin = 'round'
  ctx.strokeStyle = '#000'
  for (const layer of layers) {
    setFont(ctx, layer, font)
    ctx.lineWidth = layer.size / 6
    const text = layer.text.toUpperCase()
    const x = layer.x * canvas.width
    const y = layer.y * canvas.height
    ctx.strokeText(text, x, y)
    ctx.fillStyle = layer.color
    ctx.fillText(text, x, y)
  }
}
```

Let us go through the pieces:

- A picture must be **loaded** before it can be drawn, which takes a moment, so `loadImage` gives back a promise that resolves when the image's `onload` fires.
- Setting `canvas.width` and `canvas.height` also **clears** the canvas, which is what we want before every redraw. The height keeps the picture's proportions (`ratio`).
- `drawImage` paints the picture over the whole canvas. Then every text *layer* is drawn: first `strokeText` (the black outline, drawn first), then `fillText` (the colored letters) on top. That outline is what makes a meme readable on any
  background.
- A layer is a small [[object]]: `{ text, x, y, size, color }`. The position is a **fraction** (0.5 is the middle), not pixels, so it works for any picture size.
- `textAlign = 'center'` and `textBaseline = 'middle'` mean that `x` and `y` are the *center* of the text.

### Show a template with two captions

`src/App.jsx` keeps the [[state]]: the chosen picture, the loaded image, and two texts. The canvas is reached with a [[ref]]. (A ref, from `useRef`, is a box that keeps a value between redraws; React puts the real element into it.) Two effects: one loads the image when the choice changes, one draws.

```jsx file=src/App.jsx
import { useEffect, useRef, useState } from 'react'
import './App.css'
import { FONTS, drawMeme, loadImage } from './drawMeme.js'
import { TEMPLATES } from './templates.js'

function App() {
  const [picked, setPicked] = useState(TEMPLATES[0].url)
  const [image, setImage] = useState(null)
  const [top, setTop] = useState('When the code works')
  const [bottom, setBottom] = useState('and you do not know why')
  const canvasRef = useRef(null)

  // Load the picture whenever the choice changes.
  useEffect(() => {
    let ignore = false
    loadImage(picked).then((loaded) => {
      if (!ignore) setImage(loaded)
    })
    return () => {
      ignore = true
    }
  }, [picked])

  // Draw again whenever the picture or a text changes.
  useEffect(() => {
    if (!image) return
    const layers = [
      { id: 'top', text: top, x: 0.5, y: 0.1, size: 44, color: '#ffffff' },
      { id: 'bottom', text: bottom, x: 0.5, y: 0.9, size: 44, color: '#ffffff' },
    ]
    drawMeme(canvasRef.current, image, layers, FONTS.impact)
  }, [image, top, bottom])

  return (
    <main className="meme">
      <h1 className="meme__title">Meme Generator</h1>
      <div className="meme__templates">
        {TEMPLATES.map((template) => (
          <button
            key={template.id}
            type="button"
            className={template.url === picked ? 'meme__thumb is-active' : 'meme__thumb'}
            aria-label={template.name}
            aria-pressed={template.url === picked}
            onClick={() => setPicked(template.url)}
          >
            <img src={template.url} alt="" />
          </button>
        ))}
      </div>
      <canvas ref={canvasRef} className="meme__canvas" role="img" aria-label="Meme preview" />
      <label className="meme__field">
        Top text
        <input className="meme__input" value={top} onChange={(event) => setTop(event.target.value)} />
      </label>
      <label className="meme__field">
        Bottom text
        <input className="meme__input" value={bottom} onChange={(event) => setBottom(event.target.value)} />
      </label>
    </main>
  )
}

export default App
```

The `ignore` flag in the first effect guards against late answers: the function the effect returns (the cleanup) sets it, so if the choice changes again before the first picture has loaded, the late answer must not win.

:::check Check
A coloured template with two white captions with a black outline. Type in the fields: the captions change as you type. Click another thumbnail: the picture changes, the captions stay. Commit the beginner level.
:::

:::mistake Common mistake
Nothing is drawn, and there is no error. The usual reasons: the canvas is drawn **before the image has loaded** (drawing an unfinished `<img>` paints nothing, which is why the drawing waits for `image` to exist), or the drawing runs but the canvas
has **no size** (a canvas without `width` and `height` is 300 by 150; `drawMeme` sets both).
:::

## Intermediate level {level=2}

### Templates from the pretend server

The three pictures in `templates.js` were only to get started. Real templates come from `/api/memes`, with the `useFetch` hook the exercise already has: it loads the address and gives back `data`, `loading`, `error` and `reload`. The answer is `{ results: [{ id, name, url, width, height }] }`. Delete
`src/templates.js` and its import, and move the picker into a component, `src/components/TemplatePicker.jsx`:

```jsx file=src/components/TemplatePicker.jsx
function TemplatePicker({ templates, selected, onPick }) {
  return (
    <div className="meme__templates">
      {templates.map((template) => (
        <button
          key={template.id}
          type="button"
          className={template.url === selected ? 'meme__thumb is-active' : 'meme__thumb'}
          aria-label={template.name}
          aria-pressed={template.url === selected}
          onClick={() => onPick(template.url)}
        >
          <img src={template.url} alt="" />
        </button>
      ))}
    </div>
  )
}

export default TemplatePicker
```

In `App`, the list now arrives later, so the *picture to show* is "the one the user picked, or else the first template, or else nothing yet":

```jsx file=src/App.jsx
const { data, loading, error, reload } = useFetch('/api/memes')
const [picked, setPicked] = useState(null) // address of the chosen template or uploaded picture

const templates = data?.results ?? []
const url = picked ?? templates[0]?.url ?? null
```

The loading effect now uses `url` instead of `picked`, and does nothing while it is `null`:

```jsx file=src/App.jsx
useEffect(() => {
  if (!url) return
  let ignore = false
  loadImage(url)
    .then((loaded) => {
      if (ignore) return
      setImage(loaded)
      setProblem('')
    })
    .catch(() => {
      if (!ignore) setProblem('The picture could not be loaded.')
    })
  return () => {
    ignore = true
  }
}, [url])
```

Above the picker show the loading and error states of the request (`{loading && …}`, and the error with a "Retry" button calling `reload`). `problem` is a new `useState('')` that holds a message to show in a `<p className="meme__error">`.

:::check Check
After a moment six templates (Surprised Cat, Thinking Robot, …) appear and the first one is drawn. Click one: it is drawn. Reload a few times: sometimes the pretend server is slow, and "Loading templates…" shows.
:::

### Your own picture

A file input gives you a `File`; to draw it you need an address for the browser to load. `FileReader.readAsDataURL` reads the file and gives a long text (a *data URL*) that works as an image address, exactly like the templates':

```jsx file=src/App.jsx
const onFile = (event) => {
  const file = event.target.files[0]
  event.target.value = '' // so the same file can be chosen again
  if (!file) return
  if (!file.type.startsWith('image/')) return setProblem('That is not an image file.')
  const reader = new FileReader()
  reader.onload = () => setPicked(reader.result)
  reader.readAsDataURL(file)
}

// …in the JSX, under the picker:
<label className="meme__upload">
  Upload your own picture
  <input type="file" accept="image/*" onChange={onFile} />
</label>
```

`accept="image/*"` only *suggests* images in the file dialog; the `file.type` check is the real one, because the user can still pick anything. The uploaded picture goes into `picked`, so everything after it (loading, drawing) works unchanged.

### Font, size and color

Add the other three fonts to `FONTS` in `drawMeme.js`:

```js file=src/drawMeme.js
// System fonts only: no font files to load.
export const FONTS = {
  impact: 'Impact, "Arial Black", sans-serif',
  sans: 'system-ui, sans-serif',
  serif: 'Georgia, serif',
  mono: 'ui-monospace, Consolas, monospace',
}
```

Then add three pieces of state in `App`: `font` (`'impact'`), `size` (44) and `color` (`'#ffffff'`). The `layers` in the drawing effect use them, and the effect's dependency list grows:

```jsx file=src/App.jsx
useEffect(() => {
  if (!image) return
  const layers = [
    { id: 'top', text: top, x: 0.5, y: 0.1, size, color },
    { id: 'bottom', text: bottom, x: 0.5, y: 0.9, size, color },
  ]
  drawMeme(canvasRef.current, image, layers, FONTS[font])
}, [image, top, bottom, size, color, font])

// …the controls:
<select className="meme__input" value={font} onChange={(event) => setFont(event.target.value)}>
  {Object.keys(FONTS).map((key) => (
    <option key={key} value={key}>{key}</option>
  ))}
</select>
<input type="range" min="16" max="140" value={size} onChange={(event) => setSize(Number(event.target.value))} />
<input type="color" value={color} onChange={(event) => setColor(event.target.value)} />
```

### Download

A canvas can turn itself into a picture file: `canvas.toDataURL('image/png')` gives a data URL, and an `<a download>` link makes the browser save it. The trick is to create the link in code and click it:

```jsx file=src/App.jsx
const download = () => {
  const link = document.createElement('a')
  link.href = canvasRef.current.toDataURL('image/png')
  link.download = 'meme.png'
  link.click()
}

// …in the JSX:
<button type="button" className="meme__button" onClick={download}>Download</button>
```

### The whole App.jsx

This is `src/App.jsx` at the end of this level, with all the pieces above in place. If you got lost on the way, replace the whole file with it. You can delete `src/templates.js` now.

```jsx file=src/App.jsx
import { useEffect, useRef, useState } from 'react'
import './App.css'
import TemplatePicker from './components/TemplatePicker.jsx'
import { FONTS, drawMeme, loadImage } from './drawMeme.js'
import { useFetch } from './useFetch.js'

function App() {
  const { data, loading, error, reload } = useFetch('/api/memes')
  const [picked, setPicked] = useState(null) // address of the chosen template or uploaded picture
  const [image, setImage] = useState(null)
  const [top, setTop] = useState('When the code works')
  const [bottom, setBottom] = useState('and you do not know why')
  const [font, setFont] = useState('impact')
  const [size, setSize] = useState(44)
  const [color, setColor] = useState('#ffffff')
  const [problem, setProblem] = useState('')
  const canvasRef = useRef(null)

  const templates = data?.results ?? []
  const url = picked ?? templates[0]?.url ?? null

  // Load the picture whenever its address changes.
  useEffect(() => {
    if (!url) return
    let ignore = false
    loadImage(url)
      .then((loaded) => {
        if (ignore) return
        setImage(loaded)
        setProblem('')
      })
      .catch(() => {
        if (!ignore) setProblem('The picture could not be loaded.')
      })
    return () => {
      ignore = true
    }
  }, [url])

  // Draw again whenever something changes.
  useEffect(() => {
    if (!image) return
    const layers = [
      { id: 'top', text: top, x: 0.5, y: 0.1, size, color },
      { id: 'bottom', text: bottom, x: 0.5, y: 0.9, size, color },
    ]
    drawMeme(canvasRef.current, image, layers, FONTS[font])
  }, [image, top, bottom, size, color, font])

  const onFile = (event) => {
    const file = event.target.files[0]
    event.target.value = '' // so the same file can be chosen again
    if (!file) return
    if (!file.type.startsWith('image/')) return setProblem('That is not an image file.')
    const reader = new FileReader()
    reader.onload = () => setPicked(reader.result)
    reader.readAsDataURL(file)
  }

  const download = () => {
    const link = document.createElement('a')
    link.href = canvasRef.current.toDataURL('image/png')
    link.download = 'meme.png'
    link.click()
  }

  return (
    <main className="meme">
      <h1 className="meme__title">Meme Generator</h1>
      {loading && <p className="meme__status">Loading templates…</p>}
      {error && (
        <p className="meme__error">
          {error}{' '}
          <button type="button" className="meme__button meme__button--ghost" onClick={reload}>
            Retry
          </button>
        </p>
      )}
      <TemplatePicker templates={templates} selected={url} onPick={setPicked} />
      <label className="meme__upload">
        Upload your own picture
        <input type="file" accept="image/*" onChange={onFile} />
      </label>
      {problem && <p className="meme__error">{problem}</p>}
      <canvas ref={canvasRef} className="meme__canvas" role="img" aria-label="Meme preview" />
      <label className="meme__field">
        Top text
        <input className="meme__input" value={top} onChange={(event) => setTop(event.target.value)} />
      </label>
      <label className="meme__field">
        Bottom text
        <input className="meme__input" value={bottom} onChange={(event) => setBottom(event.target.value)} />
      </label>
      <select className="meme__input" value={font} onChange={(event) => setFont(event.target.value)}>
        {Object.keys(FONTS).map((key) => (
          <option key={key} value={key}>{key}</option>
        ))}
      </select>
      <input type="range" min="16" max="140" value={size} onChange={(event) => setSize(Number(event.target.value))} />
      <input type="color" value={color} onChange={(event) => setColor(event.target.value)} />
      <button type="button" className="meme__button" onClick={download}>Download</button>
    </main>
  )
}

export default App
```

:::check Check
Choose a template, change the captions, the font, the size and the color: the picture follows each change. Upload a photo from your computer: it is drawn, with the captions on it (the canvas takes the photo's proportions). Press Download: a
`meme.png` lands in your downloads and shows exactly what is on the screen. Upload a text file: "That is not an image file." Commit the intermediate level.
:::

:::mistake Common mistake
"Tainted canvas" error on download (`SecurityError`). A canvas that has drawn a picture from **another website** refuses to export, so that pages cannot steal pixels they should not see. Pictures from your own site, data URLs and files picked by the user are
safe, which is one more reason the templates here are drawn in code. With real photos from other servers you need the server to allow it (`crossOrigin`).
:::

## Advanced level {level=3}

### Several captions you can drag

Two fixed captions are limiting. Make the layers themselves the state: an [[array]] of `{ id, text, x, y, size, color }`, starting with the two captions. The separate `top`, `bottom`, `size` and `color` states are replaced by it. The `id` is how we find a layer when we
change it:

```jsx file=src/App.jsx
const [layers, setLayers] = useState([
  { id: 'top', text: 'When the code works', x: 0.5, y: 0.1, size: 44, color: '#ffffff' },
  { id: 'bottom', text: 'and you do not know why', x: 0.5, y: 0.9, size: 44, color: '#ffffff' },
])

const updateLayer = (id, changes) => setLayers(layers.map((layer) => (layer.id === id ? { ...layer, ...changes } : layer)))
const removeLayer = (id) => setLayers(layers.filter((layer) => layer.id !== id))
const addLayer = (text, size) => setLayers([...layers, { id: crypto.randomUUID(), text, x: 0.5, y: 0.5, size, color: '#ffffff' }])
```

`updateLayer` is the usual "change one item in a list" move: `map` over the list, and for the one with the right id return a **copy** with the [[spread]] of the changes. The drawing effect now just passes `layers`, with `[image, layers, font]` as its
dependencies.

The editor is one row per layer: text, size, color and a remove button. `src/components/LayerEditor.jsx`:

```jsx file=src/components/LayerEditor.jsx
function LayerEditor({ layers, onChange, onRemove }) {
  return (
    <ul className="meme__layers">
      {layers.map((layer) => (
        <li key={layer.id} className="meme__layer">
          <input
            className="meme__input"
            value={layer.text}
            aria-label="Text"
            onChange={(event) => onChange(layer.id, { text: event.target.value })}
          />
          <input
            type="range"
            min="16"
            max="140"
            value={layer.size}
            aria-label="Size"
            onChange={(event) => onChange(layer.id, { size: Number(event.target.value) })}
          />
          <input
            type="color"
            value={layer.color}
            aria-label="Color"
            onChange={(event) => onChange(layer.id, { color: event.target.value })}
          />
          <button type="button" className="meme__button meme__button--ghost" aria-label="Remove" onClick={() => onRemove(layer.id)}>
            ×
          </button>
        </li>
      ))}
    </ul>
  )
}

export default LayerEditor
```

Render `<LayerEditor layers={layers} onChange={updateLayer} onRemove={removeLayer} />` under the canvas, plus an "Add text" button: `onClick={() => addLayer('New text', 44)}`. And a row of stickers: emoji are just text, so a sticker is a layer
with an emoji as its text and a big size:

```jsx file=src/App.jsx
const STICKERS = ['😀', '🔥', '💯', '🚀', '👍', '🎉']

// …in the JSX:
<div className="meme__row">
  {STICKERS.map((sticker) => (
    <button key={sticker} type="button" className="meme__sticker" onClick={() => addLayer(sticker, 90)}>
      {sticker}
    </button>
  ))}
</div>
```

A new layer appears in the middle of the picture, on top. Now to move it.

### Dragging

Dragging needs two things: finding **which layer** is under the pointer, and moving it as the pointer moves. The first is a function for `drawMeme.js`, because it needs the same measuring the drawing does. `measureText` tells how wide a text is with the current font:

```js file=src/drawMeme.js
// Which layer is under the point (fx, fy), given as fractions of the canvas? The top-most one, or null.
export function hitLayer(canvas, layers, font, fx, fy) {
  const ctx = canvas.getContext('2d')
  for (let i = layers.length - 1; i >= 0; i--) {
    const layer = layers[i]
    setFont(ctx, layer, font)
    const halfWidth = ctx.measureText(layer.text.toUpperCase()).width / 2
    const halfHeight = layer.size / 2
    const dx = Math.abs(fx - layer.x) * canvas.width
    const dy = Math.abs(fy - layer.y) * canvas.height
    if (dx <= halfWidth && dy <= halfHeight) return layer.id
  }
  return null
}
```

It checks the layers from the **last** (drawn on top) to the first, so the one you see is the one you grab. Then the three pointer events on the canvas. *Pointer* events cover the mouse, a finger and a pen with the same code. `setPointerCapture` keeps sending the
events to the canvas even when the pointer leaves it while dragging. Which layer is being dragged is not something to show on screen, so it lives in a [[ref]], not in state:

```jsx file=src/App.jsx
const dragging = useRef(null) // id of the layer being dragged

// Where is the pointer on the canvas, as fractions (0 to 1) of its width and height?
const fractions = (event) => {
  const box = canvasRef.current.getBoundingClientRect()
  return [(event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height]
}
const onPointerDown = (event) => {
  const [fx, fy] = fractions(event)
  const id = hitLayer(canvasRef.current, layers, FONTS[font], fx, fy)
  if (!id) return
  dragging.current = id
  event.currentTarget.setPointerCapture(event.pointerId)
}
const onPointerMove = (event) => {
  if (!dragging.current) return
  const [fx, fy] = fractions(event)
  updateLayer(dragging.current, { x: Math.min(1, Math.max(0, fx)), y: Math.min(1, Math.max(0, fy)) })
}
const onPointerUp = () => {
  dragging.current = null
}

// …on the canvas:
<canvas ref={canvasRef} className="meme__canvas" onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} />
```

The canvas is shown at the width of the page, but drawn at 600 pixels, so the pointer position is divided by the canvas's *displayed* size (`getBoundingClientRect`): the result is a fraction, which is just what `x` and `y` are. `Math.min`/`Math.max`
keep the text from being dragged out of the picture. The CSS gives the canvas `touch-action: none`, otherwise a finger dragging would scroll the page instead.

:::check Check
Drag the top caption to the middle of the picture, and the bottom one to the top: they follow the pointer (and a finger on a phone). Click "Add text", then 🔥: both appear in the middle; drag them where you like and make the emoji bigger with the slider.
The × removes a layer. Pressing on an empty part of the picture does nothing.
:::

### A gallery of saved memes

"Save to gallery" keeps a small copy in the browser. `toDataURL('image/jpeg', 0.8)` makes a smaller file than PNG (the 0.8 is the quality), which matters because `localStorage` holds only a few megabytes. The list is kept with the
`useLocalStorage` hook the exercise already has (like `useState`, but the value stays in the browser), newest first and **capped** at twelve:

```jsx file=src/App.jsx
const [gallery, setGallery] = useLocalStorage('meme-gallery', [])

const save = () => {
  const saved = { id: crypto.randomUUID(), url: canvasRef.current.toDataURL('image/jpeg', 0.8) }
  setGallery([saved, ...gallery].slice(0, 12))
}
```

The gallery itself is a small component, `src/components/Gallery.jsx`, with a download link for each (a data URL works in `href` with the `download` attribute) and a remove button:

```jsx file=src/components/Gallery.jsx
function Gallery({ items, onRemove }) {
  if (items.length === 0) return <p className="meme__status">No saved memes yet.</p>
  return (
    <ul className="meme__gallery">
      {items.map((item) => (
        <li key={item.id}>
          <img src={item.url} alt="Saved meme" />
          <div className="meme__row">
            <a className="meme__button meme__button--ghost" href={item.url} download="meme.jpg">
              Download
            </a>
            <button type="button" className="meme__button meme__button--ghost" aria-label="Remove" onClick={() => onRemove(item.id)}>
              ×
            </button>
          </div>
        </li>
      ))}
    </ul>
  )
}

export default Gallery
```

Under the buttons: `<Gallery items={gallery} onRemove={(id) => setGallery(gallery.filter((item) => item.id !== id))} />`.

### Sharing

Phones (and some computers) can hand a file to other apps with the **Web Share API**. It is not available everywhere, so the button is shown only when the browser has it, and the share is asked for a file the same way the download is:

```jsx file=src/App.jsx
const share = async () => {
  const blob = await new Promise((resolve) => canvasRef.current.toBlob(resolve, 'image/png'))
  const file = new File([blob], 'meme.png', { type: 'image/png' })
  if (!navigator.canShare({ files: [file] })) return setProblem('Sharing is not available on this device.')
  navigator.share({ files: [file] }).catch(() => {}) // closing the share sheet counts as an error: ignore it
}

// …in the JSX:
{typeof navigator.canShare === 'function' && (
  <button type="button" className="meme__button meme__button--ghost" onClick={share}>Share</button>
)}
```

### The whole App.jsx

`src/App.jsx` at the end of the lesson, with every piece in place. The `top`, `bottom`, `size` and `color` state and the two old caption fields are gone: `LayerEditor` took their place.

```jsx file=src/App.jsx
import { useEffect, useRef, useState } from 'react'
import './App.css'
import Gallery from './components/Gallery.jsx'
import LayerEditor from './components/LayerEditor.jsx'
import TemplatePicker from './components/TemplatePicker.jsx'
import { FONTS, drawMeme, hitLayer, loadImage } from './drawMeme.js'
import { useFetch } from './useFetch.js'
import { useLocalStorage } from './useLocalStorage.js'

const STICKERS = ['😀', '🔥', '💯', '🚀', '👍', '🎉']

function App() {
  const { data, loading, error, reload } = useFetch('/api/memes')
  const [picked, setPicked] = useState(null) // address of the chosen template or uploaded picture
  const [image, setImage] = useState(null)
  const [layers, setLayers] = useState([
    { id: 'top', text: 'When the code works', x: 0.5, y: 0.1, size: 44, color: '#ffffff' },
    { id: 'bottom', text: 'and you do not know why', x: 0.5, y: 0.9, size: 44, color: '#ffffff' },
  ])
  const [font, setFont] = useState('impact')
  const [problem, setProblem] = useState('')
  const [gallery, setGallery] = useLocalStorage('meme-gallery', [])
  const canvasRef = useRef(null)
  const dragging = useRef(null) // id of the layer being dragged

  const templates = data?.results ?? []
  const url = picked ?? templates[0]?.url ?? null

  // Load the picture whenever its address changes.
  useEffect(() => {
    if (!url) return
    let ignore = false
    loadImage(url)
      .then((loaded) => {
        if (ignore) return
        setImage(loaded)
        setProblem('')
      })
      .catch(() => {
        if (!ignore) setProblem('The picture could not be loaded.')
      })
    return () => {
      ignore = true
    }
  }, [url])

  // Draw again whenever something changes.
  useEffect(() => {
    if (image) drawMeme(canvasRef.current, image, layers, FONTS[font])
  }, [image, layers, font])

  const updateLayer = (id, changes) => setLayers(layers.map((layer) => (layer.id === id ? { ...layer, ...changes } : layer)))
  const removeLayer = (id) => setLayers(layers.filter((layer) => layer.id !== id))
  const addLayer = (text, size) => setLayers([...layers, { id: crypto.randomUUID(), text, x: 0.5, y: 0.5, size, color: '#ffffff' }])

  const onFile = (event) => {
    const file = event.target.files[0]
    event.target.value = '' // so the same file can be chosen again
    if (!file) return
    if (!file.type.startsWith('image/')) return setProblem('That is not an image file.')
    const reader = new FileReader()
    reader.onload = () => setPicked(reader.result)
    reader.readAsDataURL(file)
  }

  // Where is the pointer on the canvas, as fractions (0 to 1)?
  const fractions = (event) => {
    const box = canvasRef.current.getBoundingClientRect()
    return [(event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height]
  }
  const onPointerDown = (event) => {
    const [fx, fy] = fractions(event)
    const id = hitLayer(canvasRef.current, layers, FONTS[font], fx, fy)
    if (!id) return
    dragging.current = id
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  const onPointerMove = (event) => {
    if (!dragging.current) return
    const [fx, fy] = fractions(event)
    updateLayer(dragging.current, { x: Math.min(1, Math.max(0, fx)), y: Math.min(1, Math.max(0, fy)) })
  }
  const onPointerUp = () => {
    dragging.current = null
  }

  const download = () => {
    const link = document.createElement('a')
    link.href = canvasRef.current.toDataURL('image/png')
    link.download = 'meme.png'
    link.click()
  }
  const save = () => {
    const saved = { id: crypto.randomUUID(), url: canvasRef.current.toDataURL('image/jpeg', 0.8) }
    setGallery([saved, ...gallery].slice(0, 12))
  }
  const share = async () => {
    const blob = await new Promise((resolve) => canvasRef.current.toBlob(resolve, 'image/png'))
    const file = new File([blob], 'meme.png', { type: 'image/png' })
    if (!navigator.canShare({ files: [file] })) return setProblem('Sharing is not available on this device.')
    navigator.share({ files: [file] }).catch(() => {}) // closing the share sheet counts as an error: ignore it
  }

  return (
    <main className="meme">
      <h1 className="meme__title">Meme Generator</h1>
      {loading && <p className="meme__status">Loading templates…</p>}
      {error && (
        <p className="meme__error">
          {error}{' '}
          <button type="button" className="meme__button meme__button--ghost" onClick={reload}>
            Retry
          </button>
        </p>
      )}
      <TemplatePicker templates={templates} selected={url} onPick={setPicked} />
      <label className="meme__upload">
        Upload your own picture
        <input type="file" accept="image/*" onChange={onFile} />
      </label>
      {problem && <p className="meme__error">{problem}</p>}
      <canvas
        ref={canvasRef}
        className="meme__canvas"
        role="img"
        aria-label="Meme preview"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
      />
      <LayerEditor layers={layers} onChange={updateLayer} onRemove={removeLayer} />
      <select className="meme__input" value={font} onChange={(event) => setFont(event.target.value)}>
        {Object.keys(FONTS).map((key) => (
          <option key={key} value={key}>{key}</option>
        ))}
      </select>
      <div className="meme__row">
        <button type="button" className="meme__button meme__button--ghost" onClick={() => addLayer('Add text', 44)}>
          Add text
        </button>
        {STICKERS.map((sticker) => (
          <button key={sticker} type="button" className="meme__sticker" onClick={() => addLayer(sticker, 90)}>
            {sticker}
          </button>
        ))}
      </div>
      <div className="meme__row">
        <button type="button" className="meme__button" onClick={download}>Download</button>
        <button type="button" className="meme__button meme__button--ghost" onClick={save}>Save to gallery</button>
        {typeof navigator.canShare === 'function' && (
          <button type="button" className="meme__button meme__button--ghost" onClick={share}>Share</button>
        )}
      </div>
      <Gallery items={gallery} onRemove={(id) => setGallery(gallery.filter((item) => item.id !== id))} />
    </main>
  )
}

export default App
```

:::check Check
"Save to gallery" puts a small copy in the gallery, newest first. Reload: the gallery is still there. The gallery's Download saves a `.jpg`; × removes. After twelve saves the oldest drops out. The Share button shows only where the browser supports it.
:::

:::mistake Common mistake
The captions jump or the drag feels "stuck" after the first move. Usually `updateLayer` is given the wrong id, or the drag state was kept in `useState` (each move re-renders and an old value is read). Keep the id in a ref, and always compute positions from the
canvas's *displayed* box, never from its 600-pixel drawing size.
:::

:::try Try it
**Rotation, and a real back end.** A layer could have an `angle`: in `drawMeme`, `ctx.translate(x, y)`, `ctx.rotate(angle)`, draw at `0, 0`, and `ctx.restore()` after a `ctx.save()`; a slider in the editor sets it. For a gallery that other people see, the
saved pictures would be **uploaded** to a server (a `POST` with the file) instead of living in `localStorage`, and the gallery would come from a `GET`, as apps with posts do.
:::

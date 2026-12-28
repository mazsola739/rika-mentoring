# What we build

A photo gallery: a grid of pictures, a click opens one in a big view (a "lightbox") with Previous and Next buttons, arrow keys and a
slideshow, and at the end you can add your own pictures from your computer. It is the lesson of things that run **over time and
outside React**: timers, the keyboard, the browser's dialog and files. All of them need the same care: set up in an effect,
clean up after yourself.

:::levels
- A grid of pictures, and a big view in a modal dialog on click. | about 1.5 hours
- Previous and Next buttons, arrow keys, and a slideshow with a timer. | about 1.5 hours
- Upload your own pictures from your computer. | about 1 hour
:::

**Helpful to know (recommended, not required):** components, state, lists and `useEffect`. Each is explained where it first appears.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 12-image-gallery/start https://github.com/mazsola739/rika-mentoring.git image-gallery
cd image-gallery
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `image-gallery` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows the title "Image Gallery". The exercise brings `src/App.css` (ready classes `gallery`, `gallery__grid`,
`gallery__dialog`, …) and `src/images.js`: twelve pictures **drawn by code**, so the gallery needs no photo files and no
internet. Open it: each picture is a small SVG (a sky, a sun, two hills), turned by `encodeURIComponent` into a text address that
`<img src>` accepts. `IMAGES` is an array of `{ id, title, src }`: replace it with your own photos any time.
:::

### The grid

Each picture becomes a button with the picture in it: a button, so that the keyboard can reach it, and not just a click on an
`<img>`. The `alt` text describes the picture for people who cannot see it. We remember which picture is open by its **place** in the list,
and `null` means "none": the big view is shown only when there is a number. That place is [[state]] (`useState`): a value the component remembers, and changing it draws the screen again.

```jsx file=src/App.jsx mark=1,3,6,11-24
import { useState } from 'react'
import './App.css'
import { IMAGES } from './images.js'

function App() {
  const [index, setIndex] = useState(null) // the open picture, or null when the lightbox is closed

  return (
    <main className="gallery">
      <h1 className="gallery__title">Image Gallery</h1>
      <ul className="gallery__grid">
        {IMAGES.map((image, position) => (
          <li key={image.id} className="gallery__item">
            <button
              type="button"
              className="gallery__thumb"
              aria-label={`Open: ${image.title}`}
              onClick={() => setIndex(position)}
            >
              <img src={image.src} alt={image.title} loading="lazy" />
            </button>
          </li>
        ))}
      </ul>
    </main>
  )
}

export default App
```

`map` gives its function the item and, as a second value, its place (`position`). `loading="lazy"` tells the browser to fetch a
picture only when it is about to scroll into view, which matters with real photos. The `key` is a unique value by which React tells the list items apart.

:::check Check
Twelve colorful pictures in a grid, which zoom a little when the mouse is over them. Nothing opens yet. ++Tab++ moves from picture to
picture.
:::

### A big view in a dialog

The big view is a modal: it covers the page, the rest is greyed out and cannot be clicked, ++Esc++ closes it. The browser has an
element for exactly this, `<dialog>`, and it does the hard parts: keeping the focus inside and handling Esc. React does not know about
its "open" state, so we reach the real element through a [[ref]] and call `showModal()` ourselves, once, after it is on the page:
that is a job for [[useEffect]], which runs your code after React has drawn the screen (the empty list `[]` at its end means: only the first time). A ref comes from `useRef`: a box whose `.current` React fills with the element that has `ref={…}`. `image` and `onClose` below are [[props]], the inputs `App` gives the component. Create `src/components/Lightbox.jsx`:

```jsx file=src/components/Lightbox.jsx mark=1,3-4,7-10,12-33,35
import { useEffect, useRef } from 'react'

function Lightbox({ image, onClose }) {
  const dialogRef = useRef(null)

  // Open as a modal dialog once. (React's development mode runs effects twice, hence the check.)
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog.open) dialog.showModal()
  }, [])

  return (
    <dialog
      ref={dialogRef}
      className="gallery__dialog"
      aria-label={image.title}
      onClose={onClose}
      onClick={(event) => event.target === dialogRef.current && dialogRef.current.close()}
    >
      <figure className="gallery__figure">
        <img src={image.src} alt={image.title} />
        <figcaption className="gallery__caption">
          <span>{image.title}</span>
        </figcaption>
      </figure>
      <div className="gallery__controls">
        <button type="button" className="gallery__button" onClick={() => dialogRef.current.close()}>
          Close
        </button>
      </div>
    </dialog>
  )
}

export default Lightbox
```

The `<dialog>` fires a `close` event whenever it closes, by Esc or by the button; React calls it `onClose`, and there we tell `App` to
forget the picture. A click on the dark area around the picture lands on the dialog itself (`event.target`), so we close it then;
a click on the picture or a button has another target. Now use it in `App`:

```jsx file=src/App.jsx mark=1,4
import Lightbox from './components/Lightbox.jsx'

// …in the JSX, after the grid:
{index !== null && <Lightbox image={IMAGES[index]} onClose={() => setIndex(null)} />}
```

:::check Check
Click a picture: it opens large on a dark background, with its title. ++Esc++, the Close button and a click outside all close it.
Open another one: it starts again. The beginner level is done: commit it.
:::

:::mistake Common mistake
Calling `showModal()` twice makes the browser throw an error ("already open"). In development React deliberately runs every effect
twice to catch problems, so the `if (!dialog.open)` check is needed.
:::

## Intermediate level {level=2}

### Previous, Next and the arrow keys

The lightbox shows one picture, and `App` knows its place, so stepping means changing the number: `+1` or `-1`, going round at the
ends: `%` is the remainder of a division, so `(current + change + length) % length` always lands between 0 and `length - 1`. The step function uses the **updater form** of `setIndex`: `setIndex((current) => …)`
receives the latest value, which is safer when it is called from timers and listeners that may remember an old one. In `App`:

```jsx file=src/App.jsx mark=2,5-11
// …inside App, after the state:
const step = (change) => setIndex((current) => (current + change + IMAGES.length) % IMAGES.length)

// …and the Lightbox gets more props:
<Lightbox
  image={IMAGES[index]}
  position={index + 1}
  total={IMAGES.length}
  onStep={step}
  onClose={() => setIndex(null)}
/>
```

In `Lightbox` take the new props, show "3 of 12" in the caption, and add the two buttons. The keyboard is outside React (an event of
the `window`), so an effect adds the listener and its returned function removes it. The dependency list `[onStep]` says: when
`onStep` is a new function, remove the old listener and add a fresh one, so it never calls an old version.

```jsx file=src/components/Lightbox.jsx mark=1,5-12
function Lightbox({ image, position, total, onStep, onClose }) {
  // …

  // Arrow keys step through the pictures.
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'ArrowRight') onStep(1)
      if (event.key === 'ArrowLeft') onStep(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onStep])

}
```

In the JSX, the caption gets the position next to the title, and the controls get two buttons before Close:

```jsx file=src/components/Lightbox.jsx mark=1,3-8
<span>{position} of {total}</span>
// …
<button type="button" className="gallery__button gallery__button--ghost" onClick={() => onStep(-1)}>
  Previous
</button>
<button type="button" className="gallery__button gallery__button--ghost" onClick={() => onStep(1)}>
  Next
</button>
```

:::check Check
Open a picture and press the Next button, then ++→++ and ++←++: the pictures change, the counter follows, and after the twelfth comes
the first again.
:::

### A slideshow

"Play" should go on to the next picture every three seconds. `setInterval(function, ms)` calls a function again and again; it
returns an id, and `clearInterval(id)` stops it. If the stopping is forgotten, the timer lives on after the dialog closes, and
a closed gallery keeps changing a picture nobody sees. So an effect starts the timer, and **its cleanup stops it**. Add
a `playing` state and the effect to `Lightbox`:

```jsx file=src/components/Lightbox.jsx mark=1,3,6,9-13,16-18
import { useEffect, useRef, useState } from 'react'

const SLIDE_MS = 3000

// …inside Lightbox:
const [playing, setPlaying] = useState(false)

// The slideshow: while playing, go on every few seconds. The cleanup stops the timer.
useEffect(() => {
  if (!playing) return
  const id = setInterval(() => onStep(1), SLIDE_MS)
  return () => clearInterval(id)
}, [playing, onStep])

// …in the controls:
<button type="button" className="gallery__button gallery__button--ghost" onClick={() => setPlaying(!playing)}>
  {playing ? 'Pause' : 'Slideshow'}
</button>
```

The list `[playing, onStep]` has two dependencies. When `playing` becomes false, React runs the cleanup (the timer stops) and the effect then
returns at once. And `onStep` is a new function after every draw, so the timer is re-set after every change of the picture: the three
seconds count from the **last change**, also when you step by hand. That is just what a person expects.

:::check Check
Open a picture and press "Slideshow": the pictures change every three seconds, and the button says "Pause". Press it: the show
stops. Start it and close the dialog with ++Esc++: the timer is gone with it (no change happens in the background).
:::

:::mistake Common mistake
Forgetting the cleanup: the old timers pile up, and the slideshow speeds up each time you restart it. Every `setInterval`,
`addEventListener` or `setTimeout` that an effect starts needs its matching "stop" in the function the effect returns.
:::

## Advanced level {level=3}

### Your own pictures

The browser lets a page read files the user chooses, through `<input type="file">`. We do not upload anything to a server: `URL.createObjectURL(file)`
makes a temporary address for the file in the browser's memory, which `<img src>` can show. That memory is freed by
`URL.revokeObjectURL(address)`, so we call it when a picture is removed. Uploaded pictures are separate state that is added to the
ready-made ones, and they exist until the page is closed. In `App`:

```jsx file=src/App.jsx mark=2,4,6-15,17-20
// …inside App, with the other state:
const [uploads, setUploads] = useState([])

const images = [...IMAGES, ...uploads]

const addFiles = (event) => {
  const added = Array.from(event.target.files).map((file) => ({
    id: crypto.randomUUID(),
    title: file.name,
    src: URL.createObjectURL(file),
    uploaded: true,
  }))
  setUploads([...uploads, ...added])
  event.target.value = '' // so that the same file can be chosen again
}

const removeUpload = (image) => {
  URL.revokeObjectURL(image.src)
  setUploads(uploads.filter((item) => item.id !== image.id))
}
```

Everywhere in `App` that used `IMAGES` (the grid, the lightbox, `step`), use `images` now, the combined list. Then add the file field
before the grid, and a remove button to the pictures that were uploaded:

```jsx file=src/App.jsx mark=1-6,9-13
<div className="gallery__bar">
  <label className="gallery__upload">
    <span className="gallery__button gallery__button--ghost">Add your own pictures</span>
    <input type="file" accept="image/*" multiple onChange={addFiles} />
  </label>
</div>

// …in each grid item, after the picture button:
{image.uploaded && (
  <button type="button" className="gallery__remove" aria-label={`Remove: ${image.title}`} onClick={() => removeUpload(image)}>
    ×
  </button>
)}
```

`event.target.files` is a list of the chosen files, and `Array.from` makes a real array of it so that `map` works. `accept="image/*"`
lets the file chooser offer only pictures, and `multiple` allows choosing several. The invisible file field covers the pretty
label, so a click anywhere on it opens the chooser, and the keyboard still reaches it.

:::check Check
Press "Add your own pictures" and choose two photos from your computer: they join the grid, open in the lightbox, and take part in the
slideshow. The × on them removes them. Refresh the page: they are gone (they live only in memory), the ready-made ones remain.
:::

:::try Try it
Keep the uploaded pictures across a refresh: files are too big for `localStorage`, but you can read each as a data address with
`FileReader.readAsDataURL` and save those texts (small pictures only). Or add a heading above the grid that filters by title.
:::

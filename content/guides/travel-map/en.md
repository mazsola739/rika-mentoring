# What we build

A travel bucket list on a map, but not of our Earth: of **Cloudreach**, a made-up world of twelve sky islands in four regions. You keep a list of places, each one "been there" or "want to go". You click the map to pin a place, then add a note and a photo. Regions you have visited light up in color, a small statistics panel counts islands and regions, and a **share link** lets a friend open your map (without your notes and photos). We draw the whole map ourselves as an SVG, so there are no map tiles and no outside service.

:::levels
- A list of places with a status, each tied to an island. | about 1.5 hours
- The SVG map, pins placed by clicking, a note and a photo for each place. | about 2.5 hours
- Visited regions colored in, statistics and a shareable link. | about 2 hours
:::

**Helpful to know** (recommended, not required): state and refs, `localStorage`, file upload and SVG.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 42-travel-map/start https://github.com/mazsola739/rika-mentoring.git travel-map
cd travel-map
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `travel-map` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows the title "Travel Bucket List". `src/App.css` is ready (class names `trip`, `trip__map`, `trip__pin`, `trip__row`, …). Also in `src/`: `world.js` (the islands and regions), `seed.js` (five starting places), `photo.js` (`readPhoto` shrinks a chosen picture so that it can be saved) and `useLocalStorage.js`.
:::

### The world is data

Open `src/world.js`. The world is plain data. `REGIONS` has four regions with a color each. `ISLANDS` has twelve islands, each with its `region` and a centre (`cx`, `cy`) and a radius (`r`) on a sheet of `800 x 520` units. That is the same idea as **GeoJSON**, the standard text format for shapes on a map (lists of points, grouped into regions); ours is simpler, because the islands are generated as soft blobs from a centre and a radius (`blobPath`). Two helpers answer questions about the map: `islandAt(x, y)` says which island a point is on (or `null` for the sea), and `islandById` / `regionById` find one by its id.

A **place** is: `{ id, name, island, x, y, status, note, photo }`, where `island` is an island's id, `x` and `y` are a point on the sheet, and `status` is `'been'` or `'want'`.

### The list

The code here writes functions as [[arrow function|arrow functions]]: `const Name = () => { … }` does the same as `function Name() { … }`, and a body that is a single expression is returned without `return`. The form’s fields are *controlled*: each shows a state value and writes every change back to it.

`useState` keeps a value and draws the component again when it changes. `useLocalStorage` (ready in the exercise) works the same way, but also saves the value in `localStorage`, the browser’s small text store, so it survives a reload. Keep the places in it, with the seed as the first value, and add a form. At this level a new place is put at the centre of the island you pick from a list; the next level will let you click the map instead.

```jsx file=src/components/AddPlace.jsx
import { useState } from 'react'
import { ISLANDS } from '../world.js'

const AddPlace = ({ onAdd }) => {
  const [name, setName] = useState('')
  const [island, setIsland] = useState(ISLANDS[0].id)
  const [status, setStatus] = useState('want')

  const submit = (event) => {
    event.preventDefault()
    if (!name.trim()) return
    onAdd(name.trim(), island, status)
    setName('')
  }

  return (
    <form className="trip__form" onSubmit={submit}>
      <input className="trip__input" value={name} onChange={(event) => setName(event.target.value)} placeholder="New place name" aria-label="New place name" />
      <select className="trip__input trip__select" value={island} onChange={(event) => setIsland(event.target.value)} aria-label="Island">
        {ISLANDS.map((item) => (
          <option key={item.id} value={item.id}>
            {item.name}
          </option>
        ))}
      </select>
      <select className="trip__input trip__select" value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Status">
        <option value="want">Want to go</option>
        <option value="been">Been there</option>
      </select>
      <button type="submit" className="trip__button">
        Add
      </button>
    </form>
  )
}

export default AddPlace
```

```jsx file=src/App.jsx
import './App.css'
import AddPlace from './components/AddPlace.jsx'
import { SEED } from './seed.js'
import { useLocalStorage } from './useLocalStorage.js'
import { islandById } from './world.js'

const App = () => {
  const [places, setPlaces] = useLocalStorage('travel-places', SEED)

  const add = (name, islandId, status) => {
    const island = islandById(islandId)
    setPlaces([...places, { id: `p${Date.now()}`, name, island: islandId, x: island.cx, y: island.cy, status, note: '', photo: '' }])
  }
  const change = (id, changes) => setPlaces(places.map((place) => (place.id === id ? { ...place, ...changes } : place)))
  const remove = (id) => setPlaces(places.filter((place) => place.id !== id))

  return (
    <main className="trip">
      <h1 className="trip__title">Travel Bucket List</h1>
      <p className="trip__meta">Cloudreach: a made-up world of sky islands</p>
      <AddPlace onAdd={add} />
      <ul className="trip__list">
        {places.map((place) => (
          <li key={place.id} className="trip__item">
            <span className={place.status === 'been' ? 'trip__dot trip__dot--been' : 'trip__dot'} aria-hidden="true" />
            <span>
              <strong>{place.name}</strong> <span className="trip__meta">{islandById(place.island)?.name}</span>
            </span>
            <select className="trip__input trip__select" value={place.status} aria-label={`Status: ${place.name}`} onChange={(event) => change(place.id, { status: event.target.value })}>
              <option value="want">Want to go</option>
              <option value="been">Been there</option>
            </select>
            <button type="button" className="trip__icon" aria-label={`Delete: ${place.name}`} onClick={() => remove(place.id)}>
              ×
            </button>
          </li>
        ))}
      </ul>
    </main>
  )
}

export default App
```

`add`, `change` and `remove` never edit the old list: each makes a new array, and `change` makes a new object for the changed place, because React only notices a change when it gets a new value.

:::check Check
Five places with a filled dot for the ones you have been to. Add one on an island of your choice: it appears at the end and survives a reload. Change a status, delete one. The beginner level is done: commit.
:::

:::mistake Common mistake
Saving the **name** of the island instead of its id. Names can be changed or typed differently; an id (`kettle`, `lantern`) is a stable key that you look the name up from (`islandById`). Always store the key, show the label.
:::

## Intermediate level {level=2}

### Drawing the map

An SVG is a picture made of shapes with coordinates, and our world is already coordinates, so drawing it is a loop. Start `src/components/WorldMap.jsx`. The `viewBox="0 0 800 520"` says "this picture has a coordinate system of 800 by 520 units", and the browser scales it to whatever width it gets; everything inside is drawn in those units, so a pin at `x: 266, y: 74` is always at the same place on the map, however big the screen:

```jsx file=src/components/WorldMap.jsx
import { ISLANDS, MAP_H, MAP_W, blobPath, regionById } from '../world.js'

// The shapes never change, so draw their outlines once.
const PATHS = Object.fromEntries(ISLANDS.map((island, i) => [island.id, blobPath(island.cx, island.cy, island.r, i + 1)]))
const PIN = 'M0 0C-10-12-14-18-14-24a14 14 0 1 1 28 0c0 6-4 12-14 24z'

const WorldMap = ({ places, selected, onSelect }) => (
  <div className="trip__scroll">
    <svg className="trip__map" viewBox={`0 0 ${MAP_W} ${MAP_H}`} role="img" aria-label="Map of Cloudreach">
      <defs>
        <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#cfe8f3" />
          <stop offset="1" stopColor="#a9d3e6" />
        </linearGradient>
      </defs>
      <rect width={MAP_W} height={MAP_H} fill="url(#sea)" />

      {ISLANDS.map((island) => (
        <g key={island.id}>
          <path d={PATHS[island.id]} fill="#e3ebe4" stroke="#b8c6bb" strokeWidth="1.5" />
          <text x={island.cx} y={island.cy + island.r + 14} textAnchor="middle" className="trip__label">
            {island.name}
          </text>
        </g>
      ))}

      {places.map((place) => (
        <g key={place.id} transform={`translate(${place.x} ${place.y})`} className={place.id === selected ? 'trip__pin is-selected' : 'trip__pin'} role="button" tabIndex={0} aria-label={place.name} onClick={() => onSelect(place.id)} onKeyDown={(event) => (event.key === 'Enter' || event.key === ' ') && onSelect(place.id)}>
          <path d={PIN} fill={place.status === 'been' ? '#017b6b' : '#f70677'} stroke="#fff" strokeWidth="2" />
          <circle cx="0" cy="-24" r="5" fill="#fff" />
        </g>
      ))}
    </svg>
  </div>
)

export default WorldMap
```

Read the pieces. The sea is a rectangle with a **gradient** fill (`url(#sea)` points at the `linearGradient` in `defs`). Each island is a `<path>`: `blobPath` turns a centre, a radius and a seed number (so every island has its own wobble) into the path text `d`. A pin is a `<g>` (a group) moved to the place with `transform="translate(x y)"`; inside it the teardrop path and a white dot are drawn **relative to the pin's tip**, so the tip sits exactly on the point. The pin is a `role="button"` with `tabIndex={0}`, so you can Tab to it and press Enter, not only click.

In `App` hold a `selected` id and show the map above the list. Make the list rows clickable the same way (a button that selects), and add `trip__row` / `is-selected` classes from the CSS. Selecting from the list or the map is the same state.

### Click the map to pin

Now the real thing: replace the island select with **pointing**. The form changes from "add a place" to "start adding one": it only asks for the name and status, and then the page waits for a click on the map. That waiting is a small state: `pending`, either `null` or `{ name, status }`.

```jsx file=src/App.jsx
import { islandAt } from './world.js'

// …in App:
const [pending, setPending] = useState(null) // a place waiting to be pinned: { name, status }
const [hint, setHint] = useState('')

// The map was clicked at (x, y): is it on an island?
const pick = (x, y) => {
  const island = islandAt(x, y)
  if (!island) {
    setHint('That is the sea. Click an island.')
    return
  }
  const id = `p${Date.now()}`
  setPlaces([...places, { id, name: pending.name, island: island.id, x, y, status: pending.status, note: '', photo: '' }])
  setPending(null)
  setHint('')
  setSelected(id)
}
```

`AddPlace` loses its island select and its `onAdd`: on submit it calls `onStart({ name, status })`; while `pending` is set it shows "Now click an island on the map to pin it." and a Cancel button instead of the form. The last question: the map gives us a click in **screen pixels**, but `islandAt` wants **map units**. The browser can convert, because it knows how it scaled the `viewBox`. In `WorldMap` keep a ref to the `svg` (`useRef` gives a box that holds a value, here the element itself, without drawing anything again), and on a click:

```jsx file=src/components/WorldMap.jsx
import { useRef } from 'react'

// …in WorldMap (it now also gets `picking` and `onPick` as props):
const svgRef = useRef(null)

// Turn a click on the screen into a point on the map: the browser knows how the map was scaled to fit.
const click = (event) => {
  if (!picking) return
  const svg = svgRef.current
  const point = svg.createSVGPoint()
  point.x = event.clientX
  point.y = event.clientY
  const spot = point.matrixTransform(svg.getScreenCTM().inverse())
  onPick(spot.x, spot.y)
}

// …and on the <svg>: ref={svgRef} onClick={click} className={picking ? 'trip__map is-picking' : 'trip__map'}
// …on each pin's onClick, first call event.stopPropagation(), so a click on a pin is not also a click on the sea.
```

`getScreenCTM()` is the matrix that maps map units to screen pixels; its **inverse** goes the other way. That one line is the whole secret of putting things on an SVG with the mouse. In `App`, pass `picking={Boolean(pending)}` and `onPick={pick}` to the map.

### Zoom, a note and a photo

Zoom is the width: the SVG is `width: ${scale * 100}%` inside a scrolling box, and the `viewBox` keeps everything in proportion (including the click conversion, which still works at any zoom). Two buttons change a `scale` state between 1 and 2.5, in steps of 0.5.

The selected place gets a detail card (`src/components/Detail.jsx`): its island and region, a status select, a `textarea` for the note, and a photo with an upload and a remove button, all through `change(id, { … })`. The photo uses `readPhoto(file)` from `photo.js`, which gives back a small copy of the picture as text, so it can be saved with the place; the note is saved on every keystroke, because each change updates `places`. A "Delete place" button closes the card by also clearing `selected`.

:::check Check
The map shows twelve islands with their names and five pins, green for been and pink for want. Click a pin or a row: both highlight. Type a name and press "Add", then click an island: a pin appears right where you clicked, and the card opens. Click the sea: the hint says it is the sea, and nothing is added. Zoom in and click again: the pin still lands under the pointer. Write a note, add a photo, reload: all saved. The intermediate level is done: commit.
:::

:::mistake Common mistake
Using `event.offsetX` and `event.offsetY` as the position. Those are screen pixels inside the element, and they stop matching the picture the moment the SVG is scaled or zoomed. Convert with `getScreenCTM().inverse()` and the coordinates are always map units.
:::

## Advanced level {level=3}

### Light up the visited regions

Which regions have you visited? **Calculate** it, never store it: a region is visited when at least one place with the status "been" is on one of its islands. That also gives us the statistics. `src/stats.js`:

```js file=src/stats.js
import { ISLANDS, REGIONS, islandById } from './world.js'

// Everything here is calculated from the list of places. Nothing is stored twice.
export const stats = (places) => {
  const been = places.filter((place) => place.status === 'been')
  const islands = new Set(been.map((place) => place.island))
  const regions = new Set([...islands].map((id) => islandById(id)?.region))
  return {
    been: been.length,
    want: places.length - been.length,
    islandIds: islands,
    regionIds: regions,
    islands: islands.size,
    regions: regions.size,
    islandsTotal: ISLANDS.length,
    regionsTotal: REGIONS.length,
  }
}
```

A `Set` keeps each id once, so two places on the same island count one island. The map receives it as a `summary` prop (`const summary = stats(places)` in `App`), and each island decides its own look: a visited region gets its **region color**, the others stay a pale grey-green, and an island you have actually been to gets a darker outline:

```jsx file=src/components/WorldMap.jsx
{ISLANDS.map((island) => {
  const region = regionById(island.region)
  const regionSeen = summary.regionIds.has(region.id)
  const islandSeen = summary.islandIds.has(island.id)
  return (
    <g key={island.id}>
      <path d={PATHS[island.id]} fill={regionSeen ? region.color : '#e3ebe4'} stroke={islandSeen ? '#1c2333' : '#b8c6bb'} strokeWidth={islandSeen ? 2.5 : 1.5} />
      {/* …the label as before */}
    </g>
  )
})}
```

The same `summary` fills a small statistics card, `src/components/Summary.jsx`: islands visited out of twelve, regions out of four, and the two counts of places. Because it is all derived, changing one place's status to "been" lights up its whole region at once, and changing it back dims it again.

### A shareable map

A link that holds the map: the places packed into the part of the address after the `#` (the **hash**). A page can read it, and a server never even receives it. `src/share.js`:

```js file=src/share.js
// A shareable map: the places (name, spot, status) packed into the link's #hash. Notes and photos stay private.
export const encodeShare = (places) => {
  const short = places.map((place) => [place.name, place.island, Math.round(place.x), Math.round(place.y), place.status === 'been' ? 1 : 0])
  return btoa(encodeURIComponent(JSON.stringify(short))) // encodeURIComponent first: btoa cannot take letters like é or ő
}

export const decodeShare = (hash) => {
  const match = /^#map=(.+)$/.exec(hash)
  if (!match) return null
  try {
    return JSON.parse(decodeURIComponent(atob(match[1]))).map(([name, island, x, y, been], i) => ({ id: `s${i}`, name, island, x, y, status: been ? 'been' : 'want', note: '', photo: '' }))
  } catch {
    return null
  }
}

export const shareUrl = (places) => `${location.origin}${location.pathname}${location.search}#map=${encodeShare(places)}`
```

The places go into short lists (an array of arrays is much shorter as text than an array of objects), then into JSON text, then into `btoa`, which makes a link-safe text of letters and digits (`atob` is the way back). The notes and photos are left out on purpose, both to keep the link short and because they are yours. Decoding is wrapped in `try`, because anybody can type nonsense after the `#`.

In `App`, opening such a link shows a **read-only** copy. The visible places are the shared ones if there are any, else yours:

```jsx file=src/App.jsx
import { decodeShare } from './share.js'

// …in App:
const [shared, setShared] = useState(() => decodeShare(location.hash)) // a map somebody sent us, or null
const places = shared ?? mine // rename your saved list from `places` to `mine` first

const leaveShared = () => {
  history.replaceState(null, '', location.pathname + location.search)
  setShared(null)
  setSelected(null)
}
```

Hide the add form and show a banner with a "Back to my own map" button (calling `leaveShared`) while `shared` is set; pass `readOnly={Boolean(shared)}` to `Detail`, which hides the editing controls. In the `Summary` card, show `shareUrl(places)` in a read-only text field (select it all on focus), and a "Copy link" button that calls `navigator.clipboard.writeText(url)` inside `try`: the clipboard may be blocked, and then you can still select the text by hand.

:::check Check
The map's visited regions are colored: with the seed, Northern Drift and Amber Reach (a green and a gold area), the others pale. Change "Lantern festival" to "been": the Southern Lanterns light up in coral, the statistics go to 3 of 12 islands and 3 of 4 regions. Copy the link, open it in a private window: the same pins appear, no editing, and a banner. The lesson is done: commit.
:::

:::try Try it
Draw a dashed line between the places you have been to, in the order of their ids, as an SVG `path`; or add a "region summary" row that lists how many places each region has. A real map with streets, search and a satellite view would use a library and map tiles from a server; here our own picture gives you the part you actually learn from, which is how coordinates, clicks and data fit together.
:::

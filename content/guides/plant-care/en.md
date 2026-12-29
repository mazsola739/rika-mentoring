# What we build

A little home for your houseplants: each one has a name and a photo, a **watering rhythm** (every 3 days, every 2 weeks), and a
card that tells you when it is **thirsty**. A button records the watering in a log, and the browser can remind you. The new
ideas are logic that depends on **time** (how many days ago was it?), **picking a picture file** from the computer and
shrinking it, and saving it all in the browser.

:::levels
- A grid of plants with a name and a photo you pick from your computer. | about 1.5 hours
- A watering rhythm, an "I'm thirsty!" mark, a water button and a watering log. | about 2 hours
- Plant types with care tips, and a notification for thirsty plants. | about 1 hour
:::

**Helpful to know beforehand** (recommended, not required): components, state, lists, forms, dates and `localStorage`.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 29-plant-care/start https://github.com/mazsola739/rika-mentoring.git plant-care
cd plant-care
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `plant-care` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows the title "Plant Care Tracker". `src/App.css` is ready (class names `plants`, `plants__grid`,
`plants__plant`, …). The exercise has `src/useLocalStorage.js` (a ready hook: like `useState`, but the value stays in the browser) and `src/plantTypes.js`
(care data, used at the advanced level).
:::

### Picking a photo

An `<input type="file">` lets the user choose a file; its `onChange` gives the file in `event.target.files[0]`. To show a
picture we need it as text the `<img>` understands, a **data URL** (`data:image/jpeg;base64,…`), and a phone photo can be
many megabytes, far more than `localStorage` takes. So we shrink it first: draw it on a small **canvas** and read it back as a
JPEG. Create `src/photo.js`:

```js file=src/photo.js
// Reads a picture file and shrinks it to at most 240 px, as a small JPEG text (a data URL), so it fits in localStorage.
export const readPhoto = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = reject
    reader.onload = () => {
      const image = new Image()
      image.onerror = reject
      image.onload = () => {
        const scale = Math.min(1, 240 / Math.max(image.width, image.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(image.width * scale)
        canvas.height = Math.round(image.height * scale)
        canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.8))
      }
      image.src = reader.result
    }
    reader.readAsDataURL(file)
  })
```

Reading a file takes time, so the function returns a **Promise**: the caller can `await` it. The `FileReader` turns the file into
a data URL, the `Image` loads it so we know its size, and the canvas draws it smaller (`scale` is at most 1: a small picture is
not enlarged). `toDataURL('image/jpeg', 0.8)` gives the result at 80 % quality.

### The form

The form has a name and the file input. Components here are written as arrow functions (`const PlantForm = (…) => { … }`, the same job as `function PlantForm(…) { … }`); they remember their fields in **state** (`useState`, a change redraws them), and `onAdd` is a **prop**, a function the parent passes in. Create `src/components/PlantForm.jsx`:

```jsx file=src/components/PlantForm.jsx
import { useState } from 'react'
import { readPhoto } from '../photo.js'

const PlantForm = ({ onAdd }) => {
  const [name, setName] = useState('')
  const [photo, setPhoto] = useState(null)

  const choosePhoto = async (event) => {
    const file = event.target.files[0]
    setPhoto(file ? await readPhoto(file) : null)
  }

  const submit = (event) => {
    event.preventDefault()
    if (name.trim() === '') return
    onAdd({ name: name.trim(), photo })
    setName('')
    setPhoto(null)
    event.target.reset()
  }

  return (
    <form className="plants__form" onSubmit={submit}>
      <input className="plants__input" value={name} onChange={(event) => setName(event.target.value)} placeholder="Plant name" aria-label="Plant name" />
      <input className="plants__file" type="file" accept="image/*" onChange={choosePhoto} aria-label="Photo" />
      <button type="submit" className="plants__button">
        Add
      </button>
    </form>
  )
}

export default PlantForm
```

A file input cannot be a [[controlled input|controlled]] one (a page may not set which file is chosen), so the form keeps only the
finished `photo` and, after adding, empties the field with `event.target.reset()`. `accept="image/*"` lets the file dialog
show only pictures. Without a photo, `photo` is `null`.

### A plant without a photo

Not every plant has a photo yet, so a drawing takes its place: a leaf as an [[SVG]]. Create `src/components/Leaf.jsx`:

```jsx file=src/components/Leaf.jsx
const Leaf = () => (
  <svg className="plants__photo" viewBox="0 0 100 100" role="img" aria-hidden="true">
    <rect width="100" height="100" fill="#e8f5ec" />
    <path d="M50 82 C50 82 20 66 24 38 C26 24 40 16 50 14 C60 16 74 24 76 38 C80 66 50 82 50 82 Z" fill="#017b6b" />
    <path d="M50 78 V30" stroke="#e8f5ec" strokeWidth="3" strokeLinecap="round" />
  </svg>
)

export default Leaf
```

A component that is only a picture needs no `return` and no braces: the arrow function's body is the parentheses, and its value
is the JSX. In `App`, the plants are saved with `useLocalStorage`, and shown as cards (the `key` on each card is a unique id that lets React tell them apart):

```jsx file=src/App.jsx
import './App.css'
import Leaf from './components/Leaf.jsx'
import PlantForm from './components/PlantForm.jsx'
import { useLocalStorage } from './useLocalStorage.js'

const App = () => {
  const [plants, setPlants] = useLocalStorage('plants', [])

  const addPlant = (plant) => setPlants([...plants, { id: crypto.randomUUID(), ...plant }])
  const removePlant = (id) => setPlants(plants.filter((plant) => plant.id !== id))

  return (
    <main className="plants">
      <h1 className="plants__title">Plant Care Tracker</h1>
      <PlantForm onAdd={addPlant} />

      {plants.length === 0 ? (
        <p className="plants__empty">No plants yet. Add one with a photo!</p>
      ) : (
        <ul className="plants__grid">
          {plants.map((plant) => (
            <li key={plant.id} className="plants__plant">
              {plant.photo ? <img className="plants__photo" src={plant.photo} alt={plant.name} /> : <Leaf />}
              <span className="plants__name">
                {plant.name}
                <button type="button" className="plants__icon" aria-label={`Delete: ${plant.name}`} onClick={() => removePlant(plant.id)}>
                  ×
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}

export default App
```

:::check Check
Add "Fern" without a photo: a card with a green leaf appears. Add "Basil" and choose a picture: it shows as the card's photo. Refresh:
both are still there, with the photo. The beginner level is done: commit it.
:::

:::mistake Common mistake
Saving the original photo data in `localStorage`. It holds only about 5 MB for the whole site, and one phone photo fills it: the
save fails with an error. That is why `readPhoto` shrinks the picture first.
:::

## Intermediate level {level=2}

### A watering rhythm

A plant needs two more facts: `every` (water it every N days) and `last` (the date of the last watering, as `'2026-03-14'`). The
second one is set when the plant is added. Two small date helpers go to `src/dates.js`:

```js file=src/dates.js
// Today as "2026-03-14" in the local time zone (the Swedish format happens to be year-month-day).
export const today = () => new Date().toLocaleDateString('sv-SE')

// How many whole days ago was that date?
export const daysSince = (isoDate) => {
  const then = new Date(`${isoDate}T00:00:00`)
  const now = new Date(`${today()}T00:00:00`)
  return Math.round((now - then) / 86400000)
}
```

Both dates are taken at midnight, so the difference is always a whole number of days (`Math.round` guards against the hour that
changes with summer time). The form gets a number field, and `App` fills in `last`:

```jsx file=src/components/PlantForm.jsx
// …inside PlantForm, with the other states:
const [every, setEvery] = useState(7)

// …in submit:
onAdd({ name: name.trim(), every: Number(every) || 7, photo })

// …in the form, before the file input:
<input className="plants__input plants__days" type="number" min="1" value={every} onChange={(event) => setEvery(event.target.value)} aria-label="Water every (days)" title="Water every (days)" />
```

```jsx file=src/App.jsx
import { today } from './dates.js'

// …inside App, instead of the old addPlant line:
const addPlant = (plant) => setPlants([...plants, { id: crypto.randomUUID(), last: today(), ...plant }])
```

### The "I'm thirsty!" card

A plant is thirsty when the days since the last watering reach its rhythm. This is **derived**: nothing says "thirsty" in the
saved data, it is calculated from `last` and `every` every time, so tomorrow the same data gives a new answer. We move the card into
its own component, `src/components/PlantCard.jsx`, with the status and a button that reports the watering up:

```jsx file=src/components/PlantCard.jsx
import { daysSince } from '../dates.js'
import Leaf from './Leaf.jsx'

const PlantCard = ({ plant, onWater, onRemove }) => {
  const since = daysSince(plant.last)
  const thirsty = since >= plant.every

  return (
    <li className={thirsty ? 'plants__plant is-thirsty' : 'plants__plant'}>
      {plant.photo ? <img className="plants__photo" src={plant.photo} alt={plant.name} /> : <Leaf />}
      <span className="plants__name">
        {plant.name}
        <button type="button" className="plants__icon" aria-label={`Delete: ${plant.name}`} onClick={onRemove}>
          ×
        </button>
      </span>
      <span className={thirsty ? 'plants__status is-thirsty' : 'plants__status'}>
        {thirsty ? "I'm thirsty!" : `watered ${since} days ago · in ${plant.every - since} days`}
      </span>
      <button type="button" className="plants__button" onClick={onWater}>
        Water it
      </button>
    </li>
  )
}

export default PlantCard
```

In `App`, the list uses the card, and watering sets `last` to today (`map` returns a new list in which only that one plant is changed):

```jsx file=src/App.jsx
import PlantCard from './components/PlantCard.jsx'

const waterPlant = (plant) => setPlants(plants.map((item) => (item.id === plant.id ? { ...item, last: today() } : item)))

// …in the list:
{plants.map((plant) => (
  <PlantCard key={plant.id} plant={plant} onWater={() => waterPlant(plant)} onRemove={() => removePlant(plant.id)} />
))}
```

:::check Check
Add a plant with "every 1 day": it is not thirsty today. To see a thirsty one without waiting, open the developer tools
(++F12++) → **Application** → **Local Storage**, edit `plants`, and set a plant's `last` to an old date, then reload the page (++F5++): the card turns blue
with "I'm thirsty!". Click "Water it": the card goes back to normal.
:::

:::mistake Common mistake
Plants added at the beginner level have no `every` or `last` yet, so their card says `NaN`. Remove them with × and add them again.
:::

### The watering log

Every watering is also written into a log: who and when, the newest first, only the last 20. The log is its own saved list:

```jsx file=src/App.jsx
// …inside App (`waterPlant` replaces the old one):
const [log, setLog] = useLocalStorage('plant-log', [])

const waterPlant = (plant) => {
  setPlants(plants.map((item) => (item.id === plant.id ? { ...item, last: today() } : item)))
  setLog([{ id: crypto.randomUUID(), name: plant.name, date: today() }, ...log].slice(0, 20))
}

// …in the JSX, at the end:
<section className="plants__card">
  <h2 className="plants__heading">Watering log</h2>
  {log.length === 0 ? (
    <p className="plants__tip">You have not watered anything yet.</p>
  ) : (
    <ul className="plants__log">
      {log.map((entry) => (
        <li key={entry.id}>
          {entry.date}: {entry.name}
        </li>
      ))}
    </ul>
  )}
</section>
```

The log stores the plant's **name** at the time, not a link to the plant, so deleting a plant does not break old lines. `slice(0, 20)`
keeps the first twenty, so the list never grows forever.

:::check Check
Water two plants: two lines appear at the top of the log, the newest first. Refresh: the log and the plants stay. The
intermediate level is done: commit it.
:::

## Advanced level {level=3}

### Plant types with care data

A fern and a cactus do not drink the same. `src/plantTypes.js` holds, for six plants, the watering rhythm and a tip. The form gets a
select; choosing a type fills in the rhythm (but you can still change it):

```jsx file=src/components/PlantForm.jsx
import { plantTypes } from '../plantTypes.js'

// …inside PlantForm:
const [type, setType] = useState('custom')

const chooseType = (value) => {
  setType(value)
  if (value !== 'custom') setEvery(plantTypes[value].every)
}

// …in submit: onAdd({ name: name.trim(), type, every: Number(every) || 7, photo })

// …in the form, after the name input:
<select className="plants__select" value={type} onChange={(event) => chooseType(event.target.value)} aria-label="Type">
  <option value="custom">Other</option>
  {Object.keys(plantTypes).map((key) => (
    <option key={key} value={key}>
      {plantTypes[key].name}
    </option>
  ))}
</select>
```

`Object.keys` gives the keys (`cactus`, `fern`, …) to loop over, and each key finds its entry in `plantTypes`. In the card, show the
tip when the plant has a known type:

```jsx file=src/components/PlantCard.jsx
import { plantTypes } from '../plantTypes.js'

// …in the JSX, under the status <span>:
{plantTypes[plant.type] && <p className="plants__tip">{plantTypes[plant.type].tip}</p>}
```

### A reminder for thirsty plants

The browser can show a small notification of the operating system, but only after a click that asks for permission. First, the
list of thirsty plants in `App`, then the button and an effect that fires once when reminders get switched on. (`useEffect` is code that runs after the component is drawn, again when the listed values change.)

```jsx file=src/App.jsx
import { useEffect, useState } from 'react'
// …this line replaces the old `import { today } …`:
import { daysSince, today } from './dates.js'

// …inside App:
const [remind, setRemind] = useState(false)
const thirsty = plants.filter((plant) => daysSince(plant.last) >= plant.every)

const askForReminders = async () => {
  if (!('Notification' in window)) return
  if ((await Notification.requestPermission()) === 'granted') setRemind(true)
}

useEffect(() => {
  if (remind && thirsty.length > 0) new Notification('Thirsty plants', { body: thirsty.map((plant) => plant.name).join(', ') })
}, [remind])

// …in the JSX, under the list:
<button type="button" className="plants__button plants__button--ghost" onClick={askForReminders} disabled={remind}>
  {remind ? 'Reminders are on' : 'Remind me'}
</button>
```

:::check Check
Make one plant thirsty (edit its `last` as before) and click "Remind me": allow it, and a notification names the plant. With a
browser that has no notifications, nothing happens and nothing breaks: the `'Notification' in window` check protects it.
The lesson is done: commit it.
:::

:::try Try it
Sort the cards so that the thirsty ones come first (copy the array, then `sort`). Or make the page **installable**: a PWA (progressive web
app) needs a `manifest.webmanifest` file with a name and icons, linked from `index.html`, and a small service worker. Search for
"PWA manifest" and try the manifest alone first: browsers then offer "Install app".
:::

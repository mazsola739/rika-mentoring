# What we build

A wardrobe on the screen: you add every piece of clothing with a photo, a category, a colour, a season and an occasion, filter them by several
things at once, put them together into **outfits**, and ask the app "what should I wear today?". The answer depends on the **weather**, which the app asks from
a (pretend) weather service. The new skills are handling a **photo upload**, filtering by **several criteria at the same time**, joining data from two lists, and
generating a combination from rules.

:::levels
- Add clothes with a photo and a category, and see them in a grid. | about 1.5 hours
- Colour, season and occasion, filters that work together, and saved outfits. | about 2 hours
- A "what should I wear today?" idea from the weather, and a wear count for each piece. | about 2 hours
:::

**Helpful to know (recommended, not required):** components, state, forms, `useEffect`, fetching data, `localStorage`, file inputs. Each is explained briefly where it appears.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 34-wardrobe/start https://github.com/mazsola739/rika-mentoring.git wardrobe
cd wardrobe
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `wardrobe` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows the title "Digital Wardrobe". `src/App.css` is ready (class names `wardrobe`, `wardrobe__grid`, `wardrobe__piece`, …). The exercise
also holds small ready-made files: `src/options.js` (the lists of categories, colours with their shade, seasons and occasions), `src/photo.js` (`readPhoto`, the
which shrinks a chosen picture so that it fits in the browser’s storage), `src/sample.js` (a few pieces without photos), `src/fakeApi.js` (the pretend server of the course, used at the advanced level) and
`src/useLocalStorage.js`.
:::

### A picture for every piece

A piece has a photo, or it does not. Without one, the app draws a square in the piece's colour with the first letter of its category. `Picture` is a small component for both
cases, which the grid and the outfits will both use. Create `src/components/Piece.jsx`:

```jsx file=src/components/Piece.jsx
import { COLORS } from '../options.js'

// The picture of a piece: its photo, or a coloured square with the first letter of its category.
export const Picture = ({ item }) =>
  item.photo ? (
    <img className="wardrobe__picture" src={item.photo} alt={item.name} />
  ) : (
    <svg className="wardrobe__picture" viewBox="0 0 100 100" role="img" aria-label={item.name}>
      <rect width="100" height="100" fill={COLORS[item.color]} />
      <text x="50" y="52" fill="#fff" fillOpacity="0.85" fontSize="44" fontWeight="700" textAnchor="middle" dominantBaseline="middle">
        {item.category.charAt(0).toUpperCase()}
      </text>
    </svg>
  )
```

A file can have **more than one named export** (`export const Picture`), and the importer takes it in braces: `import { Picture } from './Piece.jsx'`. `COLORS[item.color]` looks the shade up
by the colour's name (`'blue'` becomes `'#013e8e'`). `({ item }) => …` is a component written as an arrow function, and `item` is a [[prop]], a value the parent passes in.

### The form

One piece is one [[object]], so the form keeps **one object** in state instead of a state per field, and a small helper `set(field)` makes the handler for each field. This scales to many fields
without a new `useState` each time. For now: a name, a category and a photo. Create `src/components/ItemForm.jsx`:

```jsx file=src/components/ItemForm.jsx
import { useState } from 'react'
import { CATEGORIES } from '../options.js'
import { readPhoto } from '../photo.js'

const ItemForm = ({ onAdd }) => {
  const [item, setItem] = useState({ name: '', category: 'top', color: 'black', photo: null })
  const set = (field) => (value) => setItem({ ...item, [field]: value })

  const submit = (event) => {
    event.preventDefault()
    if (item.name.trim() === '') return
    onAdd({ ...item, name: item.name.trim() })
    setItem({ ...item, name: '', photo: null })
    event.target.reset()
  }

  return (
    <form className="wardrobe__form" onSubmit={submit}>
      <input className="wardrobe__input" value={item.name} onChange={(event) => set('name')(event.target.value)} placeholder="Name of the piece" aria-label="Name of the piece" />
      <select className="wardrobe__select" value={item.category} onChange={(event) => set('category')(event.target.value)} aria-label="Category">
        {CATEGORIES.map((name) => (
          <option key={name} value={name}>
            {name}
          </option>
        ))}
      </select>
      <input
        className="wardrobe__file"
        type="file"
        accept="image/*"
        aria-label="Photo"
        onChange={async (event) => set('photo')(event.target.files[0] ? await readPhoto(event.target.files[0]) : null)}
      />
      <button type="submit" className="wardrobe__button">
        Add
      </button>
    </form>
  )
}

export default ItemForm
```

`set('name')` is a function that returns a function: call it with a field name, and you get a handler that sets just that field. The `[field]` in brackets is a **computed key**: the value of `field` becomes the name of the property.
The state comes from `useState` (a value React remembers; setting it draws again), and each input shows its value from it (a controlled input). `await readPhoto(…)` waits until the picture has been read. After adding, the form keeps the chosen category and colour (handy when you add three tops in a row) and clears only the name and the photo.
`useLocalStorage`, ready in `src/useLocalStorage.js`, works like `useState`, but also keeps the value in the browser’s `localStorage`. Now `App`, which keeps the pieces saved in the browser:

```jsx file=src/App.jsx
import './App.css'
import ItemForm from './components/ItemForm.jsx'
import { Picture } from './components/Piece.jsx'
import { useLocalStorage } from './useLocalStorage.js'

const App = () => {
  const [items, setItems] = useLocalStorage('wardrobe-items', [])

  return (
    <main className="wardrobe">
      <h1 className="wardrobe__title">Digital Wardrobe</h1>
      <ItemForm onAdd={(item) => setItems([...items, { id: crypto.randomUUID(), ...item }])} />

      {items.length === 0 ? (
        <p className="wardrobe__empty">The wardrobe is empty. Add a piece!</p>
      ) : (
        <ul className="wardrobe__grid">
          {items.map((item) => (
            <li key={item.id} className="wardrobe__piece">
              <Picture item={item} />
              <span className="wardrobe__label">
                {item.name}
                <button type="button" className="wardrobe__icon" aria-label={`Delete: ${item.name}`} onClick={() => setItems(items.filter((other) => other.id !== item.id))}>
                  ×
                </button>
              </span>
              <span className="wardrobe__meta">{item.category}</span>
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
Add "Red sneakers" as shoes, without a photo: a square with an "S" appears (black for now: the colour select comes next). Add a piece with a photo from your computer: it shows as the picture. Refresh: all
pieces, photos included, are still there. The beginner level is done: commit it.
:::

## Intermediate level {level=2}

### Colour, season and occasion

Three more facts per piece, three more selects. The form grows by adding fields to the starting object and one more select per field; the choices come from `options.js`. To avoid
writing the same `<select>` four times, make a small component at the top of `ItemForm.jsx`:

```jsx file=src/components/ItemForm.jsx
import { CATEGORIES, COLORS, OCCASIONS, SEASONS } from '../options.js'

const Choice = ({ label, value, onChange, options }) => (
  <select className="wardrobe__select" value={value} onChange={(event) => onChange(event.target.value)} aria-label={label} title={label}>
    {options.map((option) => (
      <option key={option} value={option}>
        {option}
      </option>
    ))}
  </select>
)

// …the starting object grows:
const [item, setItem] = useState({ name: '', category: 'top', color: 'black', season: 'all', occasion: 'casual', photo: null })

// …in the form, instead of the category select:
<Choice label="Category" value={item.category} onChange={set('category')} options={CATEGORIES} />
<Choice label="Colour" value={item.color} onChange={set('color')} options={Object.keys(COLORS)} />
<Choice label="Season" value={item.season} onChange={set('season')} options={SEASONS} />
<Choice label="Occasion" value={item.occasion} onChange={set('occasion')} options={OCCASIONS} />
```

Show the details under each piece in the grid, instead of just the category: `{item.category} · {item.color} · {item.occasion}`.

### Filters that work together

Three selects, "any" by default, narrow the grid. A piece is shown when it matches **every** filter that is set: for each filter, `!filter.color || item.color === filter.color` reads "this
filter is off, or the piece matches". The three joined with `&&` make the multi-criteria search. The filters are one state object again:

```jsx file=src/App.jsx
import { useState } from 'react'
import { COLORS, OCCASIONS, SEASONS } from './options.js'

// …inside App:
const [filter, setFilter] = useState({ color: '', season: '', occasion: '' })

const visible = items.filter(
  (item) => (!filter.color || item.color === filter.color) && (!filter.season || item.season === filter.season) && (!filter.occasion || item.occasion === filter.occasion),
)

const filterSelect = (field, options) => (
  <select className="wardrobe__select" value={filter[field]} onChange={(event) => setFilter({ ...filter, [field]: event.target.value })} aria-label={field}>
    <option value="">{field}: any</option>
    {options.map((option) => (
      <option key={option} value={option}>
        {option}
      </option>
    ))}
  </select>
)

// …in the JSX, between the form and the grid:
<div className="wardrobe__filters">
  {filterSelect('color', Object.keys(COLORS))}
  {filterSelect('season', SEASONS)}
  {filterSelect('occasion', OCCASIONS)}
</div>
{items.length > 0 && visible.length === 0 && <p className="wardrobe__empty">Nothing matches.</p>}

// …in the grid, this replaces the items.map( line:
// {visible.map((item) => (
```

`filterSelect` is not a component but a plain function that **returns JSX**, called right in the markup: handy for a little repetition that needs no state of its own. The grid maps `visible`, with a
second empty message for "nothing matches" (`visible.length === 0` while `items.length > 0`). Add the examples button too: `sampleItems` from `src/sample.js` fills the wardrobe with eight pieces:

```jsx file=src/App.jsx
import { sampleItems } from './sample.js'

// …in the JSX, inside the wardrobe__filters div, after the three selects:
<button type="button" className="wardrobe__button wardrobe__button--ghost" onClick={() => setItems([...items, ...sampleItems.map((item) => ({ id: crypto.randomUUID(), ...item }))])}>
  Load examples
</button>
```

:::check Check
Load the examples. Choose colour "blue": two pieces. Add season "warm": both stay, because both are for warm weather. Add occasion "work": none, and the "Nothing matches" line shows. Set the filters back to "any": every piece returns.
:::

### Outfits

An outfit is a name and the **ids** of its pieces (not copies of them): if a piece is deleted, the outfit simply shows one piece less, and the picture of a piece is always the current one. The builder has a
select for each part (each lists only the pieces of its category), a name field and a save button. Create `src/components/Outfits.jsx`:

```jsx file=src/components/Outfits.jsx
import { useState } from 'react'
import { Picture } from './Piece.jsx'

const SLOTS = ['top', 'bottom', 'shoes', 'outer']

const Outfits = ({ items, outfits, onSave, onRemove }) => {
  const [picked, setPicked] = useState({})
  const [name, setName] = useState('')
  const ids = SLOTS.map((slot) => picked[slot]).filter(Boolean)

  const save = (event) => {
    event.preventDefault()
    if (ids.length === 0 || name.trim() === '') return
    onSave({ name: name.trim(), ids })
    setPicked({})
    setName('')
  }

  return (
    <section className="wardrobe__card">
      <h2 className="wardrobe__heading">Outfits</h2>
      <form className="wardrobe__form" onSubmit={save}>
        {SLOTS.map((slot) => (
          <select key={slot} className="wardrobe__select" value={picked[slot] ?? ''} onChange={(event) => setPicked({ ...picked, [slot]: event.target.value })} aria-label={slot}>
            <option value="">{slot}: choose</option>
            {items
              .filter((item) => item.category === slot)
              .map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
          </select>
        ))}
        <input className="wardrobe__input" value={name} onChange={(event) => setName(event.target.value)} placeholder="Name of the outfit" aria-label="Name of the outfit" />
        <button type="submit" className="wardrobe__button">
          Save outfit
        </button>
      </form>
      {outfits.length === 0 ? (
        <p className="wardrobe__meta">No saved outfits yet.</p>
      ) : (
        <ul className="wardrobe__outfits">
          {outfits.map((outfit) => (
            <li key={outfit.id} className="wardrobe__item">
              <span className="wardrobe__outfit">
                {outfit.ids.map((id) => items.find((item) => item.id === id)).filter(Boolean).map((item) => <Picture key={item.id} item={item} />)}
              </span>
              <strong style={{ flex: 1 }}>{outfit.name}</strong>
              <button type="button" className="wardrobe__icon" aria-label={`Delete: ${outfit.name}`} onClick={() => onRemove(outfit.id)}>
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default Outfits
```

`picked` is an object like `{ top: 'id-1', shoes: 'id-7' }`. `SLOTS.map((slot) => picked[slot]).filter(Boolean)` collects the chosen ids and throws away the empty slots. To show an outfit the ids are turned back into pieces
with `find`, and `filter(Boolean)` drops the ones that have been deleted since. In `App`, the outfits are saved too:

```jsx file=src/App.jsx
import Outfits from './components/Outfits.jsx'

const [outfits, setOutfits] = useLocalStorage('wardrobe-outfits', [])

// …in the JSX, at the end:
<Outfits items={items} outfits={outfits} onSave={(outfit) => setOutfits([...outfits, { id: crypto.randomUUID(), ...outfit }])} onRemove={(id) => setOutfits(outfits.filter((outfit) => outfit.id !== id))} />
```

:::check Check
With the examples loaded, pick the striped tee, the denim shorts and the sneakers, name the outfit "Summer walk", save: three little pictures and the name. Delete the sneakers from the wardrobe: the outfit now
shows two. The intermediate level is done: commit it.
:::

## Advanced level {level=3}

### Asking for the weather

The pretend server of the course (`src/fakeApi.js`) knows the weather of six cities: `fakeFetch('/api/weather?city=Oslo')` works exactly like `fetch`, and answers
`{ city, current: { temp, sky, humidity, wind }, forecast: [...] }`. The idea component loads it in an effect whenever the city changes, with an `ignore` flag that the effect’s cleanup sets, so that a slow
answer of an old city never overwrites a newer one. (An effect, `useEffect`, runs after the component is drawn, and again when `city` changes. `fetch` asks a server for data that arrives later: `.then` runs when it is there.) Create `src/components/TodayIdea.jsx`, first the loading:

```jsx file=src/components/TodayIdea.jsx
import { useEffect, useState } from 'react'
import { fakeFetch } from '../fakeApi.js'

const CITIES = ['Budapest', 'London', 'Tokyo', 'New York', 'Sydney', 'Oslo']

const TodayIdea = ({ items, onWear }) => {
  const [city, setCity] = useState('Budapest')
  const [weather, setWeather] = useState(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    let ignore = false
    setWeather(null)
    setError(false)
    fakeFetch(`/api/weather?city=${encodeURIComponent(city)}`)
      .then((res) => res.json())
      .then((data) => !ignore && setWeather(data))
      .catch(() => !ignore && setError(true))
    return () => {
      ignore = true
    }
  }, [city])

  // …the idea comes next
}
```

### The rules of an idea

The suggestion is a **pure function** in its own file, so it is easy to read and to change. The rules: from the temperature, which seasons suit (warm pieces above 18 °C, cold ones at 10 °C or below, anything between); a coat when
it is under 14 °C or the sky is rainy, snowy or windy; then, for every part, one **random** matching piece. If a part has no matching piece at all, there is no idea (`null`). Create `src/suggest.js`:

```js file=src/suggest.js
const pick = (list) => list[Math.floor(Math.random() * list.length)]

// Which seasons suit this weather?
const seasonsFor = (temp) => (temp >= 18 ? ['warm', 'all'] : temp <= 10 ? ['cold', 'all'] : ['all', 'warm', 'cold'])

// An outfit for the weather: one random matching piece for every part, a coat when it is cold, wet or windy.
// Returns null when a part is missing from the wardrobe.
export const suggest = (items, weather) => {
  const { temp, sky } = weather.current
  const seasons = seasonsFor(temp)
  const needsCoat = temp < 14 || sky === 'rain' || sky === 'snow' || sky === 'windy'
  const parts = needsCoat ? ['top', 'bottom', 'shoes', 'outer'] : ['top', 'bottom', 'shoes']
  const chosen = parts.map((category) => pick(items.filter((item) => item.category === category && seasons.includes(item.season))))
  return chosen.includes(undefined) ? null : chosen
}
```

`pick` of an empty list gives `undefined`, and `chosen.includes(undefined)` is how we notice that a part is missing. Now finish `TodayIdea`: the idea is state, made again whenever the weather or the wardrobe changes, and a button
asks for **another** one (the randomness makes a different answer each time):

```jsx file=src/components/TodayIdea.jsx
import { useEffect, useState } from 'react'
import { fakeFetch } from '../fakeApi.js'
import { suggest } from '../suggest.js'
import { Picture } from './Piece.jsx'

const CITIES = ['Budapest', 'London', 'Tokyo', 'New York', 'Sydney', 'Oslo']

const TodayIdea = ({ items, onWear }) => {
  const [city, setCity] = useState('Budapest')
  const [weather, setWeather] = useState(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    let ignore = false
    setWeather(null)
    setError(false)
    fakeFetch(`/api/weather?city=${encodeURIComponent(city)}`)
      .then((res) => res.json())
      .then((data) => !ignore && setWeather(data))
      .catch(() => !ignore && setError(true))
    return () => {
      ignore = true
    }
  }, [city])

  const [idea, setIdea] = useState(null)

  useEffect(() => {
    setIdea(weather ? suggest(items, weather) : null)
  }, [weather, items])

  return (
    <section className="wardrobe__card">
      <h2 className="wardrobe__heading">What should I wear today?</h2>
      <div className="wardrobe__idea-bar">
        <select className="wardrobe__select" value={city} onChange={(event) => setCity(event.target.value)} aria-label="City">
          {CITIES.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
        {weather && <p className="wardrobe__weather">Right now {weather.current.temp} °C, {weather.current.sky}.</p>}
        {!weather && !error && <p className="wardrobe__weather">Loading the weather…</p>}
        {error && <p className="wardrobe__error">The weather is not available.</p>}
      </div>
      {weather && !idea && <p className="wardrobe__meta">You have nothing suitable for this weather.</p>}
      {idea && (
        <>
          <ul className="wardrobe__grid">
            {idea.map((item) => (
              <li key={item.id} className="wardrobe__piece">
                <Picture item={item} />
                <span className="wardrobe__label">{item.name}</span>
              </li>
            ))}
          </ul>
          <div className="wardrobe__idea-bar">
            <button type="button" className="wardrobe__button wardrobe__button--ghost" onClick={() => setIdea(suggest(items, weather))}>
              Another idea
            </button>
            <button type="button" className="wardrobe__button" onClick={() => onWear(idea.map((item) => item.id))}>
              I will wear this
            </button>
          </div>
        </>
      )}
    </section>
  )
}

export default TodayIdea
```

This is the whole file: the idea and the rendering went below the loading. It goes into `App` in the next step, together with `onWear`.

### A wear log

"I will wear this" writes a line in a log: the day and the ids of the pieces. From the log, each piece gets a "worn N times" count. Counting uses `reduce` twice, **nested**: the outer one goes over the
days, the inner one over the ids of a day, and the sum is an object `{ id: count }`:

```jsx file=src/App.jsx
import TodayIdea from './components/TodayIdea.jsx'

// …in App:
const [log, setLog] = useLocalStorage('wardrobe-log', [])

// How many times was each piece worn? The log is a list of days, each with the ids of the pieces.
const wornCount = log.reduce((counts, day) => day.ids.reduce((all, id) => ({ ...all, [id]: (all[id] ?? 0) + 1 }), counts), {})

// …in the JSX, below the form:
<TodayIdea items={items} onWear={(ids) => setLog([...log, { date: new Date().toLocaleDateString('sv-SE'), ids }])} />

// …under each piece's details in the grid:
{wornCount[item.id] ? ` · worn ${wornCount[item.id]}×` : ''}
```

:::check Check
Load the examples. The idea shows pieces suited to Budapest's cloudy 11 degrees: a top, a bottom, sneakers, and a coat. Choose "Tokyo" (16 degrees, sunny): the coat is gone. "Oslo" is 3 degrees and snowy: there is a coat again, and the summer pieces (the striped tee and the denim shorts) never show up. "Another idea" changes the pieces when there is a choice. Click "I will wear this" twice for the same idea: every piece in it shows "worn 2×". If you delete all your shoes, the idea
says you have nothing suitable. The lesson is done: commit it.
:::

:::try Try it
Let an outfit be worn with one click from the outfits list (it adds to the log too). Or sort the grid by "worn the least", so the forgotten pieces come first (`sort` on a copy, using `wornCount`).
:::

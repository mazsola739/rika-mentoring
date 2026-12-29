# What we build

A pet that lives in your browser, a little like the pocket toys of the 1990s. It gets hungry and bored as time passes, so you feed it
and play with it. Its face shows how it feels, it grows from an egg to a grown-up, and **it keeps getting hungry even while the page is
closed**: next time you open it, the app works out how much time has gone by. A small mini-game gives it some fun. The new skills are state
that changes **over time** (with `setInterval` and its cleanup), a reducer that handles a clock tick, and saving a moment in time.

:::levels
- A pet with food and fun meters, a face that follows its mood, feed and play buttons. | about 1.5 hours
- The meters fall over time, the face and animation follow the mood, saving. | about 1.5 hours
- Time passes while the page is closed, growth stages and a mini-game. | about 2 hours
:::

**Helpful to know (recommended, not required):** components and props, state, `useEffect`, `useReducer`, `localStorage`. Each is explained briefly where it appears.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 31-virtual-pet/start https://github.com/mazsola739/rika-mentoring.git virtual-pet
cd virtual-pet
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `virtual-pet` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows the title "Virtual Pet". `src/App.css` is ready (class names `pet`, `pet__stage`, `pet__creature`, `pet__bar`, …), with the
animations for a happy and a sad pet already in it. There are no other files: the pet is drawn in code.
:::

### The pet's state and its reducer

The pet is a small object: `{ food, fun, age }`, with `food` and `fun` from 0 to 100 (100 is "full" and "very happy") and `age` in seconds.
Everything that can happen to it is an action, so the rules live in one place. Create `src/petReducer.js`:

```js file=src/petReducer.js
const clamp = (value) => Math.min(100, Math.max(0, value))

export const newPet = () => ({ food: 80, fun: 80, age: 0 })

export const petReducer = (pet, action) => {
  switch (action.type) {
    case 'feed':
      return { ...pet, food: clamp(pet.food + 25) }
    case 'play':
      return { ...pet, fun: clamp(pet.fun + 25), food: clamp(pet.food - 5) }
    case 'reset':
      return newPet()
    default:
      return pet
  }
}
```

`clamp` keeps a number between 0 and 100: `Math.max(0, …)` lifts anything below 0, and `Math.min(100, …)` cuts anything above 100.
Playing is fun but a little tiring, so it also costs 5 food. The reducer never changes the old pet: each case returns a new object. A **reducer** is just such a function: it gets the old [[state]] and an action, and returns the new state. `(pet, action) => { … }` is an **arrow function**, a shorter way to write `function (pet, action) { … }`.

### Meters

A meter is a label, a number and a bar whose width is the value in percent. It is the same small component twice, once for food and once for
fun. Create `src/components/Meter.jsx`:

```jsx file=src/components/Meter.jsx
const Meter = ({ label, value }) => (
  <div className="pet__meter">
    <span className="pet__meter-label">
      <span>{label}</span>
      <span>{Math.round(value)}</span>
    </span>
    <div className="pet__bar" role="progressbar" aria-label={label} aria-valuenow={Math.round(value)} aria-valuemin="0" aria-valuemax="100">
      <div className={value < 30 ? 'pet__bar-fill is-low' : 'pet__bar-fill'} style={{ width: `${value}%` }} />
    </div>
  </div>
)

export default Meter
```

The `role="progressbar"` and the `aria-` attributes tell a screen reader what the bar is and how full it is. Below 30 the bar turns pink, a
warning that comes from a plain condition on the value. `const Meter = ({ label, value }) => (…)` is a component written as an arrow function; `{ label, value }` picks out its [[props]], the values the parent passes in.

### A face

The pet is an inline [[SVG]] picture: a round body, two eyes and a mouth. The mouth is just a different **path** for each mood, and we choose it
with a lookup object (a smaller cousin of `switch`). Create `src/components/Creature.jsx`:

```jsx file=src/components/Creature.jsx
// "happy", "okay" or "sad", from the lower of the two meters.
export const moodOf = (pet) => {
  const lowest = Math.min(pet.food, pet.fun)
  return lowest > 55 ? 'happy' : lowest > 25 ? 'okay' : 'sad'
}

const MOUTHS = { happy: 'M42 66 Q50 76 58 66', okay: 'M43 68 H57', sad: 'M42 72 Q50 62 58 72' }

const Creature = ({ pet }) => {
  const mood = moodOf(pet)

  return (
    <svg className="pet__creature" viewBox="0 0 100 100" role="img" aria-label={mood}>
      <ellipse cx="50" cy="60" rx="38" ry="34" fill={mood === 'sad' ? '#7aa6d8' : '#01c5ac'} />
      <circle cx="40" cy="56" r="5" fill="#070b1a" />
      <circle cx="60" cy="56" r="5" fill="#070b1a" />
      <path d={MOUTHS[mood]} fill="none" stroke="#070b1a" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

export default Creature
```

`Q50 76 58 66` in a path is a curve: from the current point to (58, 66), bent towards the control point (50, 76). The mood comes from the *lowest*
meter: a pet is only happy when nothing is missing. Now `App`:

```jsx file=src/App.jsx
import { useReducer } from 'react'
import './App.css'
import Creature from './components/Creature.jsx'
import Meter from './components/Meter.jsx'
import { newPet, petReducer } from './petReducer.js'

const App = () => {
  const [pet, dispatch] = useReducer(petReducer, undefined, newPet)

  return (
    <main className="pet">
      <h1 className="pet__title">Virtual Pet</h1>

      <section className="pet__stage">
        <Creature pet={pet} />
      </section>

      <div className="pet__meters">
        <Meter label="Food" value={pet.food} />
        <Meter label="Fun" value={pet.fun} />
      </div>

      <div className="pet__actions">
        <button type="button" className="pet__button" onClick={() => dispatch({ type: 'feed' })}>
          Feed
        </button>
        <button type="button" className="pet__button" onClick={() => dispatch({ type: 'play' })}>
          Play
        </button>
      </div>
    </main>
  )
}

export default App
```

`useReducer(petReducer, undefined, newPet)`: the third argument is a function that makes the first state, so `newPet` runs once (the second
argument is not needed, hence `undefined`). `useReducer` keeps the pet as [[state]], a value React remembers between draws: `dispatch(action)` sends an action to the reducer, and React draws the page again with the result.

:::check Check
A green pet with a smile and two meters at 80. Click "Play" a few times: Fun goes to 100, Food drops. Nothing makes them fall by itself yet. The
beginner level is done: commit it.
:::

## Intermediate level {level=2}

### Time passes

Every second the pet gets a bit hungrier and more bored. That is a new action, `tick`, with the number of seconds that have passed (one now,
more later). Add the rates and the case in `src/petReducer.js`:

```js file=src/petReducer.js
// Per second: the pet gets hungrier and more bored.
export const DECAY = { food: 0.6, fun: 0.4 }

// …a new case in the reducer:
case 'tick':
  return { food: clamp(pet.food - DECAY.food * action.seconds), fun: clamp(pet.fun - DECAY.fun * action.seconds), age: pet.age + action.seconds }
```

The tick comes from outside React: a timer. `setInterval` calls a function again and again, and an **effect** starts it and, in its **cleanup**,
stops it. Without the cleanup the timer would keep running (and a second one would start) when the component goes away:

```jsx file=src/App.jsx
import { useEffect, useReducer } from 'react'

// …inside App, after useReducer:
useEffect(() => {
  const id = setInterval(() => dispatch({ type: 'tick', seconds: 1 }), 1000)
  return () => clearInterval(id)
}, [])
```

The empty `[]` means "start once, when the page appears". `dispatch` never changes, and the tick does not need to read the current state, because
the **reducer** has it: that is why a reducer is a good home for a timer, and the interval never uses a stale value.

:::check Check
Watch the meters: Food falls a bit faster than Fun, the bars slide down, and below 30 they turn pink. Feed and play to keep it happy. After a while
the face goes from a smile to a flat line to a frown.
:::

:::mistake Common mistake
Forgetting `clearInterval` in the cleanup. In development React runs every effect twice on purpose (StrictMode), so a missing cleanup
shows up at once: the pet ages twice as fast. If something runs "double", look for the missing cleanup.
:::

### Moods and animation

The face already follows the mood. Let the whole pet move: add the mood as a class, `is-happy` or `is-sad`, and the CSS (already in `App.css`) bounces the
happy pet and sways the sad one, and stops both for people who set "reduce motion" in their system:

```jsx file=src/components/Creature.jsx
// the opening tag of the svg:
<svg className={`pet__creature is-${mood}`} viewBox="0 0 100 100" role="img" aria-label={mood}>
```

### Saving

The pet is saved with the moment of saving, so we can later tell how long it was away. An effect writes `{ pet, savedAt }` on every change, and the
starting state is read from storage (and for now, nothing else):

```jsx file=src/App.jsx
// …above App:
const load = () => JSON.parse(localStorage.getItem('virtual-pet') ?? 'null')?.pet ?? newPet()

// …inside App, instead of the old useReducer line:
const [pet, dispatch] = useReducer(petReducer, undefined, load)

useEffect(() => {
  localStorage.setItem('virtual-pet', JSON.stringify({ pet, savedAt: Date.now() }))
}, [pet])
```

`Date.now()` is the current time as a number of milliseconds, easy to save and to subtract. `localStorage` is a small store of text in the browser that survives a refresh; `JSON.stringify` turns an object into text, and `JSON.parse` turns it back.

:::check Check
Feed the pet to full, refresh the page: it is as you left it (the meters then keep falling from there). A "New egg" button is a one-liner for you:
`dispatch({ type: 'reset' })`, put it next to the others. The intermediate level is done: commit it.
:::

## Advanced level {level=3}

### Time passes while the page is closed

A browser cannot run your code when the page is closed, so we do not try: we **calculate afterwards**. When the app starts, it looks at `savedAt`,
works out how many seconds went by, and applies that many seconds of decay in one go, with the same `tick` action. Change `load`:

```jsx file=src/App.jsx
import { useState } from 'react'

// The saved pet gets older and hungrier for the time the page was closed.
const load = () => {
  const saved = JSON.parse(localStorage.getItem('virtual-pet') ?? 'null')
  if (!saved) return { pet: newPet(), away: 0 }
  const away = Math.floor((Date.now() - saved.savedAt) / 1000)
  return { pet: petReducer(saved.pet, { type: 'tick', seconds: away }), away }
}

// …inside App, instead of the useReducer line:
const [start] = useState(load)
const [pet, dispatch] = useReducer(petReducer, start.pet)

// …in the JSX, under the title:
{start.away > 5 && <p className="pet__hint">Welcome back! You were away for {start.away} seconds.</p>}
```

The reducer is used **by hand** here: `petReducer(saved.pet, action)` is just a function call, which returns the new pet. That is the benefit of a reducer being
a plain function: you can use it anywhere. `useState(load)` runs `load` only once and keeps its result, the pet and the time away.

:::check Check
Let the meters fall a bit, close the tab for 30 seconds, and open it again: the message appears, and both meters are lower by about that time,
without the page having run at all.
:::

### Growth stages

The pet grows with its age: egg, baby, kid, grown-up. `STAGES` holds the age (in seconds, small enough for a demo) where each stage starts, and
`stageOf` counts how many starts the age has passed:

```js file=src/petReducer.js
// The age (in seconds) where each growth stage starts: egg, baby, kid, grown-up.
export const STAGES = [0, 20, 90, 240]

export const stageOf = (age) => STAGES.filter((start) => age >= start).length - 1
```

In `Creature`, draw an egg for stage 0, and a body that grows with the stage (a size from a list), with pointy ears from stage 2 on. In the
`svg`, replace the body:

```jsx file=src/components/Creature.jsx
import { stageOf } from '../petReducer.js'

// …inside Creature:
const stage = stageOf(pet.age)
const size = [0, 46, 56, 66][stage]

// …in the svg:
{stage === 0 ? (
  <>
    <ellipse cx="50" cy="56" rx="30" ry="38" fill="#fff4d6" stroke="#feb800" strokeWidth="3" />
    <circle cx="40" cy="44" r="5" fill="#fd7701" />
    <circle cx="58" cy="62" r="6" fill="#fd7701" />
  </>
) : (
  <>
    <ellipse cx="50" cy={92 - size * 0.7} rx={size * 0.9} ry={size * 0.8} fill={mood === 'sad' ? '#7aa6d8' : '#01c5ac'} />
    {stage >= 2 && <path d="M30 34 L36 18 L44 32 M56 32 L64 18 L70 34" fill="#01c5ac" stroke="#017b6b" strokeWidth="2" />}
    <circle cx="40" cy="56" r="5" fill="#070b1a" />
    <circle cx="60" cy="56" r="5" fill="#070b1a" />
    <path d={MOUTHS[mood]} fill="none" stroke="#070b1a" strokeWidth="3" strokeLinecap="round" />
  </>
)}
```

Show the stage and the age under the pet. For that, `App` needs `stageOf` too:

```jsx file=src/App.jsx
// …this replaces the old petReducer import:
import { newPet, petReducer, stageOf } from './petReducer.js'

// …above App:
const STAGE_NAMES = ['Egg', 'Baby', 'Kid', 'Grown-up']

// …in the JSX, inside <section className="pet__stage">, below <Creature />:
<p className="pet__stage-name">{STAGE_NAMES[stageOf(pet.age)]} · {pet.age} s</p>
```

:::check Check
A new pet is an egg. After 20 seconds it hatches into a baby, at 90 seconds it gets ears. (Your older saved pet may already be a grown-up: use
"New egg".)
:::

### A mini-game

To raise the fun fast, the pet gets a little game: a star jumps around a dark box for ten seconds, and every click catches it. The game is its
own component with its own state (a timer counting down with `setTimeout`, re-armed by every change of `time`) and reports the score up with
`onFinish`. A `reward` action turns the score into fun. First the reducer case:

```js file=src/petReducer.js
case 'reward':
  return { ...pet, fun: clamp(pet.fun + action.score * 4) }
```

Then `src/components/StarGame.jsx`:

```jsx file=src/components/StarGame.jsx
import { useEffect, useState } from 'react'

const randomSpot = () => ({ x: Math.random() * 85, y: Math.random() * 70 })

const StarGame = ({ onFinish }) => {
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(10)
  const [score, setScore] = useState(0)
  const [spot, setSpot] = useState(randomSpot)
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!playing) return
    if (time === 0) {
      setPlaying(false)
      setMessage(`Well done! ${score} stars, the fun goes up.`)
      onFinish(score)
      return
    }
    const id = setTimeout(() => setTime(time - 1), 1000)
    return () => clearTimeout(id)
  }, [playing, time])

  const start = () => {
    setScore(0)
    setTime(10)
    setMessage('')
    setPlaying(true)
  }

  const catchStar = () => {
    setScore(score + 1)
    setSpot(randomSpot())
  }

  return (
    <section className="pet__card pet__game">
      <h2 className="pet__stage-name">Star catcher</h2>
      <div className="pet__arena">
        {playing && (
          <button type="button" className="pet__star" style={{ left: `${spot.x}%`, top: `${spot.y}%` }} onClick={catchStar} aria-label="star">
            <svg viewBox="0 0 24 24">
              <path d="M12 2l3 7 7 .8-5.3 4.7 1.6 7.2L12 18l-6.3 3.7 1.6-7.2L2 9.8 9 9z" fill="#feb800" />
            </svg>
          </button>
        )}
      </div>
      <p className="pet__hint">{playing ? `${time} s · ${score} stars` : message || 'Catch the stars in 10 seconds: every star adds fun!'}</p>
      {!playing && (
        <button type="button" className="pet__button pet__button--ghost" onClick={start}>
          Start
        </button>
      )}
    </section>
  )
}

export default StarGame
```

`useState(randomSpot)` passes the function itself, so the first star position is made once. The effect runs again every time `time` changes, which makes
it a clock: each run sets one `setTimeout` for one second later, and the cleanup cancels it if the game stops sooner. When `time` reaches 0, the
game ends and `onFinish(score)` goes up. In `App`, put it at the end of `<main>`:

```jsx file=src/App.jsx
import StarGame from './components/StarGame.jsx'

<StarGame onFinish={(score) => dispatch({ type: 'reward', score })} />
```

:::check Check
Click "Start": a star appears at random places and every click moves it and counts. After ten seconds the message says how many you caught, and
the pet's Fun jumps up. The lesson is done: commit it.
:::

:::try Try it
Make the pet **sleep** at night: when the hour is between 22 and 7, slow the decay to a third. Or add a third meter, "Clean", and a "Wash" button
(a new field in the state, a new action and a new `Meter`: the reducer shape makes this a small change).
:::

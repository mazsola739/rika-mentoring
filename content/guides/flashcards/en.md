# What we build

Study cards: a question on the front, and when you click the card it turns around with a 3D flip and shows the answer.
You can step through the cards, shuffle them, and the app remembers where you were. You learn a CSS 3D animation, how to
step through a list in circles, and your first real custom hook for saving things in the browser.

:::levels
- A card that flips on click, with Previous and Next buttons. | about 1.5 hours
- Shuffling, and the deck and your place saved in the browser. | about 1.5 hours
- "Got it" and "Again" with a progress bar, and arrow-key browsing. | about 1 hour
:::

**Before you start you need:** the basics. It helps, but is not required, to know components, state and `useEffect`.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 06-flashcards/start https://github.com/mazsola739/rika-mentoring.git flashcards
cd flashcards
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `flashcards` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows the title "Flashcards". The exercise brings the cards themselves, `src/cards.js` (eight questions about
React, in English: add or translate your own any time), and `src/App.css` with the ready layout classes (`fc`, `fc__nav`, …).
The flip is yours to build.
:::

### One card

Open `src/cards.js`: `CARDS` is an array of objects, each with an `id`, a `question` and an `answer`. A card needs to
know whether it is turned around, and nobody else cares, so that state lives inside the card itself. Create
`src/components/Card.jsx`:

```jsx file=src/components/Card.jsx mark=1-2,4-5,7-21,23
import { useState } from 'react'
import './Card.css'

function Card({ card }) {
  const [flipped, setFlipped] = useState(false)

  return (
    <button type="button" className="card" aria-pressed={flipped} onClick={() => setFlipped(!flipped)}>
      <span className={flipped ? 'card__inner is-flipped' : 'card__inner'}>
        <span className="card__face">
          <small>Question</small>
          {card.question}
        </span>
        <span className="card__face card__face--back">
          <small>Answer</small>
          {card.answer}
        </span>
      </span>
    </button>
  )
}

export default Card
```

`{ card }` takes the card out of the [[props]], the values the parent writes on the tag. `useState(false)` creates
[[state]], a value React remembers for this component: `flipped` is the value, `setFlipped` changes it and makes React
redraw. `onClick` gets a function (`() => …`) that React calls on a click, and `condition ? this : that` picks the
class.

The whole card is a `<button>`: it can be focused with the keyboard and flipped with ++Space++ or ++Enter++ without any
extra code, and `aria-pressed` tells a screen reader which side is up. Inside it, `card__inner` is the part that will
turn, and the two `card__face` spans are the front and the back; both are always there. `!flipped` means "the opposite of
`flipped`". One of the first lines loads `Card.css`,
so also create an empty `src/components/Card.css` file now (without it Vite shows an error), then show a card in `App`:

```jsx file=src/App.jsx mark=2-3,9
import './App.css'
import Card from './components/Card.jsx'
import { CARDS } from './cards.js'

function App() {
  return (
    <main className="fc">
      <h1 className="fc__title">Flashcards</h1>
      <Card card={CARDS[0]} />
    </main>
  )
}

export default App
```

You see the question and the answer at once, without any design: the CSS file is still empty. That is the next step.

### The flip

Fill in `src/components/Card.css`. The trick has four parts, and you can mark them in the code: the **stage** has
`perspective`, which makes things that turn look three-dimensional; the **turning part** has
`transform-style: preserve-3d`, so its children keep their own 3D position; the **back face** is rotated half a turn from
the start; and both faces have `backface-visibility: hidden`, which hides a face when it looks away from us.

```css file=src/components/Card.css mark=10,19-20,24,41,54
.card {
  display: block;
  width: 100%;
  height: 240px;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  perspective: 900px;
  cursor: pointer;
}

.card__inner {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  transition: transform 0.6s;
}

.card__inner.is-flipped {
  transform: rotateY(180deg);
}

.card__face {
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  gap: 8px;
  padding: 24px;
  border: 1px solid #e4e8ee;
  border-radius: 18px;
  background: #fff;
  box-shadow: 0 8px 24px rgb(11 18 32 / 0.08);
  font-size: 1.25rem;
  font-weight: 600;
  text-align: center;
  backface-visibility: hidden;
}

.card__face small {
  color: #017b6b;
  font-size: 0.75rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.card__face--back {
  background: #0b1220;
  color: #eef2fa;
  transform: rotateY(180deg);
}

.card__face--back small {
  color: #01c5ac;
}

@media (prefers-reduced-motion: reduce) {
  .card__inner {
    transition: none;
  }
}
```

`rotateY(180deg)` turns the element half a way around its vertical axis. The back face starts already turned, so when the
whole `card__inner` turns too, the back arrives facing us, and the front is hidden. `transition` makes the turn gradual
instead of instant. The last rule respects people who switch animations off in their system.

:::check Check
A white card with the question. Click it: it turns around with a smooth 3D flip, and a dark back shows the answer. Click
again: back to the question. Try ++Tab++ and ++Space++: it works with the keyboard too.
:::

:::mistake Common mistake
The flip looks flat, or both sides show through: one of the three 3D properties is missing, most often
`transform-style: preserve-3d` on the turning part, or `backface-visibility: hidden` on the faces. Check all four marked lines.
:::

### Previous and Next

Which card is shown is state of the app, not of the card: it is the **index** in the list. The buttons move it. At the end
the list should go round to the beginning, and the usual trick is the remainder (`%`): `(index + 1) % 8` is 0 after 7.
Going backwards, an index of `-1` would not work, so we add the length first: `(index - 1 + 8) % 8`.

```jsx file=src/App.jsx mark=1,7-8,11,16-27
import { useState } from 'react'
import './App.css'
import Card from './components/Card.jsx'
import { CARDS } from './cards.js'

function App() {
  const [index, setIndex] = useState(0)
  const card = CARDS[index]

  // step is 1 (next) or -1 (previous); the list goes round at both ends.
  const go = (step) => setIndex((index + step + CARDS.length) % CARDS.length)

  return (
    <main className="fc">
      <h1 className="fc__title">Flashcards</h1>
      <p className="fc__counter">
        {index + 1} / {CARDS.length}
      </p>
      <Card key={card.id} card={card} />
      <div className="fc__nav">
        <button type="button" className="fc__button fc__button--ghost" onClick={() => go(-1)}>
          Previous
        </button>
        <button type="button" className="fc__button fc__button--ghost" onClick={() => go(1)}>
          Next
        </button>
      </div>
    </main>
  )
}

export default App
```

The `key={card.id}` on the `Card` looks like a list thing, but it has another job. React keeps a component's state as long as
the component stays "the same one" in the same place. A different `key` says "this is a new one", so React throws the old
`Card` away, and the new one starts with `flipped` false: every new card shows its question first.

:::check Check
Press Next: the next question, with the counter at "2 / 8", and the card is always on the question side, even if you left
the previous one flipped. At the last card, Next goes to the first. The beginner level is done: commit it.
:::

:::try Try it
Remove the `key` and flip a card, then press Next. The next card shows its answer: the state came along. Put the `key` back.
:::

## Intermediate level {level=2}

### Shuffling

Study cards in a fixed order are easy to learn by heart. A shuffle needs a function that gives a shuffled **copy** of a list,
because we never change the original. Create `src/shuffle.js`:

```js file=src/shuffle.js mark=2-9
// A shuffled copy of a list (Fisher–Yates): the original stays as it was.
export function shuffle(list) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}
```

`[...list]` copies the array. The loop goes from the end: each item swaps places with a random item at or before it, which
gives every order the same chance. The deck now changes, so it becomes state. We keep the **order of the ids** as the
state, and look the cards up from it:

```jsx file=src/App.jsx mark=1,3,6,9-11,13
import { shuffle } from './shuffle.js'

const CARD_IDS = CARDS.map((card) => card.id)

function App() {
  const [order, setOrder] = useState(CARD_IDS)
  const [index, setIndex] = useState(0)

  const deck = order.map((id) => CARDS.find((card) => card.id === id))
  const card = deck[index]
  const count = deck.length

  const go = (step) => setIndex((index + step + count) % count)

  // …the return stays as it was, with one new button (below)
}

export default App
```

The Shuffle button goes into the `fc__nav` div, between Previous and Next:

```jsx file=src/App.jsx mark=1-10
<button
  type="button"
  className="fc__button fc__button--ghost"
  onClick={() => {
    setOrder(shuffle(CARD_IDS))
    setIndex(0)
  }}
>
  Shuffle
</button>
```

Wherever `CARDS.length` was used (the counter), use `count` now. `CARDS.find(…)` returns the first card whose id matches.

:::check Check
Click Shuffle: the order changes, the counter goes back to "1 / 8". Click it again: another order.
:::

### Saving in the browser: your own hook

A refresh throws the order and your place away. The browser's [[localStorage]] keeps text under a name, even after the tab
is closed; it only stores text, so we convert values with `JSON.stringify` (value to text) and `JSON.parse` (text back to
value). The pattern "state that is also saved" is useful in many apps, so it is a [[custom hook]]: a function
that starts with `use` and uses other hooks inside. Create `src/useLocalStorage.js`:

```js file=src/useLocalStorage.js mark=1,4-12,14-16,18-19
import { useEffect, useState } from 'react'

// Like useState, but the value is also kept in the browser's localStorage under `key`.
export function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key)
      return saved === null ? initial : JSON.parse(saved)
    } catch {
      return initial
    }
  })

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value))
  }, [key, value])

  return [value, setValue]
}
```

It looks exactly like `useState`, and that is the point. The starting value is read from the storage (or `initial` if nothing is
saved, or the saved text is broken: `try … catch` catches that). `useEffect` runs a function after React has drawn
the page; here it saves the value after every change: its
dependency list `[key, value]` means "run again whenever one of these changes". In `App`, swap two `useState` lines:

```jsx file=src/App.jsx mark=1,4-5
import { useLocalStorage } from './useLocalStorage.js'

// …inside App:
const [order, setOrder] = useLocalStorage('flashcards-order', CARD_IDS)
const [index, setIndex] = useLocalStorage('flashcards-index', 0)
```

The rest of `App` does not change, because the hook returns the same pair as `useState`.

:::check Check
Shuffle, go to the fourth card, and refresh the page: the same order, the same card. In the developer tools (++F12++),
**Application** → **Local Storage** you can see the two saved entries.
:::

:::mistake Common mistake
Using the same `key` in two different apps on one address (`localhost:5173`): they overwrite each other's data. That is why
ours begin with the name of the app.
:::

## Advanced level {level=3}

### "Got it" and "Again"

A study app should know what you already know. We keep the ids of the known cards in a saved array (third use of the hook),
and two buttons set it: "Got it" adds the card, "Again" removes it, and both go to the next card. Always a **new** array,
never `push` into the old one, because React redraws only when it gets a new one:

```jsx file=src/App.jsx mark=2,4-8,11-18,21-24
// …inside App:
const [known, setKnown] = useLocalStorage('flashcards-known', [])

const answer = (isKnown) => {
  const rest = known.filter((id) => id !== card.id)
  setKnown(isKnown ? [...rest, card.id] : rest)
  go(1)
}

// …in the JSX, under the card:
<div className="fc__verdict">
  <button type="button" className="fc__button fc__button--ghost" onClick={() => answer(false)}>
    Again
  </button>
  <button type="button" className="fc__button" onClick={() => answer(true)}>
    Got it
  </button>
</div>

// …and at the bottom, a progress bar:
<div className="fc__bar" role="img" aria-label={`${known.length} of ${count} cards known`}>
  <i style={{ width: `${(known.length / count) * 100}%` }} />
</div>
<p className="fc__status">{known.length} of {count} cards known</p>
```

`filter` keeps the ids that are not the current card, so "Got it" on a card that was already known does not add it twice.
The bar's width is a percentage calculated from the state, set with the `style` prop: its value is an object, and
that is why there are two pairs of curly braces.

:::check Check
Press "Got it" on three cards: the bar grows to 3 of 8. "Again" on one of them: back to 2. Refresh: the progress is still
there.
:::

### Arrow keys

A keyboard user wants to browse without the mouse. A key press on the whole page is an event of the `window`, which is
outside React, so it is a job for `useEffect`: add the listener, and return a function that removes it.

```jsx file=src/App.jsx mark=1,5-12
import { useEffect } from 'react'

// …inside App, after go:
// Arrow keys browse. No dependency list: the listener is renewed after every draw, so `go` is always current.
useEffect(() => {
  const onKey = (event) => {
    if (event.key === 'ArrowRight') go(1)
    if (event.key === 'ArrowLeft') go(-1)
  }
  window.addEventListener('keydown', onKey)
  return () => window.removeEventListener('keydown', onKey)
})
```

Without a dependency list, the effect runs after every draw and the old listener is removed first. That is the simple, safe
choice here: `go` uses the current `index`, and a listener set up once would remember an old one.

:::check Check
Press ++→++ and ++←++ anywhere on the page: the cards change, with the counter. Click a card and press ++Space++: it flips.
:::

:::try Try it
Add a "Start over" button that empties `known` and goes back to card 1. Or let the user write their own cards in a small
form and save them with `useLocalStorage` too.
:::

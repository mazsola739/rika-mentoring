# What we build

The classic memory game: sixteen cards lie face down, you turn two at a time, a pair stays up, a miss turns back, and when you
have found them all, you win. It looks easy, and it has the most interesting state so far: several cards, a "selected pair" that is only
there for a moment, and a timer that decides what happens next. At the end you add moves, a best score, difficulty levels, and
CSS animations.

:::levels
- A shuffled board, turning two cards, pairs that stay, a "you won" message. | about 2 hours
- A move counter, three difficulty levels and a best score that is saved. | about 1 hour
- A smooth 3D turn, a pop for a found pair and a shake for a miss. | about 1 hour
:::

**Helpful to know (recommended, not required):** state, lists, `useEffect` and timers. Each is explained where it first appears.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 13-memory-game/start https://github.com/mazsola739/rika-mentoring.git memory-game
cd memory-game
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `memory-game` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows the title "Memory Game". The exercise brings `src/App.css` (ready classes `memory`, `memory__board`,
`memory__card`, …), and two ready helpers: `src/shuffle.js` (`shuffle(list)` gives back a mixed copy of a list) and `src/useLocalStorage.js` (used at the intermediate level).
The card styles already contain the two faces and the 3D turn: what you write is the logic.
:::

### The deck

The deck is a list of cards: every symbol twice, in random order. A card is `{ id, symbol, matched }`. The `id` is needed because two
cards have the same symbol, so the symbol cannot tell them apart. Create `src/deck.js`:

```js file=src/deck.js mark=1,3,6-9
import { shuffle } from './shuffle.js'

const SYMBOLS = ['🦚', '🐙', '🌵', '🍄', '🦊', '🐝', '🌙', '🔮']

// A shuffled deck: every symbol twice. Each card has its own id and starts unmatched.
export function makeDeck(pairs) {
  const symbols = SYMBOLS.slice(0, pairs)
  return shuffle([...symbols, ...symbols]).map((symbol, index) => ({ id: index + 1, symbol, matched: false }))
}
```

`slice(0, pairs)` takes the first `pairs` symbols; `[...symbols, ...symbols]` is the list followed by itself, so each appears twice.
`shuffle` mixes them, and `map` turns each symbol into a card object with an id from its place. The symbols are emoji: ordinary
characters that your system draws as pictures, so they need no image files.

:::try Try it
In `App.jsx` write `console.log(makeDeck(8))` (with the import) and look at the console (++F12++): 16 cards, every symbol twice. Reload: another
order. Remove it again.
:::

### A card and the board

A card shows its back until it is turned. It does not decide anything: it gets `faceUp` and reports a click. These arrive as [[props]]: the inputs a component gets from the one that uses it. Create
`src/components/Card.jsx`:

```jsx file=src/components/Card.jsx mark=1-2,4-16,18
function Card({ card, faceUp, onFlip }) {
  const className = ['memory__card', faceUp && 'is-up', card.matched && 'is-matched'].filter(Boolean).join(' ')

  return (
    <button type="button" className={className} aria-label={faceUp ? card.symbol : 'Face-down card'} disabled={card.matched} onClick={onFlip}>
      <span className="memory__inner">
        <span className="memory__face memory__face--back" aria-hidden="true">
          ?
        </span>
        <span className="memory__face memory__face--front" aria-hidden="true">
          {card.symbol}
        </span>
      </span>
    </button>
  )
}

export default Card
```

The class text is built from a list: `faceUp && 'is-up'` is `false` when the card is down, and `filter(Boolean)` throws the `false`
values away, and `join(' ')` makes one text of the rest. A button needs a name for screen readers; the faces are decoration (`aria-hidden`), so
the `aria-label` speaks for them. A found pair is `disabled`: nothing more to do with it. Now the board in `App`. We remember which
cards are face up by their **ids**, in the `flipped` list, kept in [[state]] (`useState`: a value the component remembers; changing it draws the screen again), which never holds more than two:

```jsx file=src/App.jsx mark=1,3-4,7-8,10-13,18-27
import { useState } from 'react'
import './App.css'
import Card from './components/Card.jsx'
import { makeDeck } from './deck.js'

function App() {
  const [cards, setCards] = useState(() => makeDeck(8))
  const [flipped, setFlipped] = useState([]) // ids of the cards that are face up and not yet matched

  const flip = (id) => {
    if (flipped.length === 2 || flipped.includes(id)) return
    setFlipped([...flipped, id])
  }

  return (
    <main className="memory">
      <h1 className="memory__title">Memory Game</h1>
      <div className="memory__board">
        {cards.map((card) => (
          <Card
            key={card.id}
            card={card}
            faceUp={card.matched || flipped.includes(card.id)}
            onFlip={() => flip(card.id)}
          />
        ))}
      </div>
    </main>
  )
}

export default App
```

`useState(() => makeDeck(8))` gives a function, so the deck is made (and shuffled) **once**, not on every draw. `flip` ignores a click when
two cards are already up (the player must wait) or when this very card is already up. The `key` on each `Card` is a unique value by which React tells the list items apart.

:::check Check
Sixteen teal cards with a "?". Click one: it turns and shows a symbol. Click another: it turns too. A third click does nothing: the two stay up, and
nothing happens to them yet. That is the next step.
:::

### Pairs and misses

When two cards are up, one of two things happens: the symbols are equal, and the pair is marked `matched` (it stays up for good), or they
differ, and after a moment both turn back. "After a moment" is a timer: `setTimeout`. The moment to decide is when `flipped` gets its second
card, so an [[useEffect]] watches it: code that React runs after drawing, again whenever a value in its list (`[flipped]`) has changed. Two values are derived from the state: the two cards that are up, and
whether they differ.

```jsx file=src/App.jsx mark=1,4-5,8-17
import { useEffect, useState } from 'react'

// …inside App, after the state:
const faceUp = flipped.map((id) => cards.find((card) => card.id === id))
const mismatch = faceUp.length === 2 && faceUp[0].symbol !== faceUp[1].symbol

// When two cards are up: a pair stays, a miss turns back after a moment.
useEffect(() => {
  if (flipped.length !== 2) return
  if (!mismatch) {
    setCards(cards.map((card) => (flipped.includes(card.id) ? { ...card, matched: true } : card)))
    setFlipped([])
    return
  }
  const timer = setTimeout(() => setFlipped([]), 900)
  return () => clearTimeout(timer)
}, [flipped])
```

For a pair, `map` makes a new list where the two cards are replaced by copies with `matched: true`, and `flipped` is emptied. For a miss,
the timer empties `flipped` after 0.9 seconds, so the cards turn back; the function we return cancels the timer if the component goes
away before it fires. In the meantime `flip` refuses more clicks, because `flipped.length` is 2: the player cannot cheat by clicking fast.

:::check Check
Turn two different cards: they stay for a moment, then turn back. Turn two equal ones: they stay up, in a green frame, and you cannot click
them again. Turn cards slowly and quickly: the board never gets confused.
:::

:::mistake Common mistake
Using the **position** of the card instead of its `id` to tell which cards are up. Every card must be identifiable, and after a shuffle the
position says nothing about the symbol. Another common one is to forget the `return` in the effect for the pair case: the timer would
be set for a pair too, and it would clear `flipped` a second time.
:::

### You won

The game is won when every card is matched: `every` asks whether **all** items fit. A button starts a fresh game by making a new deck and
clearing `flipped`:

```jsx file=src/App.jsx mark=2,4-7,10-18
// …inside App, with the other derived values:
const won = cards.every((card) => card.matched)

const newGame = () => {
  setCards(makeDeck(8))
  setFlipped([])
}

// …in the JSX, after the board:
{won && (
  <p className="memory__win" role="status">
    <strong>You won!</strong>
    You found every pair.
  </p>
)}
<button type="button" className="memory__button" onClick={newGame}>
  New game
</button>
```

`role="status"` makes a screen reader announce the message when it appears.

:::check Check
Find all eight pairs: the "You won!" box appears under the board. "New game" shuffles a new deck. The beginner level is done: commit it.
:::

## Intermediate level {level=2}

### Moves, levels and a best score

A game needs a measure: the number of **moves** (turning two cards is one move). It is state, and it grows when the second card of a
pair is turned, which is in `flip`. Three sizes of game make a level choice: the number of pairs is state too, and changing it starts a new game.
The best result for each size is the one thing that must survive a refresh, so it uses the ready `useLocalStorage` hook (it works like `useState`, but also saves the value in the browser under the given name), and is an object like
`{ 4: 7, 8: 19 }`: for each number of pairs, the fewest moves so far.

```jsx file=src/App.jsx mark=1,3,6-8,11,14-19
import { useLocalStorage } from './useLocalStorage.js'

const PAIR_OPTIONS = [4, 6, 8]

// …inside App, with the state:
const [pairs, setPairs] = useState(8)
const [moves, setMoves] = useState(0)
const [best, setBest] = useLocalStorage('memory-best', {}) // fewest moves for each number of pairs

// …in flip:
if (flipped.length === 1) setMoves(moves + 1) // two cards turned = one move

// …newGame takes the number of pairs now:
const newGame = (nextPairs) => {
  setPairs(nextPairs)
  setCards(makeDeck(nextPairs))
  setFlipped([])
  setMoves(0)
}
```

When the last pair is found, we compare with the record. It belongs in the same effect, right where the pair is marked; `next` is the new
list of cards, because `cards` still holds the old one in this run of the effect:

```jsx file=src/App.jsx mark=2-3,5-7
if (!mismatch) {
  const next = cards.map((card) => (flipped.includes(card.id) ? { ...card, matched: true } : card))
  setCards(next)
  setFlipped([])
  if (next.every((card) => card.matched) && (!best[pairs] || moves < best[pairs])) {
    setBest({ ...best, [pairs]: moves })
  }
  return
}
```

At last the bar over the board, with the selector, the counter and the record. The "New game" button and the win message use `moves`:

```jsx file=src/App.jsx mark=1-14,17,22
<div className="memory__bar">
  <label>
    Number of pairs:{' '}
    <select className="memory__select" value={pairs} onChange={(event) => newGame(Number(event.target.value))}>
      {PAIR_OPTIONS.map((n) => (
        <option key={n} value={n}>
          {n}
        </option>
      ))}
    </select>
  </label>
  <span>Moves: {moves}</span>
  <span>{best[pairs] ? `Best: ${best[pairs]}` : 'No record yet'}</span>
</div>

// …the New game button calls newGame(pairs):
<button type="button" className="memory__button" onClick={() => newGame(pairs)}>

// …and the winning text says how many moves it took:
<p className="memory__win" role="status">
  <strong>You won!</strong>
  You found every pair in {moves} moves.
</p>
```

:::check Check
Choose 4 pairs: eight cards. Play: the counter rises by one for every two cards. Win: the best score appears, and it is still there after a
refresh. Beat it in a later game and it improves; a worse game leaves it alone.
:::

## Advanced level {level=3}

### Animations that tell the story

Right now the cards flip with a click, but instantly: you cannot see **that** they turn. Two CSS features animate them: a **transition** (from one
state to another, smoothly) for the turn, and **keyframe animations** for events: a little pop when a pair is found, and a shake for a miss. The card
styles already hold the 3D structure, and the turn is `rotateY(180deg)` on `memory__inner`; we only add the movement. Create
`src/components/Card.css`:

```css file=src/components/Card.css mark=3,7,11,14-18,20-23,25-29,31-33,35-38
/* The turn, the pop of a found pair and the shake of a miss. */
.memory__inner {
  transition: transform 0.5s;
}

.memory__card.is-matched .memory__inner {
  animation: pop 0.5s 0.4s;
}

.memory__card.is-miss .memory__inner {
  animation: shake 0.4s 0.5s;
}

@keyframes pop {
  0%,
  100% {
    transform: rotateY(180deg) scale(1);
  }

  50% {
    transform: rotateY(180deg) scale(1.12);
  }
}

@keyframes shake {
  0%,
  100% {
    transform: rotateY(180deg) translateX(0);
  }

  25% {
    transform: rotateY(180deg) translateX(-6px);
  }

  75% {
    transform: rotateY(180deg) translateX(6px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .memory__inner,
  .memory__card.is-matched .memory__inner,
  .memory__card.is-miss .memory__inner {
    transition: none;
    animation: none;
  }
}
```

`animation: pop 0.5s 0.4s` means: run the keyframes called `pop` for half a second, after a delay of 0.4 s: the delay waits for the
turn (0.5 s) to mostly finish. A keyframe animation **replaces** the `transform` while it runs, so each frame has to repeat `rotateY(180deg)`, or the card
would spin back to face down for the moment of the animation. The last rule switches all movement off for visitors who asked for less.

`Card` loads the file and takes a new `miss` prop that adds the `is-miss` class:

```jsx file=src/components/Card.jsx mark=1,3-6
import './Card.css'

function Card({ card, faceUp, miss, onFlip }) {
  const className = ['memory__card', faceUp && 'is-up', card.matched && 'is-matched', miss && 'is-miss']
    .filter(Boolean)
    .join(' ')
```

`App` passes `miss` to the cards that are part of a failed pair, using the `mismatch` value you made earlier:

```jsx file=src/App.jsx mark=1
miss={mismatch && flipped.includes(card.id)}
```

:::check Check
Turn a card: it spins smoothly. Find a pair: both cards pop. Miss: both shake, then turn back. In the developer tools (**More tools** →
**Rendering** → "Emulate CSS media feature prefers-reduced-motion") set `reduce`: everything works, but with no motion.
:::

:::try Try it
Add a timer that starts at the first move and stops when you win (`setInterval` in a `useEffect`, and `clearInterval` in the function the effect returns), and show it next to
the moves. Or make the symbols a theme choice: a list of lists, and a select that picks one.
:::

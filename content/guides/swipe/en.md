# What we build

A swipe picker, the kind that decides what to watch tonight or what to cook. A deck of cards, one on top: **drag it right** to like, **left** to skip. The card tilts as you drag, a big YES or NOPE stamp fades in, and a card you let go of past the line flies off while the next one slides up. Two buttons and the arrow keys do the same. You can switch between movies and dishes (both from the fake server), undo a swipe, filter the deck, and keep a list of favorites. The last level adds a **room**: two browser tabs with the same room name share their likes live, and the things you both like show up as matches.

:::levels
- Load the cards, show one at a time, yes / no buttons, a favorites list. | about 1.5 hours
- Swiping with pointer events, a stack, undo, saving, movies or dishes. | about 2.5 hours
- Filters, and a shared room that finds your matches. | about 1.5 hours
:::

**Helpful to know** (recommended, not required): state and effects, loading data, `localStorage` and pointer events.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 41-swipe/start https://github.com/mazsola739/rika-mentoring.git swipe
cd swipe
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `swipe` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows the title "Swipe Picker". `src/App.css` is ready (class names `swipe`, `swipe__deck`, `swipe__card`, `swipe__round`, …). `src/cards.js` loads a deck, `src/fakeApi.js` is the fake server, and `src/useLocalStorage.js` is the saving hook.
:::

### Two kinds of cards, one shape

Open `src/cards.js`. The server knows movies (`title`, `year`, `rating`, `overview`, `poster`) and dishes (`name`, `category`, `area`, `instructions`, `image`). Our cards do not care: both are turned into **one shape**, `{ id, title, line, text, image, tag }`, in one place, so every component after this can ignore the difference. Movies arrive in pages, so `loadDeck` reads the first page, then the others at once with `Promise.all` and `flatMap`. The `id` starts with the kind (`movies:1`, `meals:1`) because the two lists both have an item number 1, and later they will share one place to keep likes.

### Loading and the first card

The code here writes functions as [[arrow function|arrow functions]]: `const Name = () => { … }` does the same as `function Name() { … }`, and a body that is a single expression is returned without `return`.

Loading follows a common pattern. `useState` keeps a value and makes React draw the component again when it changes; here it holds a `status`. `useEffect` runs code after drawing, and again when a value in its list (`[attempt]`) changes: it asks for the cards, a `cancelled` guard ignores an answer that arrives too late, and a try-again button starts over. The app keeps the deck, and a list of what you have **seen** (`{ id, liked }`, oldest first). The cards left are the ones not seen yet, and the favorites are derived from the same list, so there is one source of truth:

```jsx file=src/App.jsx
import { useEffect, useState } from 'react'
import './App.css'
import { loadDeck } from './cards.js'

const App = () => {
  const [deck, setDeck] = useState({ status: 'loading', cards: [] })
  const [attempt, setAttempt] = useState(0)
  const [seen, setSeen] = useState([])

  useEffect(() => {
    let cancelled = false
    setDeck({ status: 'loading', cards: [] })
    loadDeck('movies')
      .then((cards) => !cancelled && setDeck({ status: 'ready', cards }))
      .catch(() => !cancelled && setDeck({ status: 'error', cards: [] }))
    return () => {
      cancelled = true
    }
  }, [attempt])

  const seenIds = seen.map((entry) => entry.id)
  const remaining = deck.cards.filter((card) => !seenIds.includes(card.id))
  const liked = deck.cards.filter((card) => seen.some((entry) => entry.id === card.id && entry.liked))
  const top = remaining[0]

  const swipe = (card, isLike) => setSeen([...seen, { id: card.id, liked: isLike }])
  // …
}

export default App
```

`attempt` is a number that only exists to be changed: bumping it re-runs the effect, which is how the "Try again" button works. The next part goes inside `App`, where the `// …` line is (`export default App` stays at the end of the file). In the JSX, one card with the two buttons:

```jsx file=src/App.jsx
return (
  <main className="swipe">
    <h1 className="swipe__title">Swipe Picker</h1>

    {deck.status === 'loading' && <p className="swipe__empty">Loading the cards…</p>}
    {deck.status === 'error' && (
      <p className="swipe__empty">
        The cards could not be loaded.{' '}
        <button type="button" className="swipe__button" onClick={() => setAttempt(attempt + 1)}>
          Try again
        </button>
      </p>
    )}

    {deck.status === 'ready' && (
      <div className="swipe__deck">
        <div className="swipe__stack">
          {top ? (
            <article className="swipe__card swipe__card--top">
              <img className="swipe__image" src={top.image} alt="" />
              <div className="swipe__body">
                <h2 className="swipe__name">{top.title}</h2>
                <p className="swipe__line">{top.line}</p>
                <p className="swipe__text">{top.text}</p>
              </div>
            </article>
          ) : (
            <p className="swipe__done">No more cards.</p>
          )}
        </div>
        <div className="swipe__buttons">
          <button type="button" className="swipe__round swipe__round--nope" aria-label="Nope" disabled={!top} onClick={() => swipe(top, false)}>
            ✕
          </button>
          <button type="button" className="swipe__round swipe__round--like" aria-label="Like" disabled={!top} onClick={() => swipe(top, true)}>
            ♥
          </button>
        </div>
      </div>
    )}
  </main>
)
```

Add a favorites list under it (a `<ul className="swipe__list">` right before `</main>`): for each card in `liked`, a row `<li key={card.id} className="swipe__item">` with a small `<img className="swipe__thumb">` and the title.

:::check Check
After a moment the first movie card shows with a poster, the year and the rating. "Like" and "Nope" bring the next card; liked ones collect in the favorites list. After the last card "No more cards." appears and both buttons are disabled. The beginner level is done: commit.
:::

:::mistake Common mistake
Keeping a separate `liked` list **and** an index into the deck, and updating both. Two lists that must agree will eventually disagree. One list of what happened (`seen`), and everything else calculated from it, cannot.
:::

## Intermediate level {level=2}

### Swiping with the pointer

A component gets its inputs as [[props]] (here `card`, `leaving` and `onLeave`). `useRef` gives a box that keeps a value (here where the drag started) without drawing anything again.

We use three pointer events, which work the same for mouse, pen and finger: **down** (the press), **move** and **up** (the release). What matters is what the numbers **mean**. While the pointer is down, the card follows it: `translate` by how far it moved, and `rotate` by a bit more the further it is, which gives the tilt. Past a threshold (110 pixels) a release means "decided". Make `src/components/SwipeCard.jsx` for the top card:

```jsx file=src/components/SwipeCard.jsx
import { useRef, useState } from 'react'

const THRESHOLD = 110
const clamp = (value, low, high) => Math.min(Math.max(value, low), high)

// The top card. A drag moves it; letting go past the threshold tells the deck to send it away (`onLeave`).
const SwipeCard = ({ card, leaving, onLeave }) => {
  const [drag, setDrag] = useState({ x: 0, y: 0, active: false })
  const start = useRef(null)

  const down = (event) => {
    if (leaving) return
    event.currentTarget.setPointerCapture(event.pointerId)
    start.current = { x: event.clientX, y: event.clientY }
    setDrag({ x: 0, y: 0, active: true })
  }

  const move = (event) => {
    if (!start.current) return
    setDrag({ x: event.clientX - start.current.x, y: event.clientY - start.current.y, active: true })
  }

  const up = () => {
    if (!start.current) return
    start.current = null
    if (Math.abs(drag.x) > THRESHOLD) onLeave(drag.x > 0 ? 1 : -1)
    setDrag({ x: 0, y: 0, active: false })
  }
  // …
```

The `leaving` prop is `0` normally, and `1` or `-1` while the card is flying off to the right or left. The card draws itself from one of two sources, which is the heart of the effect. This part goes where the `// …` line is, and finishes the file:

```jsx file=src/components/SwipeCard.jsx
// While it leaves (a drag, a button or a key) it flies off to the side; otherwise it follows the pointer.
const x = leaving ? leaving * 700 : drag.x
const y = leaving ? 0 : drag.y * 0.3
const style = {
  transform: `translate(${x}px, ${y}px) rotate(${x / 18}deg)`,
  transition: drag.active ? 'none' : 'transform 0.22s ease-out',
}
const mood = leaving ? leaving * 100 : drag.x
const likeOpacity = clamp(mood / THRESHOLD, 0, 1)
const nopeOpacity = clamp(-mood / THRESHOLD, 0, 1)

return (
  <article className="swipe__card swipe__card--top" style={style} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
    <img className="swipe__image" src={card.image} alt="" draggable={false} />
    <span className="swipe__stamp swipe__stamp--like" style={{ opacity: likeOpacity }}>YES</span>
    <span className="swipe__stamp swipe__stamp--nope" style={{ opacity: nopeOpacity }}>NOPE</span>
    <div className="swipe__body">
      <h2 className="swipe__name">{card.title}</h2>
      <p className="swipe__line">{card.line}</p>
      <p className="swipe__text">{card.text}</p>
    </div>
  </article>
)
}

export default SwipeCard
```

Look at the `transition`. While you drag it is `none`, so the card sticks to the pointer with no delay. As soon as you let go (`active` is false) it is `transform 0.22s`: if you did not pass the line, the card eases back to the middle, and if you did, it eases off to the side. The **same CSS transition** does both, because we only change the target. The YES stamp's opacity is the distance in pixels divided by the threshold, cut to 0..1: it fades in as you approach the line and is full at the line. `leaving * 100` makes the stamp full on a button press too.

### The deck: a stack, buttons and keys

`SwipeCard` only knows how to be dragged. Who sends it away is the **deck**, because the buttons and the arrow keys must be able to do it too. Its job: remember the direction while the card is flying (`leaving`), wait for the animation to finish (220 ms, the same as in the CSS), and only then tell the app the card is decided. `src/components/Deck.jsx`:

```jsx file=src/components/Deck.jsx
import { useEffect, useRef, useState } from 'react'
import SwipeCard from './SwipeCard.jsx'

// A stack of cards: the first one can be swiped, the next two peek out from behind it.
const Deck = ({ cards, onSwipe, onUndo, canUndo }) => {
  const [leaving, setLeaving] = useState(0) // 0 = nothing, 1 = off to the right, -1 = off to the left
  const timer = useRef(null)
  const top = cards[0]

  useEffect(() => () => clearTimeout(timer.current), [])

  // Let the card fly off first, then tell the app (after the animation).
  const leave = (dir) => {
    if (leaving || !top) return
    setLeaving(dir)
    timer.current = setTimeout(() => {
      setLeaving(0)
      onSwipe(top, dir > 0)
    }, 220)
  }

  const onKeyDown = (event) => {
    if (event.key === 'ArrowRight') leave(1)
    if (event.key === 'ArrowLeft') leave(-1)
  }

  return (
    <div className="swipe__deck" tabIndex={0} onKeyDown={onKeyDown} aria-label="Swipe right or left, or use the arrow keys.">
      <div className="swipe__stack">
        {cards
          .slice(1, 3)
          .map((card, i) => (
            <article key={card.id} className="swipe__card swipe__card--behind" style={{ transform: `translateY(${(i + 1) * 12}px) scale(${1 - (i + 1) * 0.05})`, zIndex: -i }}>
              <img className="swipe__image" src={card.image} alt="" />
            </article>
          ))
          .reverse()}
        {top ? <SwipeCard key={top.id} card={top} leaving={leaving} onLeave={leave} /> : <p className="swipe__done">No more cards.</p>}
      </div>
      <div className="swipe__buttons">
        <button type="button" className="swipe__round swipe__round--nope" aria-label="Nope" onClick={() => leave(-1)} disabled={!top}>
          ✕
        </button>
        <button type="button" className="swipe__round swipe__round--undo" aria-label="Undo" onClick={onUndo} disabled={!canUndo}>
          ↺
        </button>
        <button type="button" className="swipe__round swipe__round--like" aria-label="Like" onClick={() => leave(1)} disabled={!top}>
          ♥
        </button>
      </div>
    </div>
  )
}

export default Deck
```

Three details. **The stack:** the two cards behind the top are the next ones of the list, a little lower and smaller (`translateY` and `scale`, growing with `i`); `.reverse()` draws the farthest first, so the nearer one lies on top of it. When the top card is gone, the first of these simply becomes the new top and the others shift. **The `key={top.id}`:** a new key makes React build a fresh `SwipeCard` for the next card, with a clean drag state, instead of reusing the old one in mid-flight. **The timer:** it is kept in a ref and cleared when the deck goes away, so a card cannot be reported after the page is closed. `tabIndex={0}` lets the deck take the keyboard focus, so the arrow keys work after one Tab.

In `App`, import the deck (`import Deck from './components/Deck.jsx'`), replace the whole `<div className="swipe__deck">…</div>` element (with its buttons) with `<Deck cards={remaining} onSwipe={swipe} onUndo={undo} canUndo={seen.length > 0} />`, and add `const undo = () => setSeen(seen.slice(0, -1))`: undo is only "forget the last decision", and since the cards left are calculated, that card is back on top. This is what one source of truth gives you for free.

### Movies or dishes, and saving

Two small changes in `App`. The `seen` / `setSeen` lines below **replace** the old `const [seen, setSeen] = useState([])` line. `useLocalStorage` (ready in the exercise) is a [[custom hook]]: it works like `useState`, but also keeps the value in `localStorage`, the browser’s small text store that survives a reload. First, the kind is a state (and it is saved), and the effect reloads when it changes; `loadDeck(kind)` and `[kind, attempt]`:

```jsx file=src/App.jsx
import { KINDS, loadDeck } from './cards.js'
import { useLocalStorage } from './useLocalStorage.js'

// …in App:
const [kind, setKind] = useLocalStorage('swipe-kind', 'movies')
const [seenAll, setSeenAll] = useLocalStorage('swipe-seen', {}) // per kind: [{ id, liked }], oldest first
const seen = seenAll[kind] ?? []
const setSeen = (list) => setSeenAll({ ...seenAll, [kind]: list })

// …under the title, two buttons that switch the kind:
<div className="swipe__form" role="group" aria-label="What are we picking?">
  {KINDS.map((name) => (
    <button key={name} type="button" className={kind === name ? 'swipe__chip is-on' : 'swipe__chip'} aria-pressed={kind === name} onClick={() => setKind(name)}>
      {name}
    </button>
  ))}
</div>
```

Second, the decisions of both kinds are kept in **one object** keyed by kind (`{ movies: [...], meals: [...] }`), with a tiny `seen` / `setSeen` pair that reads and writes the current kind's part. One saved key, switching kinds never mixes them. (A hook that takes a changing key would have to reread on every change, which our simple `useLocalStorage` does not do; an object avoids the problem.) Add a "Start over" button that shows when the deck is empty: `onClick={() => setSeen([])}`.

:::check Check
Drag the top card a little and let go: it springs back. Drag right past the line: a green YES shows, and the card flies off while the next slides up behind it. Drag left: the red NOPE. The heart, the cross and the arrow keys do the same; the undo button brings the last card back. Switch to dishes: a new deck, with separate progress. Reload: where you were is remembered. The intermediate level is done: commit.
:::

:::mistake Common mistake
Calling `onSwipe` right away at the release. The new top card then appears instantly and the old card vanishes with no animation. Let the card fly first (`leaving`), and report after the transition's time. And do not forget `touch-action: none` on the card, or a finger swipe scrolls the page instead.
:::

## Advanced level {level=3}

### Filtering the deck

Every card has a `tag`: the decade for movies (`2010s`), the cuisine for dishes (`Italian`). A filter is a **view** of the deck, never a change to it: the tags to choose from are the distinct tags of the loaded cards, and the remaining cards are narrowed by the chosen one (the new `remaining` line replaces the old one):

```jsx file=src/App.jsx
const [tag, setTag] = useState('all')

// …in the effect that loads (start of the effect):
setTag('all')

// …below the seen ids:
const tags = [...new Set(deck.cards.map((card) => card.tag))]
const remaining = deck.cards.filter((card) => !seenIds.includes(card.id) && (tag === 'all' || card.tag === tag))

// …next to the kind buttons:
<select className="swipe__input swipe__select" value={tag} onChange={(event) => setTag(event.target.value)} aria-label="Filter">
  <option value="all">Filter: All</option>
  {tags.map((name) => (
    <option key={name} value={name}>
      {name}
    </option>
  ))}
</select>
```

The favorites list still uses all cards, so filtering never hides what you liked. When the kind changes, the old tag (`Italian`) would not exist in the new deck, so the effect resets it to `all`.

### A room for two

Now the interesting part: two people, one decision. A real app would use a server and a socket. We have something clever and free in the browser: **every tab of the same site shares the same `localStorage`**, and the browser sends a `storage` event to the **other** tabs whenever it changes. So two tabs that agree on a room name can share a record of likes, live, with no server at all. We put this in a [[custom hook]], a function of your own whose name starts with `use` and that uses other hooks. Create `src/useRoom.js`:

```js file=src/useRoom.js
import { useEffect, useState } from 'react'

// A "room" is a name two people type in. Their likes are kept in localStorage under that name, and the browser's `storage`
// event tells every OTHER tab of the same site when it changes: so two tabs share state live, with no server.
const key = (room) => `swipe-room:${room}`

const read = (room) => {
  try {
    return JSON.parse(localStorage.getItem(key(room))) ?? {}
  } catch {
    return {}
  }
}

// Each tab is one "person": a short random name, kept while the tab lives.
const whoAmI = () => {
  let who = sessionStorage.getItem('swipe-who')
  if (!who) {
    who = Math.random().toString(36).slice(2, 6)
    sessionStorage.setItem('swipe-who', who)
  }
  return who
}

export const useRoom = (room) => {
  const [votes, setVotes] = useState(() => (room ? read(room) : {}))
  const [who] = useState(whoAmI)

  useEffect(() => {
    if (!room) return
    setVotes(read(room))
    const onStorage = (event) => {
      if (event.key === key(room)) setVotes(read(room))
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [room])

  const like = (id) => {
    if (!room) return
    const next = read(room)
    next[id] = [...new Set([...(next[id] ?? []), who])]
    localStorage.setItem(key(room), JSON.stringify(next))
    setVotes(next)
  }

  // A match: at least two different people liked it.
  const matches = room ? Object.keys(votes).filter((id) => votes[id].length >= 2) : []
  return { like, matches, people: new Set(Object.values(votes).flat()).size }
}
```

The record in storage looks like `{ 'movies:3': ['k2fz', 'p9qa'] }`: for each card, who liked it. A tab is one "person" (its random name lives in `sessionStorage`, which is private to the tab, unlike `localStorage`). `like` reads the latest record, **adds** this person (a `Set` keeps one entry per person), and writes it back. A match is a card with two or more names. The `storage` event listener is the live part: when the other tab writes, this one re-reads. (The event never fires in the tab that did the writing, which is why `like` also calls `setVotes` itself.)

Wire it into `App`: a text field for the room name (saved, so it is there after a reload), the hook with the cleaned-up name, a call to `shared.like(card.id)` when a swipe is a like, and the matches as a list (the new `swipe` replaces the old one):

```jsx file=src/App.jsx
import { useRoom } from './useRoom.js'

// …in App:
const [room, setRoom] = useLocalStorage('swipe-room-name', '')
const shared = useRoom(room.trim().toLowerCase())
const matches = deck.cards.filter((card) => shared.matches.includes(card.id))

const swipe = (card, isLike) => {
  setSeen([...seen, { id: card.id, liked: isLike }])
  if (isLike) shared.like(card.id)
}

// …in the JSX:
<input className="swipe__input" value={room} onChange={(event) => setRoom(event.target.value)} placeholder="Room" aria-label="Room" />
{room.trim() && <CardList title="Matches" cards={matches} empty="No matches yet." />}
```

`CardList` is a small component you write once and use twice: a heading with a count, and either the empty text or a list of rows (thumbnail, title, line):

```jsx file=src/components/CardList.jsx
const CardList = ({ title, cards, empty }) => (
  <section className="swipe__panel">
    <h2 className="swipe__heading">
      {title} <span className="swipe__count">{cards.length}</span>
    </h2>
    {cards.length === 0 ? (
      <p className="swipe__meta">{empty}</p>
    ) : (
      <ul className="swipe__list">
        {cards.map((card) => (
          <li key={card.id} className="swipe__item">
            <img className="swipe__thumb" src={card.image} alt="" />
            <span>
              <strong>{card.title}</strong>
              <span className="swipe__line"> {card.line}</span>
            </span>
          </li>
        ))}
      </ul>
    )}
  </section>
)

export default CardList
```

In `App`, import it (`import CardList from './components/CardList.jsx'`), and replace the earlier favorites list with `<CardList title="Favorites" cards={liked} empty="No favorites yet." />`.

:::check Check
Pick dishes, choose "Italian" in the filter: only those cards are left. Switch back to "All". Now type the room name `friday` and, in a second tab of the same page, type `friday` as well. Like a movie in each tab: the "Matches" list in both tabs shows it as soon as the second like happens, without a reload. Liking different movies makes no match. The lesson is done: commit.
:::

:::try Try it
Add a "Details" line that opens the full text of the card, or count the swipes per day. A real shared room for two people on different computers needs a server that both reach; the `storage` trick only works between tabs of one browser, so for real friends you would swap `useRoom`'s inside for a server and keep everything else as it is.
:::

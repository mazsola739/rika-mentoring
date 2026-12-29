# What we build

A typing speed test: a passage is shown, you type it, and the app measures how fast and how accurately you did. It is a small
app with a big lesson in it: the stopwatch. **Time** is the new ingredient. When does the clock start? Where do you keep a value
that changes but should not redraw the screen? How do you stop a timer? These questions lead to `useRef`, `setInterval` and the
cleanup function of `useEffect`.

The passages are in `src/passages.js`, written for this lesson, so there is nothing to download.

:::levels
- Type a passage, measure the time, and show the characters per minute. | about 1.5 hours
- Live colouring of every character, words per minute and accuracy, and a timed mode (30 or 60 seconds). | about 2 hours
- A history of your results with your best, saved in the browser and drawn as a small bar chart. | about 1.5 hours
:::

**Helpful to know (recommended, not required):** components, props, state, `useEffect` and `localStorage`. Each is explained where it first appears.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 16-typing-test/start https://github.com/mazsola739/rika-mentoring.git typing-test
cd typing-test
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `typing-test` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows the title "Typing Speed Test". `src/App.css` is ready (classes `typing`, `typing__text`, …),
`src/passages.js` holds five passages (an array of texts: add your own), and `src/useLocalStorage.js` is a ready [[hook]] that keeps a value in the browser (used at the advanced level).
:::

### A passage and a box

Pick a random passage when the app starts, and let the user type into a text box. The passage is [[state]] (`useState`: a value the component remembers; changing it draws the screen again. It must stay the same
while typing, but a new one comes after "Again"), and so is the typed text. `useState(() => pick(PASSAGES))` passes a **function**:
React calls it once, at the first draw, so a new random passage is not picked on every draw.

```jsx file=src/App.jsx
import { useState } from 'react'
import './App.css'
import { PASSAGES } from './passages.js'

const pick = (list) => list[Math.floor(Math.random() * list.length)]

function App() {
  const [text] = useState(() => pick(PASSAGES))
  const [typed, setTyped] = useState('')

  return (
    <main className="typing">
      <h1 className="typing__title">Typing Speed Test</h1>
      <p className="typing__text">{text}</p>
      <textarea
        className="typing__input typing__area"
        value={typed}
        placeholder="Start typing, the clock starts at the first letter…"
        autoFocus
        aria-label="Typing Speed Test"
        onChange={(event) => setTyped(event.target.value)}
      />
    </main>
  )
}

export default App
```

`Math.random()` is a number from 0 up to (not including) 1; times the length and rounded down it is a valid index of the list.

:::check Check
A passage appears, and the box under it is focused: typing shows your text. Reload a few times: different passages.
:::

### The stopwatch

When does the clock start? At the **first** letter, not when the page opens. We need to remember that moment, but no screen
shows it, so it does not belong in state (changing state redraws the page, and here there is nothing to redraw). For a value that
must survive between draws without causing one, React has `useRef`: a box with a `.current` value that you can read and change
freely.

:::concept useRef
`useRef(initial)` gives an object `{ current: initial }` that stays the same object on every draw. Changing `ref.current` does
**not** redraw the component. Two uses: holding a value that no screen shows (a start time, a timer's number), and pointing to an
element of the page (`<textarea ref={inputRef}>`, then `inputRef.current.focus()`).
:::

We also need to know where we are: `'idle'` (nothing typed yet), `'running'`, `'done'` (the whole passage typed). The result is the
time between the first letter and the last. Replace the state lines and the handler in `App`:

```jsx file=src/App.jsx
import { useRef, useState } from 'react'

// …inside App:
const [text, setText] = useState(() => pick(PASSAGES))
const [typed, setTyped] = useState('')
const [status, setStatus] = useState('idle') // idle, running, done
const [elapsed, setElapsed] = useState(0) // milliseconds
const startRef = useRef(0) // when the first letter was typed
const inputRef = useRef(null)

const onType = (event) => {
  if (status === 'done') return
  const value = event.target.value
  if (status === 'idle') {
    startRef.current = Date.now()
    setStatus('running')
  }
  setTyped(value)
  if (value.length >= text.length) {
    setElapsed(Date.now() - startRef.current)
    setStatus('done')
  }
}

// …in the JSX, the textarea gets:
<textarea ref={inputRef} … onChange={onType} />
```

`Date.now()` is the current time as a number of milliseconds, so subtracting two of them gives a duration. The passage is
finished when the typed text is as long as the passage, correct or not: a typo does not block you, it only costs accuracy later.

### The result and "Again"

Characters per minute is the number of typed characters divided by the minutes it took. `elapsed` is in milliseconds, so a minute
is `60000` of them. We show the result when the status is `'done'`, with a button that starts a new round:

```jsx file=src/App.jsx mark=1-8,12-17
const restart = () => {
  setText(pick(PASSAGES))
  setTyped('')
  setStatus('idle')
  setElapsed(0)
  inputRef.current.focus()
}

const cpm = Math.round(typed.length / (Math.max(elapsed, 1000) / 60000))

// …in the JSX, under the textarea:
{status === 'done' && (
  <div className="typing__result">
    <span>{cpm} characters per minute</span>
    <button type="button" className="typing__button" onClick={restart}>Again</button>
  </div>
)}
```

`Math.max(elapsed, 1000)` guards against dividing by a tiny time (a pasted passage would give an absurd speed).

:::check Check
Type the whole passage: at the last character a green box shows "NN characters per minute" with an "Again" button; typing more
changes nothing. "Again" gives a new passage, an empty box and a focused cursor. Commit the beginner level.
:::

:::mistake Common mistake
Putting the start time in state, `useState(0)` and `setStart(Date.now())`. It works, but every change redraws the page for nothing,
and, worse, reading it right after setting it gives the **old** value (state changes arrive at the next draw). A ref changes at
once.
:::

## Intermediate level {level=2}

### Colour every character

A typing test is much better when you see your mistakes while typing. Split the passage into characters, and give each a class:
`correct`, `wrong`, `current` (the one to type next) or `pending`. A component of its own, `src/components/Passage.jsx`:

```jsx file=src/components/Passage.jsx mark=2-3,5-9
// The text to type, one <span> per character, coloured by how it was typed.
function Passage({ text, typed }) {
  return (
    <p className="typing__text">
      {[...text].map((char, i) => {
        let state = 'pending'
        if (i < typed.length) state = typed[i] === char ? 'correct' : 'wrong'
        else if (i === typed.length) state = 'current'
        return (
          <span key={i} className={`typing__char is-${state}`}>
            {char}
          </span>
        )
      })}
    </p>
  )
}

export default Passage
```

`[...text]` makes an array of the characters. The index is a fine `key` here: the list never gets reordered, it only changes colour.
In `App`, replace the `<p className="typing__text">` line with `<Passage text={text} typed={typed} />` (and import it).

:::check Check
While typing, the correct letters turn green, a wrong one gets a red background, and the next one has an underline. Delete a
letter with ++Backspace++: it goes back to normal.
:::

### Words per minute and accuracy

Typists measure speed in **words per minute**, where a "word" is, by convention, five characters (so that long and short words
do not matter). Only **correct** characters count, otherwise random typing would win. **Accuracy** is correct characters
divided by typed characters. Put the calculation in its own file, `src/stats.js`, a plain function that can be tested alone:

```jsx file=src/stats.js
// How well the text was typed after `ms` milliseconds.
export function speed(typed, text, ms) {
  const correct = [...typed].filter((char, i) => char === text[i]).length
  const minutes = Math.max(ms, 1000) / 60000 // never divide by a tiny time
  return {
    cpm: Math.round(typed.length / minutes),
    wpm: Math.round(correct / 5 / minutes), // a "word" is 5 characters by convention
    accuracy: typed.length === 0 ? 100 : Math.round((correct / typed.length) * 100),
  }
}
```

In `App` it replaces the `cpm` line: `const result = speed(typed, text, elapsed)`. Show the three numbers above the passage:

```jsx file=src/App.jsx mark=1,3-17,19
import { speed } from './stats.js'

// …in the JSX, under the title:
<dl className="typing__stats">
  <div className="typing__stat">
    <dt>Time</dt>
    <dd>{Math.floor(elapsed / 1000)} s</dd>
  </div>
  <div className="typing__stat">
    <dt>Words/min</dt>
    <dd>{result.wpm}</dd>
  </div>
  <div className="typing__stat">
    <dt>Accuracy</dt>
    <dd>{result.accuracy}%</dd>
  </div>
</dl>

// …and the result text becomes: {result.wpm} words per minute, {result.accuracy}% accuracy
```

Right now the numbers stay at zero until the end, because `elapsed` is only set when the passage is finished. The clock must tick.

### A running clock

While the status is `'running'`, look at the time ten times a second with `setInterval`, a function that calls another again and
again. A timer is something to start and to **stop**: the cleanup function of `useEffect` is exactly the place. ([[useEffect]] runs code after React has drawn the screen, again when a value in its list changes; the function it returns is the cleanup, run before the next run and when the component goes away.) Without it, every
restart would leave another timer running forever.

```jsx file=src/App.jsx mark=1-6
// The clock: while running, look at the time ten times a second.
useEffect(() => {
  if (status !== 'running') return
  const timer = setInterval(() => setElapsed(Date.now() - startRef.current), 100)
  return () => clearInterval(timer)
}, [status])
```

The effect starts a timer when the status becomes `'running'`; when the status changes again (to `'done'`) React first runs the
returned cleanup, which stops it. Why only ten times a second, not on every tick of the screen? Every `setElapsed` redraws the
page, and a hundred milliseconds is fine enough for a clock that shows whole seconds; the passage itself is redrawn on every key
anyway. (Add `useEffect` to the `react` import at the top of `App.jsx`.)

:::check Check
While typing, the time counts up, and "Words/min" and "Accuracy" move with you. When you finish, everything stops. "Again" resets
the numbers to 0. Check in the React or browser tools that there is only one timer: restart a few times, and the clock does not speed up.
:::

### 30 and 60 seconds

A second mode: instead of a fixed passage, type as much as you can in 30 or 60 seconds. The mode is state; a timed round has a
**limit**, and the clock stops itself when it is reached. A timed round needs enough text for a fast typist, so it joins three
passages. The three buttons restart the round in a new mode:

```jsx file=src/App.jsx mark=1-4,6-7,9-14,16-19,22-35
const MODES = ['passage', 30, 60]
// A timed round joins three passages, so a fast typist does not run out of text.
const makeText = (mode) => Array.from({ length: mode === 'passage' ? 1 : 3 }, () => pick(PASSAGES)).join(' ')

// …inside App, under the other useState lines (before the effects):
const [mode, setMode] = useState('passage')
const limit = mode === 'passage' ? null : mode * 1000 // milliseconds, or null

const restart = (nextMode = mode) => {
  setMode(nextMode)
  setText(makeText(nextMode))
  // …the rest as before
}

// The clock: no more than the limit.
const timer = setInterval(() => setElapsed(Math.min(Date.now() - startRef.current, limit ?? Infinity)), 100)
// …and the effect's dependencies are now [status, limit]

// A timed round ends when the time is up.
useEffect(() => {
  if (status === 'running' && limit && elapsed >= limit) setStatus('done')
}, [status, elapsed, limit])

// …in the JSX, under the title:
<div className="typing__modes">
  {MODES.map((name) => (
    <button
      key={name}
      type="button"
      className={mode === name ? 'typing__mode is-active' : 'typing__mode'}
      aria-pressed={mode === name}
      onClick={() => restart(name)}
    >
      {name === 'passage' ? 'Passage' : `${name} s`}
    </button>
  ))}
</div>
```

Two details: the initial `useState(() => pick(PASSAGES))` becomes `useState(() => makeText('passage'))`, and the time box shows what is
**left** in a timed mode: `limit ? Math.ceil((limit - elapsed) / 1000) : Math.floor(elapsed / 1000)`. The button's `onClick` is
`() => restart(name)`, not `restart` (which would pass the click event as the mode), and the `onClick={restart}` of the "Again"
button becomes `() => restart()` for the same reason.

:::check Check
Choose "30 s": the time counts down from 30 after the first letter, and at 0 the round ends with the result, even in the middle
of a word. "Passage" returns to the one-passage mode.
:::

## Advanced level {level=3}

### A history of results

Improvement is motivating only if you can see it. When a round ends, add its result to a list that is saved in the browser (the
last 20 are kept). `useLocalStorage(name, start)` works like `useState`, but also saves the value in the browser's `localStorage`, so it survives a refresh. An effect that runs when the status **becomes** `'done'` is the right moment:

```jsx file=src/App.jsx mark=1,4,6-10
import { useLocalStorage } from './useLocalStorage.js'

// …inside App:
const [history, setHistory] = useLocalStorage('typing-history', [])

// When a round ends, its result goes into the history (the last 20 are kept).
useEffect(() => {
  if (status !== 'done') return
  setHistory((old) => [...old, { ...speed(typed, text, elapsed), mode, at: Date.now() }].slice(-20))
}, [status])
```

`slice(-20)` keeps the last twenty items. The effect lists only `status` as its dependency on purpose: it must run once when the
round ends, not again whenever `typed` or `elapsed` changes (they do not change any more after the end, but the intention is
clearer this way; your editor may warn about it, and a comment explains why). Each result has an `at` time, which doubles as a
unique `key`.

:::check Check
Finish a round and refresh the page, then finish another: nothing is lost. In the developer tools, **Application** → **Local
Storage**, the entry `typing-history` holds a list of results.
:::

### Best result and a bar chart

Below the typing area, a small chart: a bar for each saved result, as high as its words per minute compared with the best one.
There is no library; a bar is a `<div>` with a height in percent, and CSS (`typing__chart`) lines them up:

```jsx file=src/App.jsx
const best = Math.max(1, ...history.map((item) => item.wpm))

// …in the JSX, after the result box:
<section className="typing__history">
  <h2 className="typing__status">Your latest results</h2>
  {history.length === 0 ? (
    <p className="typing__status">No results yet.</p>
  ) : (
    <>
      <div className="typing__chart">
        {history.map((item) => (
          <div key={item.at} className="typing__bar" style={{ height: `${(item.wpm / best) * 100}%` }} title={`${item.wpm}`} />
        ))}
      </div>
      <p className="typing__status">Best: {best} words per minute</p>
      <button type="button" className="typing__button typing__button--ghost" onClick={() => setHistory([])}>
        Clear history
      </button>
    </>
  )}
</section>
```

`Math.max(...list)` spreads the list into separate arguments; the `1` is there so an empty list (or all zeros) never divides by
zero. The `style` prop takes an **object** (`{ height: '40%' }`), not a text, and the property names are camelCase.

:::check Check
After a few rounds the bars grow and shrink with your results; the tallest bar is your best, and the "Best" line agrees. "Clear
history" empties everything.
:::

:::try Try it
Add your own passage to `src/passages.js` and see it come up. Or colour the bars of each mode differently (30 s, 60 s, passage) with
a class from `item.mode`. A multiplayer race and a live chart need a real-time server; a first step is to draw the speed for
every second of the current round as a growing list of bars.
:::

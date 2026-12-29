# What we build

A word-guessing game, the kind where you get six tries to find a hidden five-letter word, and after every try each letter tells you
whether it is in the right place, in the word but elsewhere, or not in the word at all. We call ours **Five Letters**: a game
with its own word list and its own name. A game is a different kind of app from a form or a list: it reacts to the **keyboard
anywhere on the page** (not to a field), its state is a grid, and the interesting part is not the screen but the **rules**, which
we write as plain functions.

:::levels
- A six-by-five grid, typing on the keyboard, colored feedback, and a win or a loss. | about 2.5 hours
- An on-screen keyboard that shows what you know, a check that the guess is a real word, and a flip animation. | about 2 hours
- A daily word (the same for everyone), statistics and streaks, and results shared as an emoji grid. | about 2 hours
:::

**Helpful to know (recommended, not required):** components, props, state and `useEffect` with a cleanup. Each is explained where it first appears.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 19-wordle/start https://github.com/mazsola739/rika-mentoring.git wordle
cd wordle
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `wordle` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows the title "Five Letters". `src/App.css` is ready (classes `five`, `five__tile`, `five__key`, … including the
animations). `src/words.js` holds a list of 77 five-letter English words, written for this lesson; the sample words are in English, and
you can replace them with your own. `src/useLocalStorage.js` is a ready [[hook]] that keeps a value in the browser (used at the advanced level).
:::

### The grid

Six tries, five letters: six rows of five tiles. The game state is three things: the secret word (`answer`), the guesses already made
(`guesses`, an array of texts), and the word being typed (`current`). Each is [[state]] (`useState`: a value the component remembers; changing it draws the screen again). We build the grid with `Array.from({ length: 6 }, …)`, which makes an
array of a given length without writing it out. Row by row: a finished row shows its guess, the next row shows `current`, the rest
stay empty. Create `src/components/Board.jsx`:

```jsx file=src/components/Board.jsx
// Six rows of five tiles: the guesses so far, the word being typed, and empty rows.
function Board({ guesses, current }) {
  return (
    <div className="five__board" role="grid">
      {Array.from({ length: 6 }, (_, row) => {
        const done = row < guesses.length
        const word = done ? guesses[row] : row === guesses.length ? current : ''
        return (
          <div key={row} className="five__row" role="row">
            {Array.from({ length: 5 }, (_, col) => (
              <div key={col} role="gridcell" className={word[col] ? 'five__tile is-filled' : 'five__tile'}>
                {word[col]}
              </div>
            ))}
          </div>
        )
      })}
    </div>
  )
}

export default Board
```

`word[col]` is the letter at that place, or `undefined` for an empty tile (which React renders as nothing). The `role` attributes tell
assistive technology that this is a table-like grid. `guesses` and `current` are [[props]], inputs the component gets from `App`; each `key` is a unique value by which React tells list items apart. In `App`:

```jsx file=src/App.jsx mark=1-4,6,9-12,19-20
import { useState } from 'react'
import './App.css'
import Board from './components/Board.jsx'
import { WORDS } from './words.js'

const randomWord = () => WORDS[Math.floor(Math.random() * WORDS.length)]

function App() {
  const [answer, setAnswer] = useState(randomWord)
  const [guesses, setGuesses] = useState([])
  const [current, setCurrent] = useState('')

  return (
    <main className="five">
      <h1 className="five__title">Five Letters</h1>
      <Board guesses={guesses} current={current} />
    </main>
  )
}

export default App
```

(`useState(randomWord)` passes the **function**, so the random word is picked once, at the start.)

:::check Check
Six rows of five empty tiles. Temporarily start with `useState(['apple', 'grape'])` for `guesses` to see two filled rows (then put
`[]` back).
:::

### Typing on the keyboard

The game listens to the keyboard of the **whole page**, not to a text field, so we attach a `keydown` listener to the `window`
in an effect (and remove it in the cleanup). One function, `handleKey`, knows what each key does: a letter is added (up to five),
Backspace removes the last one, Enter hands in the guess when it has five letters.

```jsx file=src/App.jsx mark=1,3-12,14-23
import { useEffect, useState } from 'react'

// …inside App:
const handleKey = (key) => {
  if (key === 'Backspace') setCurrent(current.slice(0, -1))
  else if (key === 'Enter') submit()
  else if (/^[a-z]$/i.test(key) && current.length < 5) setCurrent(current + key.toLowerCase())
}

const submit = () => {
  if (current.length < 5) return
  setGuesses([...guesses, current])
  setCurrent('')
}

// No dependency list: the listener is attached again after every draw, so it always sees the current state.
useEffect(() => {
  const onKeyDown = (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    handleKey(event.key)
  }
  window.addEventListener('keydown', onKeyDown)
  return () => window.removeEventListener('keydown', onKeyDown)
})
```

`/^[a-z]$/i.test(key)` is a [[regular expression]]: "exactly one letter from a to z, upper or lower case". Without it, keys like `Shift` or `ArrowLeft`
(whose `event.key` is a long name) would be typed. [[useEffect]] runs code after React has drawn the screen; the function it returns (the cleanup) runs before the next run. An effect **without** a dependency list runs after every draw: the old
listener is removed and a new one, which has seen the latest `current` and `guesses`, is attached. That is cheap, and simpler than
tracking which values the handler needs. (The `useState(randomWord)` can stay; the `answer` is not used yet.)

:::check Check
Type letters on the keyboard: they appear in the current row. Backspace removes one. Enter on a five-letter word moves it to a finished row, and
the next row starts. Hold ++Ctrl++ + ++R++: the page reloads and no letter is typed.
:::

### Colored feedback

The rule is the heart of the game, so it gets its own plain function, in its own file, that you can test without any screen. For each letter
of a guess: **correct** if the same letter is in the same place, **present** if the letter is in the answer elsewhere, **absent** if not. One
trap: with repeated letters, a guess of `speed` against `abide` must not color both `e`s yellow when the answer has only one. So we
work in two passes, and each letter of the answer can be "claimed" only once. Create `src/evaluate.js`:

```jsx file=src/evaluate.js mark=3-4,6-11,12-19
// How every letter of a guess relates to the answer: 'correct' (right place), 'present' (in the word, elsewhere)
// or 'absent'. Two passes, so that a repeated letter is only coloured as often as it really occurs.
export function evaluate(guess, answer) {
  const result = Array(5).fill('absent')
  const left = [...answer] // the answer's letters that no guess letter has claimed yet

  for (let i = 0; i < 5; i++) {
    if (guess[i] === answer[i]) {
      result[i] = 'correct'
      left[i] = null
    }
  }
  for (let i = 0; i < 5; i++) {
    if (result[i] === 'correct') continue
    const at = left.indexOf(guess[i])
    if (at !== -1) {
      result[i] = 'present'
      left[at] = null
    }
  }
  return result
}
```

The first pass marks the exact hits and crosses those letters out of `left`. The second pass looks, for each remaining letter, whether
it is still in `left` (not yet claimed), and crosses it out when it is. Use it in `Board`: the finished rows get a class from the
result, which the CSS turns into green, yellow and gray (and a flip animation):

```jsx file=src/components/Board.jsx mark=1,3,6,10-12
import { evaluate } from '../evaluate.js'

// …Board takes the answer too: function Board({ guesses, current, answer }), and in the row:
const states = done ? evaluate(word, answer) : []

// …and the tile:
<div
  key={col}
  role="gridcell"
  className={`five__tile${word[col] ? ' is-filled' : ''}${done ? ` is-${states[col]}` : ''}`}
  style={{ '--col': col }}
>
```

`style={{ '--col': col }}` sets a [[CSS custom property|custom properties]] on every tile; the CSS uses it as an `animation-delay`, so the tiles
flip one after the other, left to right. In `App`, pass the answer: `<Board guesses={guesses} current={current} answer={answer} />`.

:::check Check
To test the colors, put a fixed `answer` in for a moment: `useState('apple')`. Guess `plane`: five tiles flip, `p`, `l` and `a` yellow, `e` green (it is in the right place),
`n` gray. Guess `apple`: all green. Guess `eerie` and look at the three `e`s: the answer has only one, so only the last one turns green and the other two stay gray. Put `randomWord` back.
:::

### Winning and losing

The game is won when the guesses include the answer, and lost when six guesses are used up without it. Neither needs state of its own: both
follow from what we have (**derived**). Once the game is over, the keys do nothing, and we show a message and a button for a new
game:

```jsx file=src/App.jsx
const won = guesses.includes(answer)
const lost = !won && guesses.length === 6
const over = won || lost

// …at the start of handleKey:
if (over) return

// …a new game:
const newGame = () => {
  setAnswer(randomWord())
  setGuesses([])
  setCurrent('')
}

// …in the JSX, under the board:
<p className="five__message" aria-live="polite">
  {won ? 'You got it!' : lost ? `Out of tries. The word was ${answer.toUpperCase()}` : ''}
</p>
{over && (
  <div className="five__actions">
    <button type="button" className="five__button" onClick={newGame}>New game</button>
  </div>
)}
```

`aria-live="polite"` makes a screen reader say the message when it appears, without anyone having to move to it.

:::check Check
Win a game: "You got it!" and the button. Lose one (six wrong words): the answer is shown. "New game" resets the board. After the game is
over, typing does nothing. Commit the beginner level.
:::

:::mistake Common mistake
Checking the colors with one pass (`guess.includes(letter)`): a repeated letter is then colored yellow as many times as it occurs in the
guess, and the player is told something false. When a rule has a special case, write the special case into a test (or a manual check, as above).
:::

## Intermediate level {level=2}

### An on-screen keyboard

A keyboard on the screen helps those on a phone, and it also **remembers** for you: each letter takes the color of the best thing learned about
it. "Best": a letter once found `correct` stays green even if another guess had it as `present`. We rank the three states, and the
letter keeps the highest. Add to `src/evaluate.js`:

```jsx file=src/evaluate.js mark=1,3-11
const RANK = { absent: 1, present: 2, correct: 3 }

// The best thing we know about every letter used so far: { a: 'absent', b: 'correct', … }.
export function letterStates(guesses, answer) {
  const states = {}
  for (const guess of guesses) {
    evaluate(guess, answer).forEach((state, i) => {
      if (!states[guess[i]] || RANK[state] > RANK[states[guess[i]]]) states[guess[i]] = state
    })
  }
  return states
}
```

Then the keyboard, `src/components/Keyboard.jsx`: three rows of buttons, generated from arrays (`[...'qwertyuiop']` spreads a text into its letters):

```jsx file=src/components/Keyboard.jsx
const ROWS = [[...'qwertyuiop'], [...'asdfghjkl'], ['Enter', ...'zxcvbnm', 'Backspace']]
const LABELS = { Enter: 'Enter', Backspace: '⌫' }

// An on-screen keyboard whose letters take the colour of what we know about them.
function Keyboard({ states, onKey }) {
  return (
    <div className="five__keyboard" onMouseDown={(event) => event.preventDefault()}>
      {ROWS.map((row, i) => (
        <div key={i} className="five__keys">
          {row.map((key) => (
            <button
              key={key}
              type="button"
              className={`five__key${key.length > 1 ? ' five__key--wide' : ''}${states[key] ? ` is-${states[key]}` : ''}`}
              onClick={() => onKey(key)}
            >
              {LABELS[key] ?? key}
            </button>
          ))}
        </div>
      ))}
    </div>
  )
}

export default Keyboard
```

`LABELS[key] ?? key` shows a symbol for Backspace and the key itself for the rest. The keyboard does not know the game: it calls
`onKey` with `'a'`, `'Enter'` or `'Backspace'`, exactly what `event.key` gives, so the **same** `handleKey` serves both. The `preventDefault()` in the `onMouseDown` line stops a mouse click from giving the button the focus: otherwise the next ++Enter++ on the real keyboard would press the last clicked button again. In `App`:

```jsx file=src/App.jsx mark=1-2,5
import Keyboard from './components/Keyboard.jsx'
import { evaluate, letterStates } from './evaluate.js'

// …in the JSX, under the message:
<Keyboard states={letterStates(guesses, answer)} onKey={handleKey} />
```

:::check Check
Click the letters: they appear on the board, and the keyboard works the same as the real one. After a guess, the letters on the screen keyboard
get green, yellow or gray. A letter that was green stays green.
:::

### Only real words

Without a check, `qqqqq` is a "guess". Two rules: the guess needs five letters, and it must be in the word list. When it breaks one, we show
a short message and **shake** the row. The message is state; the shake is a state that turns itself off after 400 ms (`setTimeout`), and the CSS
class `is-shaking` (ready in `App.css`) plays a quick left-right movement:

```jsx file=src/App.jsx
const [message, setMessage] = useState('')
const [shake, setShake] = useState(false)

const flash = (text) => {
  setMessage(text)
  setShake(true)
  setTimeout(() => setShake(false), 400)
}

// …the first lines of submit:
if (current.length < 5) return flash('Not enough letters.')
if (!WORDS.includes(current)) return flash('Not in the word list.')

// …and in the JSX: <Board … shake={shake} />, and the message line shows `message` when the game is not over:
{won ? 'You got it!' : lost ? `Out of tries. The word was ${answer.toUpperCase()}` : message}
```

In `Board`, take `shake` as a prop and give the **current** row the class: `className={shake && row === guesses.length ? 'five__row is-shaking' : 'five__row'}`.
Clear the message when a guess is accepted: `setMessage('')` in `submit`, after `setCurrent('')`.

:::check Check
Press Enter with three letters: "Not enough letters." and the row shakes. Type `qqqqq`, Enter: "Not in the word list.". A real word is accepted and
the message disappears. Commit the intermediate level.
:::

## Advanced level {level=3}

### The word of the day

`useLocalStorage(name, start)` works like `useState`, but also saves the value in the browser's `localStorage`, so it survives a refresh. A shared puzzle is more fun: everyone gets the **same** word on the same day, with no server. The day number (days since 1970) picks a place in
the list, and everyone's computer calculates the same number. The day's date also lets us save today's guesses: close the tab, and
today's game is still there; tomorrow it is a new one.

```jsx file=src/App.jsx
import { useLocalStorage } from './useLocalStorage.js'

// …above App, under randomWord:
const todayISO = () => new Date().toISOString().slice(0, 10)
// The same word for everybody on the same day: the day number picks a place in the list.
const dailyWord = (date) => WORDS[Math.floor(new Date(`${date}T00:00:00Z`).getTime() / 86400000) % WORDS.length]

// …inside App, in place of the earlier useState lines of answer and guesses:
const today = todayISO()
const [saved, setSaved] = useLocalStorage('five-daily', { date: '', guesses: [] })
const [daily, setDaily] = useState(true)
const [answer, setAnswer] = useState(() => dailyWord(today))
const [guesses, setGuesses] = useState(() => (saved.date === today ? saved.guesses : []))

// …the end of submit, from the old setGuesses line, becomes:
const next = [...guesses, current]
setGuesses(next)
setCurrent('')
setMessage('')
if (daily) {
  setSaved({ date: today, guesses: next })
}
```

In `submit` the new list needs a name, `const next = [...guesses, current]`, which `setGuesses(next)` also uses (instead of building the list
twice). Add "Daily" and "Practice" buttons: the practice game is the old random game, and it is **not** saved:

```jsx file=src/App.jsx
const startPractice = () => {
  setDaily(false)
  setAnswer(randomWord())
  setGuesses([])
  setCurrent('')
  setMessage('')
}

const startDaily = () => {
  setDaily(true)
  setAnswer(dailyWord(today))
  setGuesses(saved.date === today ? saved.guesses : [])
  setCurrent('')
  setMessage('')
}

// …in the JSX, in place of the {over && (…)} block (the newGame function can be deleted):
<div className="five__actions" onMouseDown={(event) => event.preventDefault()}>
  <button type="button" className="five__button five__button--ghost" onClick={startPractice}>New practice game</button>
  {!daily && (
    <button type="button" className="five__button five__button--ghost" onClick={startDaily}>Daily word</button>
  )}
</div>
```

The "New game" button of the last step becomes "New practice game" (`startPractice`), and a "Daily word" button appears when `!daily`.

:::check Check
Play two guesses of the daily word, refresh: they are still there, with the colors. Start a practice game: random word, not saved; "Daily word"
brings today's game back. (To test "tomorrow", change the date text in the saved entry in the browser's storage.)
:::

### Statistics and streaks

The streak (how many daily games you won in a row) and the totals are exactly what keeps people coming back. They are saved, and updated at
the **moment a daily game ends**, inside `submit`, not in an effect: an effect on "game over" would count a finished game again every time
the page is refreshed with a finished game on the screen.

```jsx file=src/App.jsx
const [stats, setStats] = useLocalStorage('five-stats', { played: 0, won: 0, streak: 0, best: 0 })

const recordResult = (win) => {
  const streak = win ? stats.streak + 1 : 0
  setStats({ played: stats.played + 1, won: stats.won + (win ? 1 : 0), streak, best: Math.max(stats.best, streak) })
}

// …in submit, in the `if (daily)` block:
if (next.includes(answer) || next.length === 6) recordResult(next.includes(answer))
```

Show them at the bottom, as a definition list with four numbers:

```jsx file=src/App.jsx
<dl className="five__stats">
  <div><dt>Played</dt><dd>{stats.played}</dd></div>
  <div><dt>Won</dt><dd>{stats.won}</dd></div>
  <div><dt>Streak</dt><dd>{stats.streak}</dd></div>
  <div><dt>Best</dt><dd>{stats.best}</dd></div>
</dl>
```

(For simplicity, a streak only counts consecutive **finished** games, not consecutive calendar days; the "Try it" below fixes that.)

:::check Check
Finish a daily game: "Played" becomes 1, and "Won" and "Streak" 1 if you won. Refresh: the numbers stay and do not grow again. A lost
daily game sets "Streak" to 0 and leaves "Best" alone. Practice games do not change anything.
:::

### Share the result

The famous trick of this kind of game: a result that shows how you did, **without giving away the word**, as colored squares. Each state gets an
emoji, and each guess becomes a line of five. The clipboard is written with `navigator.clipboard.writeText` (it returns a promise, so we `await` it):

```jsx file=src/App.jsx
const EMOJI = { correct: '🟩', present: '🟨', absent: '⬛' }

const share = async () => {
  const rows = guesses.map((guess) => evaluate(guess, answer).map((state) => EMOJI[state]).join('')).join('\n')
  await navigator.clipboard.writeText(`Five Letters ${won ? guesses.length : 'X'}/6\n${rows}`)
  setMessage('Copied to the clipboard.')
}

// …in the "five__actions" div, before the practice button:
{over && (
  <button type="button" className="five__button" onClick={share}>Share</button>
)}

// …and let the message line show `message` first (otherwise it would not appear after the game is over):
{message || (won ? 'You got it!' : lost ? `Out of tries. The word was ${answer.toUpperCase()}` : '')}
```

:::check Check
After a game, "Share" copies something like `Five Letters 3/6` and three lines of squares. Paste it into any text field to see it. The message "Copied
to the clipboard." appears under the board.
:::

:::try Try it
Make the streak count only consecutive days: save the date of the last finished game in `stats`, and reset the streak when the gap is more than one day (to get yesterday's date: `const d = new Date(today); d.setUTCDate(d.getUTCDate() - 1); d.toISOString().slice(0, 10)`). Or add a "hard mode" rule that a guess must use every hint found so far. A Hungarian word list is a
good project too: Hungarian has letters like `á` and `ő`, so `/^[a-z]$/` has to become a longer list of allowed letters.
:::

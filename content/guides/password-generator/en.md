# What we build

A password generator: a slider for the length, switches for the kinds of characters, a new random password every time
you change something, and a button that copies it. It is a small app, but it teaches how a page and a form stay in sync
(controlled inputs), how to build something random, and how to talk to the clipboard.

:::levels
- A password of a chosen length, with character options and a copy button. | about 1.5 hours
- Secure randomness, at least one character of every chosen kind, and a strength meter. | about 1.5 hours
- Safety nets: the last option cannot be switched off, and errors are handled. | about 0.5 hours
:::

**Before you start you need:** the basics. It helps, but is not required, to know components, props and `useState`.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 03-password-generator/start https://github.com/mazsola739/rika-mentoring.git password-generator
cd password-generator
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `password-generator` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows the title "Password Generator" and nothing else. `src/App.css` is ready: it styles the class names that
appear in the code below (`pw`, `pw__output`, and so on), so we can concentrate on React. The guide always says which
class goes where.
:::

### The generator function

The part that makes the password does not need React at all: it is a plain [[function]] that takes the length and the
options, and gives back a string. Keeping it in its own file means it is easy to read and to replace later. Create
`src/generate.js`:

```js file=src/generate.js mark=1-6,9-13,15-17,19-24
const SETS = {
  lower: 'abcdefghijklmnopqrstuvwxyz',
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  numbers: '0123456789',
  symbols: '!@#$%^&*-_=+?',
}

// The character sets that are switched on.
function activeSets(options) {
  return Object.keys(SETS)
    .filter((key) => options[key])
    .map((key) => SETS[key])
}

export function generatePassword(length, options) {
  const chars = activeSets(options).join('')
  if (chars === '') return ''

  let password = ''
  for (let i = 0; i < length; i++) {
    password += chars[Math.floor(Math.random() * chars.length)]
  }
  return password
}
```

`options` is an [[object]] such as `{ lower: true, upper: false, … }`. `Object.keys(SETS)` lists its names, `filter` keeps
the ones that are switched on, and `map` turns each name into its characters. `join('')` glues them into one long
string, the "bag" we draw from. `Math.random()` gives a number between 0 and 1; times the size of the bag, rounded down
by `Math.floor`, it becomes the place of one random character. The `for` loop repeats this `length` times.

:::try Try it
In `App.jsx`, put `console.log(generatePassword(12, { lower: true, upper: true }))` above the component (with an
`import`), and look at the browser console (++F12++ → **Console**). Reload a few times: a new password every time. Remove
the line afterwards.
:::

### A slider and a button

Now the page. The length comes from a slider, which is an `<input type="range">`. A form field in React is
[[controlled]]: its value does not live in the field, but in state, and the field only shows it. Every change goes
through an `onChange` handler into the state, and the state goes back into the field through `value`. So the page and
the field can never disagree.

```jsx file=src/App.jsx mark=1,3,5,8-9,11-15,20-27
import { useState } from 'react'
import './App.css'
import { generatePassword } from './generate.js'

const DEFAULT_OPTIONS = { lower: true, upper: true, numbers: true, symbols: false }

function App() {
  const [length, setLength] = useState(16)
  const [password, setPassword] = useState(() => generatePassword(16, DEFAULT_OPTIONS))

  const changeLength = (event) => {
    const next = Number(event.target.value)
    setLength(next)
    setPassword(generatePassword(next, DEFAULT_OPTIONS))
  }

  return (
    <main className="pw">
      <h1 className="pw__title">Password Generator</h1>
      <output className="pw__output">{password}</output>
      <label className="pw__row">
        Length: {length}
        <input type="range" min="6" max="40" value={length} onChange={changeLength} />
      </label>
      <button type="button" className="pw__generate" onClick={() => setPassword(generatePassword(length, DEFAULT_OPTIONS))}>
        New password
      </button>
    </main>
  )
}

export default App
```

[[State]] is a value React remembers for a component: `useState(16)` gives back the current value (`length`) and the
function that changes it (`setLength`), and calling that function makes React run the component again and redraw the
page. `onChange` and `onClick` are [[event handlers|event handler]]: functions React calls when something happens, here
written as [[arrow functions|arrow function]] (`() => …`). Curly braces put a JavaScript value into JSX.

`event.target.value` is what the field holds now, always as text, so `Number(…)` makes it a number. `useState(() =>
generatePassword(…))` gives a function instead of a value: React calls it once, at the first draw, so the password is
not made again on every redraw. The `<label>` around the slider ties the text to the field: a click on the text
focuses it, and screen readers read it out.

:::check Check
A password appears at once. Drag the slider: the password grows and shrinks with it, and the number next to "Length"
follows. The button makes a new password of the same length.
:::

:::mistake Common mistake
A `value` without `onChange` makes the field read-only: React keeps showing the state, and your typing does nothing
(and the console warns about it). A controlled field always needs both.
:::

### Options with checkboxes

The options are state too: an object whose values are `true` or `false`. A checkbox is controlled with `checked` instead
of `value`. We never change the object itself: we make a **copy** with one value replaced (`{ ...options, [key]: … }`;
the three dots spread the old values into the new object), because React notices a change only when it gets a new
object. Since several things change together, one helper does all of it:

```jsx file=src/App.jsx mark=6-11,15,19-23,36,39-52
import { useState } from 'react'
import './App.css'
import { generatePassword } from './generate.js'

const DEFAULT_OPTIONS = { lower: true, upper: true, numbers: true, symbols: false }
const OPTION_LABELS = {
  lower: 'Lowercase (a-z)',
  upper: 'Uppercase (A-Z)',
  numbers: 'Numbers (0-9)',
  symbols: 'Symbols (!@#)',
}

function App() {
  const [length, setLength] = useState(16)
  const [options, setOptions] = useState(DEFAULT_OPTIONS)
  const [password, setPassword] = useState(() => generatePassword(16, DEFAULT_OPTIONS))

  // Any change: remember the new settings and make a password with them.
  const update = (nextLength, nextOptions) => {
    setLength(nextLength)
    setOptions(nextOptions)
    setPassword(generatePassword(nextLength, nextOptions))
  }

  return (
    <main className="pw">
      <h1 className="pw__title">Password Generator</h1>
      <output className="pw__output">{password}</output>
      <label className="pw__row">
        Length: {length}
        <input
          type="range"
          min="6"
          max="40"
          value={length}
          onChange={(event) => update(Number(event.target.value), options)}
        />
      </label>
      <fieldset className="pw__options">
        <legend>Characters</legend>
        {Object.keys(OPTION_LABELS).map((key) => (
          <label key={key} className="pw__option">
            <input
              type="checkbox"
              checked={options[key]}
              onChange={() => update(length, { ...options, [key]: !options[key] })}
            />
            {OPTION_LABELS[key]}
          </label>
        ))}
      </fieldset>
      <button type="button" className="pw__generate" onClick={() => setPassword(generatePassword(length, options))}>
        New password
      </button>
    </main>
  )
}

export default App
```

`Object.keys(OPTION_LABELS).map(…)` makes one checkbox per option. Each item of a list needs a `key`, a unique name that
lets React tell the items apart.
`[key]: !options[key]` uses the name in the variable `key` as the property name and flips its value (`!` means "not").

:::check Check
Four checkboxes appear. Switch off the numbers and uppercase letters: new passwords have only lowercase letters. Switch
everything off: the password field goes empty, because the bag is empty (we fix that in the advanced level).
:::

### The copy button

The browser can write to the clipboard: `navigator.clipboard.writeText(text)`. It takes a little time, so it returns a
promise, and we wait for it with `await` inside an `async` function (a function that is allowed to wait). After copying,
the button says "Copied!" for a moment: another piece of state, and `setTimeout` runs a function once after some
milliseconds. `copied ? 'Copied!' : 'Copy'` picks the first text if `copied` is true, otherwise the second. In `App.jsx`:

```jsx file=src/App.jsx mark=5,13-17,22,24-27
function App() {
  const [length, setLength] = useState(16)
  const [options, setOptions] = useState(DEFAULT_OPTIONS)
  const [password, setPassword] = useState(() => generatePassword(16, DEFAULT_OPTIONS))
  const [copied, setCopied] = useState(false)

  const update = (nextLength, nextOptions) => {
    setLength(nextLength)
    setOptions(nextOptions)
    setPassword(generatePassword(nextLength, nextOptions))
  }

  const copy = async () => {
    await navigator.clipboard.writeText(password)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <main className="pw">
      <h1 className="pw__title">Password Generator</h1>
      <div className="pw__top">
        <output className="pw__output">{password}</output>
        <button type="button" className="pw__copy" onClick={copy}>
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
```

Only the top of the component is shown: wrap the `<output>` in the `<div className="pw__top">` and put the button next to
it; the rest stays as it was.

:::check Check
Click "Copy", then paste somewhere (++Ctrl++ + ++V++): you get the password. The button says "Copied!" and then goes back.
The clipboard works on `localhost` and on https pages, not on plain http ones. The beginner level is done: commit it.
:::

## Intermediate level {level=2}

### Real randomness

`Math.random()` is fine for a game, but not for passwords: its numbers can be predicted. The browser has a secure
source, `crypto.getRandomValues`. We also fix a second weakness: a password made only by drawing can happen to miss a
whole kind of character (no digit, although numbers were on). So we pick **one character from every chosen set first**,
fill up the rest from the whole bag, and then shuffle. Replace `generatePassword` in `src/generate.js` and add the two
helpers:

```js file=src/generate.js mark=2-4,7-11,14,16,19-20,23-27
// How many different characters the password can use.
export function poolSize(options) {
  return activeSets(options).join('').length
}

// A random whole number from 0 to max - 1, from the browser's secure random source.
function randomIndex(max) {
  const values = new Uint32Array(1)
  crypto.getRandomValues(values)
  return values[0] % max
}

export function generatePassword(length, options) {
  const sets = activeSets(options)
  if (sets.length === 0) return ''
  const all = sets.join('')

  // One character from every chosen set, the rest from all of them.
  const chars = sets.map((set) => set[randomIndex(set.length)])
  while (chars.length < length) chars.push(all[randomIndex(all.length)])

  // Shuffle, so the guaranteed characters are not always first.
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1)
    ;[chars[i], chars[j]] = [chars[j], chars[i]]
  }
  return chars.join('')
}
```

`Uint32Array(1)` is a list with room for one big whole number, which `getRandomValues` fills. The shuffle walks from the end
and swaps each character with a random earlier one (the Fisher–Yates shuffle); `[a, b] = [b, a]` swaps two values.

:::check Check
With all four options on, every password now contains a lowercase letter, an uppercase letter, a digit and a symbol. Try
the shortest length (6) several times to see it hold.
:::

### A strength meter

How strong is a password? A rough measure is the number of possible passwords, written as "bits": length × log2 of the
number of different characters. We only show four levels. The meter is a value **derived** from the state: we do not
store it, we calculate it from `length` and `options` on every draw. Create `src/strength.js`:

```js file=src/strength.js mark=2-8
// A rough strength from 1 to 4: how many "bits" the password has (length × log2 of the pool size).
export function strengthOf(length, pool) {
  const bits = length * Math.log2(pool || 1)
  if (bits < 40) return 1
  if (bits < 60) return 2
  if (bits < 90) return 3
  return 4
}
```

Show it in `App`, under the password:

```jsx file=src/App.jsx mark=1-2,4,7,10-14
import { generatePassword, poolSize } from './generate.js'
import { strengthOf } from './strength.js'

const STRENGTH_LABELS = ['', 'Weak', 'Fair', 'Strong', 'Excellent']

// …inside App, above the return:
const level = strengthOf(length, poolSize(options))

// …in the JSX, right after the "pw__top" div:
<div className="pw__meter" data-level={level} role="img" aria-label={STRENGTH_LABELS[level]}>
  {[1, 2, 3, 4].map((n) => (
    <i key={n} className={n <= level ? 'is-on' : ''} />
  ))}
</div>
```

Four small bars appear, and as many as `level` of them get the class `is-on`; the CSS colors them by `data-level`.
`role="img"` with an `aria-label` lets a screen reader say "Strong" for the picture.

:::try Try it
Drag the length from 6 to 40 with only the numbers switched on, then with everything on: the meter goes from one bar to
four. Change the limits in `strengthOf` to your own taste.
:::

## Advanced level {level=3}

### Safety nets

Two things can still go wrong. First, you can switch every option off, and the password disappears. The simplest fix is
to disable the last checked box. Second, `writeText` can fail (the user refused it, or the page is not secure), and then
the button would say nothing. Both are small:

```jsx file=src/App.jsx mark=2,5,9-11,18,23-25
// …inside App: `chosen` is new, `copy` replaces the old `copy`
const chosen = Object.keys(options).filter((key) => options[key])

const copy = async () => {
  try {
    await navigator.clipboard.writeText(password)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  } catch {
    setCopied(false)
  }
}

// …on the checkbox:
<input
  type="checkbox"
  checked={options[key]}
  disabled={options[key] && chosen.length === 1}
  onChange={() => update(length, { ...options, [key]: !options[key] })}
/>

// …under the "New password" button:
<p className="pw__status" role="status">
  {chosen.length === 1 ? 'At least one character type is needed.' : ''}
</p>
```

`disabled` is true for the one box that is checked when it is the only one. An element with `role="status"` is read out
by screen readers whenever its text changes, without taking the focus. `try … catch` runs the code in `try`, and if it
throws an error, continues in `catch` instead of breaking the page.

:::check Check
Switch off three options: the last one greys out and the hint appears. The app now cannot get into the "empty
password" state.
:::

:::try Try it
Add a number input next to the slider for the exact length, or a "no look-alike characters" option that removes `0`,
`O`, `1` and `l` from the sets.
:::

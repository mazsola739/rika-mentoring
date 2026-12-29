# What we build

A calculator with number buttons, the four operations, equals and clear. Behind a simple look there is an interesting
question: where does a calculator keep what it is doing? You learn to keep a whole "machine" in one state object, to move
the logic out of the components into plain functions, and to build the keypad from a small reusable `Button`.

:::levels
- Digits, the four operations, equals and clear, on a calculator-looking keypad. | about 2 hours
- Decimal point, backspace, plus/minus, and a proper "Error" for dividing by zero. | about 1 hour
- Keyboard support and a short history of your calculations. | about 1 hour
:::

**Before you start you need:** the basics. It helps, but is not required, to know components, props, state and
`useEffect`.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 08-calculator/start https://github.com/mazsola739/rika-mentoring.git calculator
cd calculator
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `calculator` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows a dark calculator body with the title "Calculator". `src/App.css` is ready and styles the class names used
below (`calc`, `calc__screen`, `calc__keys`, `calc__button--operator`, …).
:::

### The brain of the calculator

What must a calculator remember? Think of `2 + 3 =`. After you press `+` it must remember the **2** and the **plus**, and what
you type next is a new number. So four things: what the screen shows (`display`), the stored number (`stored`), the waiting
operation (`operator`), and whether the next digit starts a new number (`fresh`). We keep all four in **one object**, and
write the rules as plain functions that take the current object and return the next one. No React in them at all. Create
`src/calc.js`:

```js file=src/calc.js mark=2,4-9,12-14,16,18-22,24,26-31,33-36
// The whole calculator is one object. Every key press makes a new one from the old one.
export const INITIAL = { display: '0', stored: null, operator: null, fresh: false }

const OPERATIONS = {
  '+': (a, b) => a + b,
  '-': (a, b) => a - b,
  '×': (a, b) => a * b,
  '÷': (a, b) => a / b,
}

// Rounds away tiny errors like 0.1 + 0.2 = 0.30000000000000004, and turns the number into text.
function format(number) {
  return String(Number(number.toPrecision(12)))
}

const compute = (state) => format(OPERATIONS[state.operator](state.stored, Number(state.display)))

export function pressDigit(state, digit) {
  const start = state.fresh || state.display === '0'
  if (!start && state.display.length >= 12) return state
  return { ...state, display: start ? digit : state.display + digit, fresh: false }
}

export function pressOperator(state, operator) {
  // A chain like 2 + 3 ×: finish 2 + 3 first.
  if (state.operator && !state.fresh) {
    const result = compute(state)
    return { display: result, stored: Number(result), operator, fresh: true }
  }
  return { ...state, stored: Number(state.display), operator, fresh: true }
}

export function pressEquals(state) {
  if (!state.operator || state.fresh) return state
  return { display: compute(state), stored: null, operator: null, fresh: true }
}
```

`(a, b) => a + b` is an [[arrow function]], a short way to write a function, and `{ ...state, … }` makes a copy of the
object with some properties replaced. `OPERATIONS` is an object whose values are functions: `OPERATIONS['+']` is the function that adds, so `compute` can pick
the right one by the operator's name instead of a long chain of `if`s. The display is **text** (`'12'`), because a calculator
shows what you typed, even `'0.'` or `'007'`; we convert it with `Number(…)` only when we calculate. Walk through
`2 + 3 =` yourself:

- `2`: the display is `'0'`, so a new number starts: `{ display: '2' }`.
- `+`: the 2 is stored, the operator is `+`, and `fresh` is true: `{ display: '2', stored: 2, operator: '+', fresh: true }`.
- `3`: `fresh` is true, so the 3 replaces the 2: `{ display: '3', …, fresh: false }`.
- `=`: `compute` calculates `2 + 3` and the display shows `'5'`.

:::mistake Common mistake
Mutating the object: `state.display = '5'` instead of returning `{ ...state, display: '5' }`. The old object would change,
and React would see the same object and not redraw. Every function here builds a **new** object.
:::

### The pieces of the screen

The keypad has 19 keys that look the same, so one component serves them all: it gets a `label`, an optional extra
`className`, and the function to call, as [[props]], the values written on its tag. Create `src/components/Button.jsx`:

```jsx file=src/components/Button.jsx mark=1-7,9
function Button({ label, className = '', onClick }) {
  return (
    <button type="button" className={`calc__button ${className}`} onClick={onClick}>
      {label}
    </button>
  )
}

export default Button
```

`className = ''` is a **default value**: if the caller gives no `className`, it is an empty text. The backticks build the final
class text, for example `calc__button calc__button--operator`. The screen is a component too, with the pending
calculation in small letters above the number. Create `src/components/Display.jsx`:

```jsx file=src/components/Display.jsx mark=1-10,12
function Display({ value, expression }) {
  return (
    <div className="calc__screen">
      <span className="calc__expression">{expression}</span>
      <output className={value === 'Error' ? 'calc__display is-error' : 'calc__display'} aria-live="polite">
        {value}
      </output>
    </div>
  )
}

export default Display
```

`<output>` is the element for the result of a calculation, and `aria-live="polite"` makes a screen reader read the new
value when it changes, without interrupting. The `is-error` class is for the "Error" message that we add soon.

### The keypad

`App` holds the object in [[state]], a value React remembers for a component: `useState(INITIAL)` gives back the current
value (`calc`) and the function that changes it (`setCalc`), which makes React redraw. Every key makes the same move: calls one of our functions with the current state and
stores what it returns.

```jsx file=src/App.jsx mark=1,3-5,8,10-11,16-34
import { useState } from 'react'
import './App.css'
import Button from './components/Button.jsx'
import Display from './components/Display.jsx'
import { INITIAL, pressDigit, pressEquals, pressOperator } from './calc.js'

function App() {
  const [calc, setCalc] = useState(INITIAL)

  const digit = (d) => setCalc(pressDigit(calc, d))
  const operator = (op) => setCalc(pressOperator(calc, op))

  return (
    <main className="calc">
      <h1 className="calc__title">Calculator</h1>
      <Display value={calc.display} expression={calc.operator ? `${calc.stored} ${calc.operator}` : ''} />
      <div className="calc__keys">
        <Button label="C" className="calc__button--function calc__button--wider" onClick={() => setCalc(INITIAL)} />
        <Button label="÷" className="calc__button--operator" onClick={() => operator('÷')} />
        <Button label="7" onClick={() => digit('7')} />
        <Button label="8" onClick={() => digit('8')} />
        <Button label="9" onClick={() => digit('9')} />
        <Button label="×" className="calc__button--operator" onClick={() => operator('×')} />
        <Button label="4" onClick={() => digit('4')} />
        <Button label="5" onClick={() => digit('5')} />
        <Button label="6" onClick={() => digit('6')} />
        <Button label="-" className="calc__button--operator" onClick={() => operator('-')} />
        <Button label="1" onClick={() => digit('1')} />
        <Button label="2" onClick={() => digit('2')} />
        <Button label="3" onClick={() => digit('3')} />
        <Button label="+" className="calc__button--operator" onClick={() => operator('+')} />
        <Button label="0" className="calc__button--wide" onClick={() => digit('0')} />
        <Button label="=" className="calc__button--equals calc__button--wide" onClick={() => setCalc(pressEquals(calc))} />
      </div>
    </main>
  )
}

export default App
```

Every button wraps its call in `() => …`: that is the function React keeps and calls on click. The ternary under `expression`
shows "2 +" above the number while an operation is waiting. "C" resets everything by going back to `INITIAL`. The CSS
places the keys in a grid of four columns; `--wide` spans two, `--wider` three.

:::check Check
Press `2 + 3 =`: 5. Press `9 × 9 =`: 81. Try a chain, `2 + 3 × 4 =`: the calculator works from left to right, so it
shows 20, like a simple pocket calculator. "C" clears. Divide `1 ÷ 3`: a tidy `0.333333333333`, thanks to `format`. The
beginner level is done: commit it.
:::

:::try Try it
Remove the `format` call from `compute` (return the plain number as text) and calculate `1 ÷ 3`: the screen fills with
digits. Calculate `0.1 + 0.2` with a decimal point (it comes in the next level): `0.30000000000000004`. That is how computers
count with decimals, and what `format` hides. Put it back.
:::

## Intermediate level {level=2}

### Decimals, backspace, sign and errors

Four additions, all in `calc.js`, with the same shape as before: a function from the old state to the new one. A
decimal point is allowed once in a number, and after an operator it starts a new number as `0.`. Backspace takes the last
character off (and goes back to `0` when nothing is left). The sign key adds or removes a leading `-`. And `format` needs
to know what to do with `Infinity` (from dividing by zero): it returns `'Error'`, and every function treats it with care:

```js file=src/calc.js mark=2,7,13-18,21,25,30-34,36-40
function format(number) {
  if (!Number.isFinite(number)) return 'Error'
  return String(Number(number.toPrecision(12)))
}

export function pressDigit(state, digit) {
  if (state.display === 'Error') state = INITIAL
  const start = state.fresh || state.display === '0'
  if (!start && state.display.length >= 12) return state
  return { ...state, display: start ? digit : state.display + digit, fresh: false }
}

export function pressDecimal(state) {
  if (state.display === 'Error') state = INITIAL
  if (state.fresh) return { ...state, display: '0.', fresh: false }
  if (state.display.includes('.')) return state
  return { ...state, display: `${state.display}.` }
}

export function pressOperator(state, operator) {
  if (state.display === 'Error') return state
  // A chain like 2 + 3 ×: finish 2 + 3 first.
  if (state.operator && !state.fresh) {
    const result = compute(state)
    return { display: result, stored: result === 'Error' ? null : Number(result), operator, fresh: true }
  }
  return { ...state, stored: Number(state.display), operator, fresh: true }
}

export function pressBackspace(state) {
  if (state.fresh || state.display === 'Error') return state
  const shorter = state.display.slice(0, -1)
  return { ...state, display: shorter === '' || shorter === '-' ? '0' : shorter }
}

export function pressNegate(state) {
  if (state.display === '0' || state.display === 'Error') return state
  const display = state.display.startsWith('-') ? state.display.slice(1) : `-${state.display}`
  return { ...state, display }
}
```

`Number.isFinite` is false for `Infinity`, `-Infinity` and `NaN`, so `1 ÷ 0` ends up as `'Error'`. After an error, typing a digit
starts again from `INITIAL`, and the operators ignore it. Only the keys change in `App`: the "C" button stops being wide, so three
function keys fill the first row, and the last row gets a `.` between the wide `0` and a normal-width `=`.

```jsx file=src/App.jsx mark=1,4-6,11-12
import { INITIAL, pressBackspace, pressDecimal, pressDigit, pressEquals, pressNegate, pressOperator } from './calc.js'

// …the first row of the keypad:
<Button label="C" className="calc__button--function" onClick={() => setCalc(INITIAL)} />
<Button label="±" className="calc__button--function" onClick={() => setCalc(pressNegate(calc))} />
<Button label="⌫" className="calc__button--function" onClick={() => setCalc(pressBackspace(calc))} />
<Button label="÷" className="calc__button--operator" onClick={() => operator('÷')} />

// …and the last row:
<Button label="0" className="calc__button--wide" onClick={() => digit('0')} />
<Button label="." onClick={() => setCalc(pressDecimal(calc))} />
<Button label="=" className="calc__button--equals" onClick={() => setCalc(pressEquals(calc))} />
```

:::check Check
`1 ÷ 0 =` shows a pink "Error"; press `5`: you are back at a fresh start. `1.5 + 2.25 =` gives 3.75. Type `12`, press `⌫`: 1. Press
`±`: -1. `0.1 + 0.2 =` gives a clean 0.3.
:::

:::mistake Common mistake
Typing a second decimal point: `1.2.3` is not a number. `pressDecimal` returns the state unchanged when the display already has
a `.`, so the extra key does nothing. Rules like this are why the logic is in one tidy place.
:::

## Advanced level {level=3}

### The keyboard

A calculator you cannot type on is annoying. The keyboard presses go through the same functions as the buttons. A key press on
the whole page is an event of the `window`, outside React, so [[useEffect]], which runs a function after React has drawn
the page, adds the listener, and the function it returns removes it. We map `*` and `/` to our `×` and `÷`, and use `event.preventDefault()` for `/` (Firefox opens a search with it) and ++Enter++
(on a focused button it would also click).

```jsx file=src/App.jsx mark=1,4,8-24
import { useEffect, useState } from 'react'

// The keyboard keys that mean an operator.
const KEY_OPERATORS = { '+': '+', '-': '-', '*': '×', '/': '÷' }

// …inside App, after the handlers:
// No dependency list: the listener is renewed after every draw, so it always sees the current state.
useEffect(() => {
  const onKey = (event) => {
    const { key } = event
    if (/^\d$/.test(key)) digit(key)
    else if (key === '.' || key === ',') setCalc(pressDecimal(calc))
    else if (key in KEY_OPERATORS) {
      event.preventDefault()
      operator(KEY_OPERATORS[key])
    } else if (key === 'Enter' || key === '=') {
      event.preventDefault()
      setCalc(pressEquals(calc))
    } else if (key === 'Backspace') setCalc(pressBackspace(calc))
    else if (key === 'Escape') setCalc(INITIAL)
  }
  window.addEventListener('keydown', onKey)
  return () => window.removeEventListener('keydown', onKey)
})
```

`/^\d$/` is a [[regular expression]]: "a single digit and nothing else". `key in KEY_OPERATORS` asks whether the object has a
property with that name.

:::check Check
Type `12*3` and ++Enter++: 36. ++Backspace++ takes digits off, ++Esc++ clears. The mouse and the keyboard work together on
the same state.
:::

### A history

After `=` the calculation is gone. A short list of the last five makes it a small tool. It is separate state in `App`: an array
of texts, newest first. `equals` replaces the three places where the equals key is used:

```jsx file=src/App.jsx mark=2,4-9,12,15-21
// …inside App, with the other state:
const [history, setHistory] = useState([])

const equals = () => {
  const next = pressEquals(calc)
  if (next === calc) return
  setHistory([`${calc.stored} ${calc.operator} ${calc.display} = ${next.display}`, ...history].slice(0, 5))
  setCalc(next)
}

// …the "=" button (and the Enter branch of the keyboard) call equals:
<Button label="=" className="calc__button--equals" onClick={equals} />

// …and under the keypad:
{history.length > 0 && (
  <ul className="calc__history" aria-label="History">
    {history.map((entry, index) => (
      <li key={index}>{entry}</li>
    ))}
  </ul>
)}
```

`pressEquals` returns the very same object when there was nothing to calculate (`2 + =`), so `next === calc` tells us to do
nothing and write no history. `[new, ...history]` makes a new array with the new entry first, and `slice(0, 5)` keeps five.
`history.length > 0 && (…)` shows the list only when there is something in it.

:::check Check
Calculate a few things: they stack up under the keypad, newest first, and the sixth pushes the oldest out. `2 + =` adds
nothing.
:::

:::try Try it
Add a percent key: it divides the display by 100. It is one more small function, `pressPercent`, from the old state to a new
one, and one button. Or make a click on a history line load its result back into the display.
:::

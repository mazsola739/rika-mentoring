# What we build

A page with a switch that changes its colors between light and dark. Behind the switch you meet three ideas that most
React pages are built on: colors kept in CSS variables, a piece of memory that React redraws the page from ([[state]]),
and your own reusable helper (a [[hook]]).

:::levels
- A button that switches the page between light and dark. | about 1 hour
- The page remembers your choice and follows the computer's setting until you choose. | about 1 hour
- Context: any component reaches the theme without passing it down, and the colors change smoothly. | about 1 hour
:::

**Before you start you need:** the basics. It helps, but is not required, to know what components and props are; the rest
is explained on the way.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 02-dark-mode/start https://github.com/mazsola739/rika-mentoring.git dark-mode
cd dark-mode
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `dark-mode` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
Open the address `npm run dev` prints. You see a short article ("Why do we like dark mode?") in plain colors. Its text
is in English and ready-made: you write the code that switches its colors.
:::

### Colors as variables

To change every color of a page at once, the colors must live in one place. CSS has [[custom properties]] for this, also
called CSS variables: a name that starts with `--` holds a value, and `var(--name)` uses it. The exercise's
`Article.css` already writes `var(--text)`, `var(--surface)` and so on, but nobody has defined them yet. Create
`src/App.css`:

```css file=src/App.css mark=2-7,14-21
.app {
  --bg: #f7f8fa;
  --surface: #ffffff;
  --text: #1c2333;
  --muted: #5b6576;
  --accent: #017b6b;
  --line: #e4e8ee;
  min-height: 24rem;
  padding: 32px;
  background: var(--bg);
  color: var(--text);
}

.app[data-theme='dark'] {
  --bg: #0b1220;
  --surface: #162036;
  --text: #eef2fa;
  --muted: #9aa7c2;
  --accent: #01c5ac;
  --line: #2a3a5c;
}
```

The second rule is the trick: `.app[data-theme='dark']` matches an element with the class `app` **and** the attribute
`data-theme="dark"`. It is more specific, so when the attribute is there, the same variable names get dark values. Any
attribute that starts with `data-` is yours to use. Now use the file in `App`:

```jsx file=src/App.jsx mark=1,6
import './App.css'
import Article from './components/Article.jsx'

function App() {
  return (
    <main className="app" data-theme="light">
      <Article />
    </main>
  )
}

export default App
```

:::check Check
The page shows the light version. Change `"light"` to `"dark"` by hand and save: the whole page turns dark at once,
because every color comes from the variables. Change it back. The switch we build only has to change this one word.
:::

:::mistake Common mistake
`import './App.css'` loads the file, but the rules are global: they apply to the whole page, not only to `App`. That is
why the class is called `app`, not `main`: pick names that say where they belong.
:::

### State: the memory of a component

A normal variable cannot do the job. When it changes, React does not know, and the page stays as it was. React offers
[[state]]: a value that React keeps for the component, and when you change it through React, the component runs again
and the page is redrawn. You ask for it with the `useState` [[hook]] (the name of every hook starts with `use`):

```jsx file=src/App.jsx mark=1,6,9
import { useState } from 'react'
import './App.css'
import Article from './components/Article.jsx'

function App() {
  const [theme, setTheme] = useState('light')

  return (
    <main className="app" data-theme={theme}>
      <Article />
    </main>
  )
}

export default App
```

`useState('light')` gives back a pair, and `const [theme, setTheme]` takes it apart: `theme` is the current value
(`'light'` at the start), and `setTheme` is the function that changes it. `data-theme={theme}` writes the current value
into the attribute: curly braces put a JavaScript value into JSX.

:::concept State, in one sentence
The screen is a function of the state: the same state always draws the same page. You never touch the page by hand.
You change the state, and React redraws what depends on it.
:::

### The switch

The button is a component of its own: it receives what it needs through [[props]], the values its parent writes on the
tag like HTML attributes (`{ theme, onToggle }` takes them out). The current theme tells it what to
say, and `onToggle` is a function it calls on a click. Create `src/components/ThemeToggle.jsx`:

```jsx file=src/components/ThemeToggle.jsx mark=5-6
import './ThemeToggle.css'

function ThemeToggle({ theme, onToggle }) {
  return (
    <button type="button" className="theme-toggle" onClick={onToggle}>
      {theme === 'dark' ? 'Light mode' : 'Dark mode'}
    </button>
  )
}

export default ThemeToggle
```

`onClick` is an [[event handler]]: React calls the function you give it when the button is clicked. We hand over
`onToggle`, which comes from the parent, so the button does not know what happens, only that something should.
`theme === 'dark' ? 'Light mode' : 'Dark mode'` is a conditional expression: if the theme is dark, the first text,
otherwise the second. The label always names the mode you get by clicking. Its look goes in
`src/components/ThemeToggle.css`; the colors are the same variables, so the button changes with the page:

```css file=src/components/ThemeToggle.css
.theme-toggle {
  padding: 8px 16px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--surface);
  color: var(--text);
  font: inherit;
  cursor: pointer;
}

.theme-toggle:hover {
  border-color: var(--accent);
}
```

Now `App` owns the state and the function that changes it. Add a bar for the button at the top, with a rule for it in
`App.css`:

```jsx file=src/App.jsx mark=4,9-11,15-17
import { useState } from 'react'
import './App.css'
import Article from './components/Article.jsx'
import ThemeToggle from './components/ThemeToggle.jsx'

function App() {
  const [theme, setTheme] = useState('light')

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light')
  }

  return (
    <main className="app" data-theme={theme}>
      <header className="app__bar">
        <ThemeToggle theme={theme} onToggle={toggleTheme} />
      </header>
      <Article />
    </main>
  )
}

export default App
```

```css file=src/App.css
.app__bar {
  display: flex;
  justify-content: flex-end;
  max-width: 640px;
  margin: 0 auto 24px;
}
```

Add this rule to the end of `App.css`. `toggleTheme` is an arrow function, a short way to write a function. It says: if
the theme is light, the new one is dark, otherwise light. `setTheme` stores it, React runs `App` again, and the page
is drawn with the new `data-theme`.

:::check Check
Click the button: the page turns dark and the label becomes "Light mode"; click again and it is light. The button
itself changes color too. Beginner level done: commit it (`git add .`, `git commit -m "Beginner level done"`).
:::

:::try Try it
Write `onClick={toggleTheme()}` with the brackets, save, and look at the browser. React loops and complains: you called
the function while drawing, instead of handing it over. Remove the brackets again. Hand over the function, do not call
it.
:::

:::mistake Common mistake
Do not change state like `theme = 'dark'`. That changes only the variable, and React is never told. Always use the
function that `useState` gave you (`setTheme`).
:::

### A switch that screen readers understand

A button that only changes its text says little to someone who cannot see the page. `aria-pressed` tells assistive
technology whether a toggle is currently on. Add it to the button:

```jsx file=src/components/ThemeToggle.jsx mark=5
import './ThemeToggle.css'

function ThemeToggle({ theme, onToggle }) {
  return (
    <button type="button" className="theme-toggle" aria-pressed={theme === 'dark'} onClick={onToggle}>
      {theme === 'dark' ? 'Light mode' : 'Dark mode'}
    </button>
  )
}

export default ThemeToggle
```

`aria-pressed` is `true` or `false` here, and a screen reader says "toggle button, pressed" when the dark theme is on.

## Intermediate level {level=2}

### A hook that remembers

Right now a refresh sends you back to light. The browser can keep small things for a site: [[localStorage]] stores text
under a name and still has it after the page is closed. And if nobody chose anything yet, a good page follows the
computer's own setting, which CSS and JavaScript can read as the `prefers-color-scheme` media feature through
`window.matchMedia`.

All of this belongs together, so we move it out of `App` into a [[custom hook]]: a function whose name starts with
`use` and that may use other hooks. Create `src/useDarkMode.js`:

```js file=src/useDarkMode.js mark=3-4,7-11,14,16-20,22
import { useState } from 'react'

const KEY = 'dark-mode-theme'
const QUERY = '(prefers-color-scheme: dark)'

// The saved choice wins; without one we follow the system setting.
function readTheme() {
  const saved = localStorage.getItem(KEY)
  if (saved === 'light' || saved === 'dark') return saved
  return window.matchMedia(QUERY).matches ? 'dark' : 'light'
}

export function useDarkMode() {
  const [theme, setTheme] = useState(readTheme)

  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    localStorage.setItem(KEY, next)
    setTheme(next)
  }

  return [theme, toggle]
}
```

`useState(readTheme)` is given a function, not a value: React calls it once, at the first draw, to get the starting
value. The toggle saves the new choice before it sets the state. Only a real click is saved, so "no choice yet" stays
possible. Use the hook in `App`, instead of `useState`:

```jsx file=src/App.jsx mark=4,7
import './App.css'
import Article from './components/Article.jsx'
import ThemeToggle from './components/ThemeToggle.jsx'
import { useDarkMode } from './useDarkMode.js'

function App() {
  const [theme, toggleTheme] = useDarkMode()

  return (
    <main className="app" data-theme={theme}>
      <header className="app__bar">
        <ThemeToggle theme={theme} onToggle={toggleTheme} />
      </header>
      <Article />
    </main>
  )
}

export default App
```

:::check Check
Choose the dark mode and refresh the page: it stays dark. To start over, open the developer tools (++F12++),
**Application** → **Local Storage**, and delete `dark-mode-theme`.
:::

### Following the system

If the person switches their computer from light to dark in the evening, a page they did not touch should follow. The
`matchMedia` object tells us with a `change` event. Listening to something outside React is a job for
[[useEffect]]: it runs after the page is drawn, and what it returns cleans up. Add it to the hook:

```js file=src/useDarkMode.js mark=1,16-23
import { useEffect, useState } from 'react'

const KEY = 'dark-mode-theme'
const QUERY = '(prefers-color-scheme: dark)'

function readTheme() {
  const saved = localStorage.getItem(KEY)
  if (saved === 'light' || saved === 'dark') return saved
  return window.matchMedia(QUERY).matches ? 'dark' : 'light'
}

export function useDarkMode() {
  const [theme, setTheme] = useState(readTheme)

  // While nothing is saved, follow the system when it changes.
  useEffect(() => {
    const media = window.matchMedia(QUERY)
    const onChange = (event) => {
      if (!localStorage.getItem(KEY)) setTheme(event.matches ? 'dark' : 'light')
    }
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    localStorage.setItem(KEY, next)
    setTheme(next)
  }

  return [theme, toggle]
}
```

The empty list `[]` at the end says: set this up once, when the component first appears. The function we return is the
clean-up, and React runs it when the component goes away. Without it the listener would stay behind.

:::try Try it
Delete the saved `dark-mode-theme` again. In the developer tools, three dots → **More tools** → **Rendering**, set
"Emulate CSS media feature prefers-color-scheme" to dark: the page turns dark by itself. Click the button once, and from
then on the page follows you, not the system.
:::

:::mistake Common mistake
Leaving out the clean-up. In development React draws components twice on purpose to catch exactly this: with no
`removeEventListener` you would end up with two listeners. A good effect can be started and stopped any number of times.
:::

## Advanced level {level=3}

### Context: the theme everywhere

Today `App` hands the theme to `ThemeToggle`. In a bigger app the button sits deep inside, and every component in between
would have to pass the props along. [[Context]] solves this: a component high up provides a value, and any component
below can read it directly. Create `src/ThemeContext.jsx`:

```jsx file=src/ThemeContext.jsx mark=1-2,4,6-9,11-13
import { createContext, useContext } from 'react'
import { useDarkMode } from './useDarkMode.js'

const ThemeContext = createContext(null)

export function ThemeProvider({ children }) {
  const [theme, toggle] = useDarkMode()
  return <ThemeContext value={{ theme, toggle }}>{children}</ThemeContext>
}

export function useTheme() {
  return useContext(ThemeContext)
}
```

`createContext` makes the channel, the provider puts `{ theme, toggle }` into it for everything inside, and
`useTheme` is a small hook that reads it. `children` is the content between the opening and closing tag of the
component. Now the button needs no props:

```jsx file=src/components/ThemeToggle.jsx mark=1,4-5,8
import { useTheme } from '../ThemeContext.jsx'
import './ThemeToggle.css'

function ThemeToggle() {
  const { theme, toggle } = useTheme()

  return (
    <button type="button" className="theme-toggle" aria-pressed={theme === 'dark'} onClick={toggle}>
      {theme === 'dark' ? 'Light mode' : 'Dark mode'}
    </button>
  )
}

export default ThemeToggle
```

`App` splits in two: `App` provides, and `Page` below it can read. A component cannot use a context that it provides
itself, because the provider has to be above it:

```jsx file=src/App.jsx mark=4,6-7,12,19-25
import './App.css'
import Article from './components/Article.jsx'
import ThemeToggle from './components/ThemeToggle.jsx'
import { ThemeProvider, useTheme } from './ThemeContext.jsx'

function Page() {
  const { theme } = useTheme()

  return (
    <main className="app" data-theme={theme}>
      <header className="app__bar">
        <ThemeToggle />
      </header>
      <Article />
    </main>
  )
}

function App() {
  return (
    <ThemeProvider>
      <Page />
    </ThemeProvider>
  )
}

export default App
```

:::check Check
Nothing changed on screen, and that is the point: the button now reaches the theme without any props from `App`.
:::

### A smooth change

Instead of snapping, the colors can fade. Add this to the end of `App.css`:

```css file=src/App.css
/* Colors change smoothly, unless the user asked for less motion. */
.app,
.app * {
  transition:
    background-color 0.3s,
    color 0.3s,
    border-color 0.3s;
}

@media (prefers-reduced-motion: reduce) {
  .app,
  .app * {
    transition: none;
  }
}
```

`transition` tells the browser to animate those properties when they change. Some people feel unwell from moving
screens and switch animations off on their computer. `prefers-reduced-motion: reduce` is how the page hears that, and
here it simply turns the transition off.

:::try Try it
Add a third theme: a `.app[data-theme='peacock']` rule with its own variables, and let `useDarkMode` cycle through a list
(`['light', 'dark', 'peacock']`). That is what a real theme system looks like.
:::

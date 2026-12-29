# What we build

A color palette generator: one click, and five random colors appear side by side, each with its hex code. You can click a
code to copy it, lock the colors you like and roll the rest again, press ++Space++ for a new palette, and copy the whole
palette as CSS. You learn how colors are written as numbers, how to keep a list in state and change it without breaking
React's rules, and how to listen to the keyboard.

:::levels
- Five random colors with hex codes, a button for new ones, and a click-to-copy code. | about 1.5 hours
- Locking colors, and a new palette on the Space key. | about 1.5 hours
- Text that is always readable on its color, and the palette copied as CSS. | about 1 hour
:::

**Before you start you need:** the basics. It helps, but is not required, to know components, state and `useEffect`.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 07-color-palette/start https://github.com/mazsola739/rika-mentoring.git color-palette
cd color-palette
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `color-palette` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows the title "Color Palette Generator". `src/App.css` is ready and styles the class names used below (`cp`,
`cp__swatches`, `cp__swatch`, …).
:::

### A random color

On a web page a color is often written as a hex code: `#a3f0c2`. After the `#` come three pairs of digits for the amount
of red, green and blue, each from `00` (none) to `ff` (full). "Hex" means base sixteen: it counts with 0 to 9 and then `a`
to `f`, so two digits hold 256 different values. Six digits make 16 777 216 colors, which is `0x1000000` in this notation
(the `0x` tells JavaScript the number is hex). So a random color is a random whole number below that, written in base
sixteen. Create `src/colors.js`:

```js file=src/colors.js mark=2-5
// A random color like '#a3f0c2': a # and six hex digits (0-9, a-f), two for red, green and blue.
export function randomColor() {
  const number = Math.floor(Math.random() * 0x1000000)
  return `#${number.toString(16).padStart(6, '0')}`
}
```

`number.toString(16)` writes the number in base sixteen. A small number would give fewer than six digits (`ff` instead of
`0000ff`), so `padStart(6, '0')` adds zeros at the front until there are six.

:::try Try it
Put `console.log(randomColor())` into `App.jsx` (with the `import`), and look at the console (++F12++ → **Console**). Reload a
few times. Paste a result into a color field of any picture editor to see it. Remove the line afterwards.
:::

### A palette in state

The palette is a list of five colors, so it is an array in state. `Array.from({ length: 5 }, randomColor)` builds an array
of five places and fills each with the result of `randomColor`. [[State]] is a value React remembers for a component:
`useState(makePalette)` calls `makePalette` once for the starting value and gives back the value (`colors`) and the
function that changes it (`setColors`), which makes React redraw. In the JSX, `map` makes one element per color, and
each needs a `key` so that React can tell them apart. The button replaces the whole array:

```jsx file=src/App.jsx mark=1,3,5,8,13-24
import { useState } from 'react'
import './App.css'
import { randomColor } from './colors.js'

const makePalette = () => Array.from({ length: 5 }, randomColor)

function App() {
  const [colors, setColors] = useState(makePalette)

  return (
    <main className="cp">
      <h1 className="cp__title">Color Palette Generator</h1>
      <div className="cp__swatches">
        {colors.map((hex, index) => (
          <div key={index} className="cp__swatch" style={{ background: hex }}>
            {hex}
          </div>
        ))}
      </div>
      <div className="cp__actions">
        <button type="button" className="cp__button" onClick={() => setColors(makePalette())}>
          New palette
        </button>
      </div>
    </main>
  )
}

export default App
```

`style` takes an object, not text, so there are two pairs of curly braces: one for "JavaScript here", and one for the object.
`background` is the same as the CSS property. The `key` is the index here, which is fine because the five places never
move and never grow: they are slots, and a slot is identified by its place.

:::check Check
Five colored strips, each with its hex code. "New palette" changes them all.
:::

### A swatch you can copy

Each strip becomes a component with its own little state: whether its code was just copied. It gets `hex` as a
[[prop|props]], a value written on its tag. The code is a button, and the click copies it with
`navigator.clipboard.writeText`. That takes a moment, so in an `async` function we wait for it with `await`, and
`setTimeout` switches "Copied!" back after some milliseconds. Create `src/components/Swatch.jsx`:

```jsx file=src/components/Swatch.jsx mark=1,3-4,6-10,12-19,21
import { useState } from 'react'

function Swatch({ hex }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    await navigator.clipboard.writeText(hex)
    setCopied(true)
    setTimeout(() => setCopied(false), 1200)
  }

  return (
    <div className="cp__swatch" style={{ background: hex }}>
      <button type="button" className="cp__hex" onClick={copy}>
        {copied ? 'Copied!' : hex}
      </button>
    </div>
  )
}

export default Swatch
```

Use it in `App`, instead of the plain `div`:

```jsx file=src/App.jsx mark=1,4-6
import Swatch from './components/Swatch.jsx'

// …in the "cp__swatches" div:
{colors.map((hex, index) => (
  <Swatch key={index} hex={hex} />
))}
```

:::check Check
Click a hex code: it says "Copied!" for a moment, and the code is on your clipboard: paste it somewhere. The beginner
level is done: commit it (`git add .`, `git commit -m "Beginner level done"`).
:::

:::mistake Common mistake
The colors seem to change, but the page does not: the color was changed in a normal variable, or inside the array with
`colors[0] = '#fff'`. React redraws only when you give `setColors` a **new** array.
:::

## Intermediate level {level=2}

### Locking colors

A designer finds one color they love and wants to keep it while the others change. Each color now needs two facts: its hex
and whether it is locked. So the items change from texts to small objects: `{ hex: '#a3f0c2', locked: false }`.
React's rule is that state is never changed in place. To change one item, `map` builds a **new array**, in which every
item is the old one, except the one we want, which is replaced by a **copy** with one value changed (`{ ...color, locked:
… }`):

```jsx file=src/App.jsx mark=1,7-9,11-13
const makePalette = () => Array.from({ length: 5 }, () => ({ hex: randomColor(), locked: false }))

function App() {
  const [colors, setColors] = useState(makePalette)

  // New colors for every slot that is not locked.
  const generate = () => {
    setColors(colors.map((color) => (color.locked ? color : { ...color, hex: randomColor() })))
  }

  const toggleLock = (index) => {
    setColors(colors.map((color, i) => (i === index ? { ...color, locked: !color.locked } : color)))
  }

  // …the return stays as it was, with two changes (below)
}
```

In the JSX, `Swatch` gets the whole color and the lock function, and the button calls `generate`:

```jsx file=src/App.jsx mark=1-2,5
{colors.map((color, index) => (
  <Swatch key={index} color={color} onToggleLock={() => toggleLock(index)} />
))}
// …
<button type="button" className="cp__button" onClick={generate}>
```

`Array.from({ length: 5 }, () => ({ … }))` needs round brackets around the braces: without them JavaScript would read the
`{` as the start of a function body, not as an object. `Swatch` takes the whole `color`, and one more prop: the function to
call when the lock button is clicked:

```jsx file=src/components/Swatch.jsx mark=1,5,7,9-11
function Swatch({ color, onToggleLock }) {
  // …the same state and copy function, but with color.hex instead of hex

  return (
    <div className="cp__swatch" style={{ background: color.hex }}>
      <button type="button" className="cp__hex" onClick={copy}>
        {copied ? 'Copied!' : color.hex}
      </button>
      <button type="button" className="cp__lock" aria-pressed={color.locked} onClick={onToggleLock}>
        {color.locked ? 'Locked' : 'Lock'}
      </button>
    </div>
  )
}
```

:::check Check
Lock two colors and click "New palette": only the other three change. Unlock one: it joins in again.
:::

### Space for a new palette

Designers press a key and look. A key press anywhere on the page is an event of the `window`, outside React, so
[[useEffect]], which runs a function after React has drawn the page, sets the listener up, and the function it returns
takes it away again. We only react
when nothing else has the focus (`event.target === document.body`): ++Space++ on a focused button would otherwise press
that button too. `event.preventDefault()` stops the page from scrolling down, which is what the browser does on Space.

```jsx file=src/App.jsx mark=1,5-14
import { useEffect, useState } from 'react'

// …inside App, after toggleLock:
// Space makes a new palette, but only when nothing else (a button, a field) has the focus.
useEffect(() => {
  const onKey = (event) => {
    if (event.code === 'Space' && event.target === document.body) {
      event.preventDefault()
      generate()
    }
  }
  window.addEventListener('keydown', onKey)
  return () => window.removeEventListener('keydown', onKey)
})
```

There is no dependency list, so the listener is renewed after every draw. That way `generate` always sees the current colors.

:::check Check
Click on an empty part of the page and press ++Space++: a new palette, with the locked colors staying. The page does not scroll.
:::

:::try Try it
Press Space while the "New palette" button has the focus (right after you clicked it): it still works, because the button
itself does the job. Now click a hex code and press Space: it copies again. Why? (The focus is on the copy button.)
:::

## Advanced level {level=3}

### Readable text

On a very light color the white code is nearly invisible. We choose the text color from the background: the eye sees green as
brightest and blue as darkest, so brightness is a weighted sum of the three channels. A light background gets dark text, and
a dark one white text. Add to `src/colors.js`:

```js file=src/colors.js mark=2-6
// White or dark text, whichever is easier to read on this background.
export function readableOn(hex) {
  const [r, g, b] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16))
  const brightness = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return brightness > 0.6 ? '#0b1220' : '#ffffff'
}
```

`hex.slice(1, 3)` takes the two characters of red, `parseInt(…, 16)` reads them as a base-sixteen number (0 to 255). Use it in
`Swatch`, so the whole strip, with the buttons, gets the readable color:

```jsx file=src/components/Swatch.jsx mark=1,4
import { readableOn } from '../colors.js'

// …in the return:
<div className="cp__swatch" style={{ background: color.hex, color: readableOn(color.hex) }}>
```

:::check Check
Roll the palette a few times: pale colors have dark text, deep ones have white text. The lock button follows, because it
uses `currentColor` in the CSS.
:::

### Copy the palette as CSS

Designers paste the result into a stylesheet. The text is built from the state: one line per color, joined with a line break
(`\n`). A second kind of "Copied" message lives in `App`:

```jsx file=src/App.jsx mark=2,4-13,16-18
// …inside App:
const [copiedCss, setCopiedCss] = useState(false)

const copyCss = async () => {
  const css = `:root {\n${colors.map((color, i) => `  --color-${i + 1}: ${color.hex};`).join('\n')}\n}`
  try {
    await navigator.clipboard.writeText(css)
    setCopiedCss(true)
    setTimeout(() => setCopiedCss(false), 1500)
  } catch {
    setCopiedCss(false)
  }
}

// …in the "cp__actions" div, after the first button:
<button type="button" className="cp__button cp__button--ghost" onClick={copyCss}>
  {copiedCss ? 'CSS copied!' : 'Copy CSS'}
</button>
```

You get something like `:root { --color-1: #a3f0c2; … }`, which you can paste straight into a CSS file. A name that
starts with `--` is a custom property (CSS variable): other rules use its value with `var(--color-1)`.

:::check Check
Click "Copy CSS" and paste into a text editor: five `--color-N` lines in a `:root` rule, with the hex codes on screen.
:::

:::try Try it
Add a sixth button that saves the palette in a list on the page (an array in state), so you can bring a good one back later.
Or make the number of colors a setting from 3 to 8: `makePalette` takes the size as a parameter.
:::

# What we build

A QR code generator: type a text or a web address, and the code appears next to it. You can choose its size, colors and
error correction, switch to a Wi-Fi code, and download the result as an SVG or PNG picture. Here
we do not write everything ourselves: we use a ready-made library from the npm package store, and learn how to
download a file from the browser.

:::levels
- Type a text or a link, see the QR code, download it as an SVG. | about 1.5 hours
- Size, colors, error correction, and a PNG download. | about 1.5 hours
- Three kinds of content: link (fixed up automatically), text and Wi-Fi. | about 1 hour
:::

**Before you start you need:** the basics. It helps, but is not required, to know components, state and controlled
fields.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 05-qr-code/start https://github.com/mazsola739/rika-mentoring.git qr-code
cd qr-code
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `qr-code` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows the title "QR Code Generator". `src/App.css` is ready and styles the class names used below (`qr`,
`qr__field`, `qr__frame`, …).
:::

### A ready-made package

Drawing a QR code takes a lot of careful mathematics, and somebody has already done it well. [[npm]] is the store of such
ready-made code: a piece of it is a [[package]], and this lesson's exercise already lists one in its `package.json`:
`qrcode.react`, which `npm install` downloaded together with React. (Adding a package of your own is
`npm install name`.) You load it with `import`, like your own files, only without the `./`, because it is not in your
folder:

```jsx file=src/App.jsx mark=1,8
import { QRCodeSVG } from 'qrcode.react'
import './App.css'

function App() {
  return (
    <main className="qr">
      <h1 className="qr__title">QR Code Generator</h1>
      <QRCodeSVG value="https://example.com" size={220} />
    </main>
  )
}

export default App
```

`QRCodeSVG` is a component of the package, and what we write on its tag are its [[props]], the values it receives. `value` is what the code should contain, and `size` is its width in pixels.
The curly braces on `{220}` make it a number, not text. How to use a package is in its documentation: you do not need
to know how it works inside, only what it takes and what it gives.

:::check Check
A QR code appears. Scan it with your phone: it opens example.com.
:::

### Your own text

Now the code must come from what you type. The field is [[controlled]]: the text lives in [[state]], a value React
remembers for the component. `useState` gives back the value (`text`) and the function that changes it (`setText`); the
field shows the value, and `onChange`, a function React calls on every change, stores what was typed. A QR code of an
empty text makes no sense (the package would complain), so for an empty field we show a hint instead: [[conditional
rendering]], written as `value ? … : …`.

```jsx file=src/App.jsx mark=1,6-7,12-28
import { useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import './App.css'

function App() {
  const [text, setText] = useState('https://example.com')
  const value = text.trim()

  return (
    <main className="qr">
      <h1 className="qr__title">QR Code Generator</h1>
      <div className="qr__layout">
        <div className="qr__controls">
          <label className="qr__field">
            Text or link
            <input type="text" maxLength={500} value={text} onChange={(event) => setText(event.target.value)} />
          </label>
        </div>
        <div className="qr__preview">
          <div className="qr__frame">
            {value ? (
              <QRCodeSVG value={value} size={220} />
            ) : (
              <p className="qr__empty">Type something and the QR code appears.</p>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}

export default App
```

`maxLength={500}` stops the input at 500 characters: a QR code can hold only a few thousand, and too much text makes the
package throw an error. `trim()` cuts the spaces off the ends. The code updates with every letter, because every letter
changes the state and the page is drawn again.

:::check Check
Change the text: the code changes at once. Empty the field: the code gives way to the hint.
:::

:::mistake Common mistake
Forgetting that the package is only drawing: if it shows nothing, the problem is nearly always the `value`, for example an
empty text or a value that is not a string. Print it with `console.log(value)` to see what the package really got.
:::

### Download as SVG

An [[SVG]] is a picture made of shapes instead of pixels, so it stays sharp at any size, and `QRCodeSVG` draws exactly that:
an `<svg>` element in the page. To save it, we need that element itself. React can hand you a real element of the page
through a [[ref]]: `useRef()` gives a box, `ref={box}` on an element puts the element into `box.current` after it is drawn.

Then we turn the element into text (`XMLSerializer`), wrap the text in a `Blob` (a file-like piece of data in memory), and
offer it as a download. The last part is the same for every file, so it goes into its own function. Create
`src/download.js`:

```js file=src/download.js mark=2-9
// Offer a file to the user: a temporary link to the data, clicked by the program.
export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
```

`createObjectURL` makes a temporary address for the data, an `<a download>` link that points to it is clicked by code, and
the browser saves the file. `revokeObjectURL` gives the address back. Use it in `App`:

```jsx file=src/App.jsx mark=1,4,8,11-15
import { useRef, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import './App.css'
import { downloadBlob } from './download.js'

function App() {
  const [text, setText] = useState('https://example.com')
  const frameRef = useRef(null)
  const value = text.trim()

  const downloadSvg = () => {
    const svg = frameRef.current.querySelector('svg')
    const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' })
    downloadBlob(blob, 'qr-code.svg')
  }

  // …the return stays as it was, except for the two changes below
}

export default App
```

In the JSX, the frame gets the ref, and a button comes after it, inside the `qr__preview` div:

```jsx file=src/App.jsx mark=1,4-6
<div className="qr__frame" ref={frameRef}>
  …
</div>
<button type="button" className="qr__button" disabled={!value} onClick={downloadSvg}>
  Download SVG
</button>
```

`disabled={!value}` switches the button off while there is nothing to download.

:::check Check
Click "Download SVG": a `qr-code.svg` file arrives. Open it in the browser: the same code, sharp at any zoom. The
beginner level is done: commit it (`git add .`, `git commit -m "Beginner level done"`).
:::

:::mistake Common mistake
Reading `frameRef.current` while the page is being drawn: at that time it is still `null`. A ref is filled after the draw,
so use it in event handlers (like `downloadSvg`) or in effects, never straight in the body of the component.
:::

## Intermediate level {level=2}

### Size, colors and error correction

A QR code can look different: its size, its two colors, and its error correction (`L`, `M`, `Q`, `H`: how much of the code
may be damaged and still scannable; higher levels make the pattern denser). Each is a piece of state and a field, and the
package takes them as props: `fgColor`, `bgColor` and `level`.

```jsx file=src/App.jsx mark=2-5,8-31,34
// …inside App, with the other state:
const [size, setSize] = useState(220)
const [fg, setFg] = useState('#0b1220')
const [bg, setBg] = useState('#ffffff')
const [level, setLevel] = useState('M')

// …in "qr__controls", under the text field:
<label className="qr__field">
  Size: {size}px
  <input type="range" min="120" max="320" value={size} onChange={(e) => setSize(Number(e.target.value))} />
</label>
<div className="qr__colors">
  <label className="qr__field">
    Foreground
    <input type="color" value={fg} onChange={(e) => setFg(e.target.value)} />
  </label>
  <label className="qr__field">
    Background
    <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} />
  </label>
</div>
<label className="qr__field">
  Error correction
  <select value={level} onChange={(e) => setLevel(e.target.value)}>
    {['L', 'M', 'Q', 'H'].map((key) => (
      <option key={key} value={key}>
        {key}
      </option>
    ))}
  </select>
</label>

// …and the code itself:
<QRCodeSVG value={value} size={size} fgColor={fg} bgColor={bg} level={level} />
```

`e` is a common short name for the event. An `<input type="color">` gives a color picker, and its value is a text like
`#0b1220`.

:::check Check
Move the slider, pick colors, change the level: the code follows. Keep the foreground much darker than the background,
because a code with low contrast does not scan.
:::

### Download as PNG

A PNG is a picture of pixels, which every program understands. The package can also draw into a `<canvas>`, the
browser's pixel board, and a canvas can give its picture as a file. We keep an invisible canvas next to the visible code,
twice the size so the PNG is sharp, and read it through another ref:

```jsx file=src/App.jsx mark=1,4,6-8,11-21,24-26
import { QRCodeCanvas, QRCodeSVG } from 'qrcode.react'

// …inside App:
const canvasRef = useRef(null)

const downloadPng = () => {
  canvasRef.current.toBlob((blob) => downloadBlob(blob, 'qr-code.png'))
}

// …in the JSX, after the frame div:
{value && (
  <QRCodeCanvas
    ref={canvasRef}
    value={value}
    size={size * 2}
    fgColor={fg}
    bgColor={bg}
    level={level}
    style={{ display: 'none' }}
  />
)}

// …and next to the SVG button:
<button type="button" className="qr__button" disabled={!value} onClick={downloadPng}>
  Download PNG
</button>
```

`toBlob` hands the picture to the function we give it, and `downloadBlob` is the same helper as before. `value && (…)` is a
short conditional: if `value` is empty, nothing is drawn.

:::check Check
Download the PNG and open it: the same code, in the colors you chose, at double size.
:::

## Advanced level {level=3}

### Link, text and Wi-Fi

A QR code can carry more than a text. Phones understand special formats: a text that starts with `https://` is opened as a
link, and `WIFI:T:WPA;S:name;P:password;;` offers to join a Wi-Fi network. So the three kinds only differ in how the final
text is built. Create `src/payload.js` (the "payload" is what goes into the code):

```js file=src/payload.js mark=2,5-13
// Wi-Fi codes use ; , : \ and " as separators, so they must be escaped inside the values.
const escapeWifi = (text) => text.replace(/([\\;,:"])/g, '\\$1')

// The text that goes into the QR code, for the chosen kind.
export function buildPayload(kind, fields) {
  if (kind === 'wifi') {
    const ssid = fields.ssid.trim()
    return ssid ? `WIFI:T:WPA;S:${escapeWifi(ssid)};P:${escapeWifi(fields.password)};;` : ''
  }
  const text = fields.text.trim()
  if (kind === 'link' && text && !/^https?:\/\//i.test(text)) return `https://${text}`
  return text
}
```

A link typed as `example.com` gets `https://` in front, otherwise a phone would treat it as plain text. The Wi-Fi name and
password may contain the separators, so each is escaped with a backslash first. The state changes from one text to a
`fields` object and a `kind`; three buttons choose the kind. `setField` copies the object (`...fields`) and replaces
the property named in `name`; `map` makes one button per kind, each with a unique `key` so React can tell them apart:

```jsx file=src/App.jsx mark=1,4-5,7-8,11-23,26-42
import { buildPayload } from './payload.js'

// …inside App, instead of the "text" state and the old `value` line:
const [kind, setKind] = useState('link')
const [fields, setFields] = useState({ text: 'example.com', ssid: '', password: '' })

const value = buildPayload(kind, fields)
const setField = (name, text) => setFields({ ...fields, [name]: text })

// …in the JSX, under the title:
<div className="qr__tabs" role="group" aria-label="Kind of code">
  {['link', 'text', 'wifi'].map((key) => (
    <button
      key={key}
      type="button"
      className={kind === key ? 'qr__tab is-active' : 'qr__tab'}
      aria-pressed={kind === key}
      onClick={() => setKind(key)}
    >
      {key}
    </button>
  ))}
</div>

// …and at the top of "qr__controls", instead of the text field:
{kind === 'wifi' ? (
  <>
    <label className="qr__field">
      Network name
      <input type="text" maxLength={64} value={fields.ssid} onChange={(e) => setField('ssid', e.target.value)} />
    </label>
    <label className="qr__field">
      Password
      <input type="text" maxLength={64} value={fields.password} onChange={(e) => setField('password', e.target.value)} />
    </label>
  </>
) : (
  <label className="qr__field">
    {kind === 'link' ? 'Web address' : 'Text'}
    <input type="text" maxLength={500} value={fields.text} onChange={(e) => setField('text', e.target.value)} />
  </label>
)}
```

:::check Check
In "Link" mode type `example.com`: the code opens `https://example.com` on a phone. In "Wi-Fi" mode, fill the name and
password: a phone camera offers to join the network. The two kinds keep their own fields, so switching back loses nothing.
:::

:::try Try it
Add a fourth kind, "Email", whose payload is `mailto:` plus an address, or a "Phone" kind with `tel:` and a number. Only
`buildPayload` and the list of kinds change.
:::

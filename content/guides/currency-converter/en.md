# What we build

A currency converter: type an amount, pick two currencies, and see what it is worth. It looks like a small app, but it is the
first one where your page talks to a **server**: the rates are not in your code, they come from somewhere else, and that
somewhere can be slow, can fail, or can say something you did not expect. This is where you learn `fetch`, "loading" and "error"
states, and your own `useFetch` hook.

The server is a pretend one: `src/fakeApi.js` answers the way a real exchange-rate service does, with delays and sometimes an
error, and everything runs in your browser. You call it with `fakeFetch`, used exactly like `fetch`, so the day you move to a
real service only the address changes.

:::levels
- Two currencies, an amount, and a conversion with a fixed table of rates. | about 1.5 hours
- Live rates from the server with your own `useFetch` hook, loading and error states, a swap button. | about 2 hours
- The last known rates saved for when the server fails, and favorite currency pairs. | about 1.5 hours
:::

**Helpful to know (recommended, not required):** components, props, state, `useEffect` and saving data with `localStorage`. Each is explained where it first appears.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 14-currency-converter/start https://github.com/mazsola739/rika-mentoring.git currency-converter
cd currency-converter
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `currency-converter` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows the title "Currency Converter". `src/App.css` is ready and styles the class names used below (`currency`,
`currency__card`, …). `src/currencies.js` holds a table of currencies; `src/fakeApi.js` is the pretend server, and
`src/useLocalStorage.js` is a ready [[hook]] that works like `useState` but also saves the value in the browser. We use the last two at the higher levels.
:::

### The amount and the currencies

Three pieces of information change as the user types: the amount, the currency we convert **from**, and the one we convert
**to**. Each is a piece of [[state]]: a value made with `useState` that the component remembers, and changing it draws the screen again. The amount is kept as text: while someone types, the field may hold `""` or `"1."`, and a
number cannot say that. Both currency fields are the same dropdown, so we make a small component for it. Create
`src/components/CurrencySelect.jsx`:

```jsx file=src/components/CurrencySelect.jsx
import { CURRENCIES } from '../currencies.js'

function CurrencySelect({ label, value, onChange }) {
  return (
    <label className="currency__field">
      {label}
      <select className="currency__input" value={value} onChange={(event) => onChange(event.target.value)}>
        {CURRENCIES.map((code) => (
          <option key={code} value={code}>
            {code}
          </option>
        ))}
      </select>
    </label>
  )
}

export default CurrencySelect
```

The component does not know anything about conversion: it gets the current `value` and a function `onChange` to call with the new
code. Those two are [[props]], inputs a component gets from the one that uses it. That is a **controlled** dropdown: it shows the value it is given and reports every change. The `key` on each `<option>` is a unique value by which React tells list items apart. Use it in `App`:

```jsx file=src/App.jsx mark=1,3,6-8,13-25
import { useState } from 'react'
import './App.css'
import CurrencySelect from './components/CurrencySelect.jsx'

function App() {
  const [amount, setAmount] = useState('100')
  const [from, setFrom] = useState('EUR')
  const [to, setTo] = useState('HUF')

  return (
    <main className="currency">
      <h1 className="currency__title">Currency Converter</h1>
      <div className="currency__card">
        <label className="currency__field">
          Amount
          <input
            className="currency__input"
            type="number"
            min="0"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
          />
        </label>
        <div className="currency__row">
          <CurrencySelect label="From" value={from} onChange={setFrom} />
          <CurrencySelect label="To" value={to} onChange={setTo} />
        </div>
      </div>
    </main>
  )
}

export default App
```

:::check Check
Two dropdowns and an amount field appear. Change them: they react, but nothing is converted yet.
:::

### Converting

The table in `src/currencies.js` says what **one euro** is worth in every currency (`HUF: 392` means 1 EUR = 392 HUF). To go from
any currency to any other, go through the euro: divide by what one euro is in the "from" currency, multiply by the "to" one.
The result is not stored in state: it can always be calculated from the three values we already have, so we just calculate it on
every draw. (A value that can be worked out from other state is **derived**; storing it too would only give two things to keep in
sync.)

```jsx file=src/App.jsx
import { PER_EUR } from './currencies.js'

// …inside App, after the three useState lines:

const rate = PER_EUR[to] / PER_EUR[from]
const result = Number(amount) * rate

// …in the JSX, inside the card, after the row with the dropdowns:
<p className="currency__result">
  {result.toLocaleString(undefined, { maximumFractionDigits: 2 })} {to}
</p>
<p className="currency__note">
  1 {from} = {rate.toFixed(4)} {to}
</p>
```

`toLocaleString` writes the number the way the visitor's browser prefers (thousands separators, the decimal comma or point), and
`maximumFractionDigits: 2` keeps two decimals at most.

:::check Check
100 EUR to HUF shows 39,200 HUF. Change the amount and the currencies: the answer follows at once. Pick the same currency on
both sides: the rate is 1. Empty the amount: the answer is 0 (an empty text becomes the number 0).
:::

:::mistake Common mistake
Keeping the amount as a number from the start, `useState(100)`, and writing `setAmount(Number(event.target.value))`. The field
then cannot be empty while the user retypes: an empty text becomes `0` and the `0` jumps back into the field. Keep the text in
state, and turn it into a number only where you calculate.
:::

The beginner level is done: commit it.

## Intermediate level {level=2}

### Asking the server

A fixed table goes out of date the next day. Real rates change, so they have to come from a server. `fetch` asks a server for
something and gives back a **promise**: a value that arrives later. We use `fakeFetch`, the same thing with a pretend server
behind it. Try it first, as an experiment (in `App.jsx`, then remove it):

```jsx file=src/App.jsx
import { fakeFetch } from './fakeApi.js'

// …inside App, for a moment:
fakeFetch('/api/rates?base=EUR')
  .then((res) => res.json())
  .then((data) => console.log(data))
```

Open the console (++F12++): after a moment you see an object like `{ base: 'EUR', date: '…', rates: { USD: 1.08, … } }`. Two
things to notice. The answer is not instant: for a moment there is **nothing** to show, so the app needs a "loading" state. And
it can fail, so it needs an "error" state. Every screen that talks to a server has these three states: loading, failed, ready.

:::concept An API key and the environment
Real services often want an **API key**: a long secret text that tells them who is asking. Never write it in the code: the code
ends up on GitHub, and a page that runs in the browser shows its key to anybody. The usual place is a file named `.env`, which
stays out of git, read as `import.meta.env.VITE_RATES_KEY`. Even then, a key in a browser app is only hidden from the repository,
not from visitors. This lesson's server needs no key, so there is nothing to hide.
:::

### A `useFetch` hook

Every screen that loads data repeats the same moves: start loading, remember the answer or the error, ignore an answer that
arrives too late. Instead of writing that again and again, put it in one [[custom hook|custom hook]]. Create `src/useFetch.js`:

```jsx file=src/useFetch.js
import { useEffect, useState } from 'react'
import { fakeFetch } from './fakeApi.js'

// Loads JSON from `url` and says whether it is still loading or failed.
// Pass null as the url to load nothing. `reload()` asks again.
export function useFetch(url) {
  const [state, setState] = useState({ data: null, loading: url !== null, error: null })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (url === null) {
      setState({ data: null, loading: false, error: null })
      return
    }
    let ignore = false // set when the url changed before the answer came back
    setState((old) => ({ ...old, loading: true, error: null }))
    fakeFetch(url)
      .then(async (res) => {
        const body = await res.json()
        if (!res.ok) throw new Error(body.message)
        return body
      })
      .then((data) => {
        if (!ignore) setState({ data, loading: false, error: null })
      })
      .catch((error) => {
        if (!ignore) setState({ data: null, loading: false, error: error.message })
      })
    return () => {
      ignore = true
    }
  }, [url, attempt])

  return { ...state, reload: () => setAttempt((n) => n + 1) }
}
```

Read it slowly, it holds the whole lesson. A custom hook is a function whose name starts with `use` and that uses other hooks. [[useEffect]] runs code after React has drawn the screen; here it runs when the `url` changes (and when `attempt` changes, which is how
`reload` works: it asks again by changing a number). A response has `ok` set to `false` for an error status (400, 404, 503), and
`fetch` does **not** throw for those, so we check `res.ok` ourselves and throw the server's message. `.catch` collects every
failure in one place.

The `ignore` flag handles a race: you pick USD, then quickly GBP. Two requests are in flight, and the USD answer may arrive
**after** the GBP one. When the `url` changes, React runs the cleanup function first (`ignore = true`), so the old request's answer is
thrown away.

:::check Check
Nothing changes on screen yet, the hook is not used. Make sure there are no red errors in the console.
:::

### Loading, error and real rates

Replace the fixed table with the server's rates. The base currency of the request is the "from" currency, so the server answers
"what is one `from` worth in each other currency", which makes the rate `data.rates[to]`. Change `App`:

```jsx file=src/App.jsx
import { useFetch } from './useFetch.js'

// …inside App, instead of the PER_EUR lines:
const { data, loading, error, reload } = useFetch(`/api/rates?base=${from}`)
const rates = data?.base === from ? data.rates : null
const rate = from === to ? 1 : rates?.[to]
const result = rate === undefined || rate === null ? null : Number(amount) * rate
```

`data?.base === from` makes sure the rates belong to the currency chosen **now**: while a new request is loading, `data` is still the
old answer. The server does not list the base itself (1 EUR = 1 EUR), so the same-currency case is handled by hand. In the JSX,
the result part now has three possibilities:

```jsx file=src/App.jsx mark=1-6,7-12
{error && (
  <p className="currency__error">
    Could not load the rates: {error}{' '}
    <button type="button" className="currency__chip" onClick={reload}>Try again</button>
  </p>
)}
{result === null && loading && <p className="currency__status">Loading rates…</p>}
{result !== null && (
  <>
    <p className="currency__result">{result.toLocaleString(undefined, { maximumFractionDigits: 2 })} {to}</p>
    <p className="currency__note">1 {from} = {rate.toFixed(4)} {to}</p>
  </>
)}
```

To see the error state without waiting for bad luck, make the pretend server fail often. Add this at the very top of
`src/App.jsx`, below the imports, and **remove it again** afterwards:

```jsx file=src/App.jsx
import { fakeApi } from './fakeApi.js'

fakeApi.config({ failRate: 0.5 }) // half of the requests fail with a 503 error
```

:::check Check
Reload the page: for a moment "Loading rates…", then the answer. Change the currency: another short loading, and the old
number is not shown for the new currency. With `failRate: 0.5` you see the red box often, and "Try again" asks again. Remove the
`fakeApi.config` line when you are done.
:::

:::mistake Common mistake
Forgetting `res.ok`. `fetch` only fails by itself when the network is down. A 404 or 503 answer is a "successful" request with
an error body, and the app would show `undefined` instead of the message. Always check `res.ok` (or put it in the hook once, as
we did).
:::

### Swap

People constantly want to flip the direction. A button that swaps the two currencies is two state updates in one handler:

```jsx file=src/App.jsx mark=1-4,8-10
const swap = () => {
  setFrom(to)
  setTo(from)
}

// …in the JSX, between the two selects:
<div className="currency__row">
  <CurrencySelect label="From" value={from} onChange={setFrom} />
  <button type="button" className="currency__swap" aria-label="Swap currencies" onClick={swap}>
    ⇄
  </button>
  <CurrencySelect label="To" value={to} onChange={setTo} />
</div>
```

Both `setFrom(to)` and `setTo(from)` read the values of **this** draw, so they swap correctly (state updates are applied together
after the handler). The `aria-label` gives the symbol-only button a name for screen readers.

:::check Check
Click ⇄: EUR to HUF becomes HUF to EUR, with a short loading for the new base. Commit the intermediate level.
:::

## Advanced level {level=3}

### The last known rates

A converter that shows nothing when the server hiccups is a bad one. We can do better: save every good answer in the browser,
and when the server fails (or is still loading), show the saved one, clearly marked. Put it in its own hook, so `App` stays
simple. Create `src/useRates.js`:

```jsx file=src/useRates.js mark=1-3,8-9,11-13,15-23
import { useEffect } from 'react'
import { useFetch } from './useFetch.js'
import { useLocalStorage } from './useLocalStorage.js'

// The rates for one base currency. Every good answer is saved in the browser;
// while the server is slow or failing, the last saved answer is used.
export function useRates(base) {
  const { data, loading, error, reload } = useFetch(`/api/rates?base=${base}`)
  const [saved, setSaved] = useLocalStorage('currency-last-rates', {})
  const fresh = data?.base === base ? data : null

  useEffect(() => {
    if (fresh) setSaved((old) => ({ ...old, [base]: fresh }))
  }, [fresh, base, setSaved])

  const shown = fresh ?? saved[base] ?? null
  return {
    rates: shown?.rates ?? null,
    date: shown?.date ?? null,
    loading,
    stale: !fresh && shown !== null,
    error: shown ? null : error,
    reload,
  }
}
```

`saved` is an object with one entry per base currency (`{ EUR: {…}, USD: {…} }`). A hook can use other hooks: `useRates` is built
from `useFetch` and `useLocalStorage`. `fresh ?? saved[base] ?? null` means "the new answer, or else the saved one, or else
nothing". We only report an `error` when there is nothing at all to show. In `App`, one line replaces `useFetch` and the `rates`
line, and the note under the result tells where the number comes from:

```jsx file=src/App.jsx mark=1,3,6-8
import { useRates } from './useRates.js'

// …inside App, instead of the useFetch and rates lines:
const { rates, date, loading, stale, error, reload } = useRates(from)

// …in the JSX, under the rate note:
{date && (
  <p className="currency__note">{stale ? `Saved rate (${date}) while the server is not answering.` : `Rates of ${date}`}</p>
)}
```

:::check Check
Use a pair (EUR to USD), let it load. Reload the page, and put `fakeApi.config({ failRate: 1 })` back for a moment: the result
still shows, with the "Saved rate" note, and no red box. Choose a base you have never loaded: now the error box appears, because
there is nothing saved. Remove the `config` line afterwards.
:::

### Favorite pairs

Someone who converts EUR to HUF every day does not want to pick both dropdowns every time. A list of favorite pairs, kept in the
browser, gives them one click. A pair is a short text, `"EUR-HUF"`, so the list is an array of texts. In `App`:

```jsx file=src/App.jsx
import { useLocalStorage } from './useLocalStorage.js'

// …inside App:
const [favorites, setFavorites] = useLocalStorage('currency-favorites', [])
const pair = `${from}-${to}`
const isFavorite = favorites.includes(pair)

const saveFavorite = () => setFavorites([...favorites, pair])
const applyPair = (value) => {
  const [a, b] = value.split('-')
  setFrom(a)
  setTo(b)
}
```

`split('-')` cuts `"EUR-HUF"` into `['EUR', 'HUF']`, and the two pieces are taken apart straight into `a` and `b`. Then, under the
card, a second card shows the list:

```jsx file=src/App.jsx
<section className="currency__card">
  <h2 className="currency__note">Favorite pairs</h2>
  <div className="currency__favorites">
    {favorites.length === 0 && <span className="currency__note">No favorite pairs yet.</span>}
    {favorites.map((value) => (
      <button key={value} type="button" className="currency__chip" onClick={() => applyPair(value)}>
        {value.replace('-', ' → ')}
      </button>
    ))}
  </div>
  <button type="button" className="currency__button currency__button--ghost" disabled={isFavorite || from === to} onClick={saveFavorite}>
    {isFavorite ? 'Saved' : 'Save this pair'}
  </button>
</section>
```

The pair itself is the `key`: it is unique in the list, because the "Save" button is disabled when the pair is already there.

:::check Check
Save EUR to HUF, then USD to JPY. Click the first chip: both dropdowns switch. Refresh the page: the chips are still there. The
save button says "Saved" for a pair that is already in the list, and is disabled for the same currency on both sides.
:::

:::try Try it
A button to remove a favorite (`filter` makes a new list without it). Or show the result for a list of five currencies at once from one
request: the answer already holds all the rates of the base, so one `useRates` call is enough. A real 30-day chart needs a server
that gives historical rates; with a real service, you would add one more `useFetch` call and draw the points as small bars.
:::

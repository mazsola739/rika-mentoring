# What we build

A word game: you type in a name, an animal, a verb and a few more words, and the page writes a funny story with them.
It is a good place to practice form fields, and to learn how text is put
together from pieces: string templates, replacing parts of a text, and showing something only when a condition is met.

:::levels
- Five fields that fill a story, which appears when all of them are filled. | about 1.5 hours
- Several stories to choose from, and a "Surprise me" button. | about 1 hour
- The words you typed are highlighted in the story, and you can copy it. | about 1 hour
:::

**Before you start you need:** the basics. It helps, but is not required, to know components, props, state and
controlled fields.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 04-mad-libs/start https://github.com/mazsola739/rika-mentoring.git mad-libs
cd mad-libs
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `mad-libs` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows the title "Mad Libs". `src/App.css` is ready and styles the class names used in the code below (`ml`,
`ml__field`, `ml__story`, …).
:::

### The fields

The words the player types are data, so we describe them once, in a list, and build the fields from it. Create
`src/fields.js`:

```js file=src/fields.js mark=1-7
export const FIELDS = [
  { key: 'name', label: 'A name' },
  { key: 'animal', label: 'An animal' },
  { key: 'verb', label: 'A verb ending in -ing' },
  { key: 'place', label: 'A place' },
  { key: 'food', label: 'A food' },
]
```

Each item is an [[object]] with a `key` (the name we use in code) and a `label` (what the player reads). If you want a sixth
word later, you add one line here. Every field looks the same, so it is a component. Create `src/components/Field.jsx`:

```jsx file=src/components/Field.jsx mark=1-8,10
function Field({ label, value, onChange }) {
  return (
    <label className="ml__field">
      {label}
      <input type="text" value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  )
}

export default Field
```

`Field` receives [[props]], the values its parent writes on the tag (`label`, `value`, `onChange`). It is a
[[controlled]] input: the field only shows the value it is given, and every typed letter goes out through `onChange`,
a function that React calls on each change. We pass up the plain text (`event.target.value`), so the parent does not have to know about
events. Now `App` keeps all the words in one state object:

```jsx file=src/App.jsx mark=1,3-4,6,9,11,16-25
import { useState } from 'react'
import './App.css'
import Field from './components/Field.jsx'
import { FIELDS } from './fields.js'

const EMPTY = Object.fromEntries(FIELDS.map((field) => [field.key, '']))

function App() {
  const [words, setWords] = useState(EMPTY)

  const setWord = (key, value) => setWords({ ...words, [key]: value })

  return (
    <main className="ml">
      <h1 className="ml__title">Mad Libs</h1>
      <form className="ml__form" onSubmit={(event) => event.preventDefault()}>
        {FIELDS.map((field) => (
          <Field
            key={field.key}
            label={field.label}
            value={words[field.key]}
            onChange={(value) => setWord(field.key, value)}
          />
        ))}
      </form>
    </main>
  )
}

export default App
```

`FIELDS.map(…)` turns each item into `[key, '']` and `Object.fromEntries` builds `{ name: '', animal: '', … }` from those
pairs: the empty starting state. [[State]] is a value React remembers for a component: `useState(EMPTY)` gives back the
current value (`words`) and the function that changes it (`setWords`), which makes React redraw. `setWord` builds a copy
of the object (the three dots `...words` copy the old values) with one word replaced, because React notices only a new
object. In the JSX, `map` makes one `Field` per item, and each needs a `key`, a unique name that lets React tell them
apart.
Pressing ++Enter++ in a form would submit it and reload the page, so `event.preventDefault()` cancels that.

:::check Check
Five fields appear. You can type in every one of them, and the text stays there: each field is fed from `words`.
:::

:::mistake Common mistake
Writing `setWords({ [key]: value })` without the `...words` part. Then the object holds only the last field you typed in,
and the other four disappear. Always copy the rest of the old object first.
:::

### The story, from a template

A story is a text with holes. JavaScript has a [[template literal]] for this: a text between backticks (`` ` ``) in which
`${…}` puts in any value. Create `src/story.js`:

```js file=src/story.js mark=1-3
export function makeStory(words) {
  return `One sunny morning, ${words.name} set off for ${words.place}. On the way a giant ${words.animal} appeared. Instead of running away, ${words.name} started ${words.verb} and handed over a plate of ${words.food}. The ${words.animal} loved it, and they were best friends ever after.`
}
```

Show it under the form. A story with empty holes would read "set off for . On the way a giant" so it should appear only when
every field is filled. Showing different things in different situations is [[conditional rendering]]: in JSX we use a
conditional expression, `condition ? this : that`:

```jsx file=src/App.jsx mark=2,5,8-12
import { FIELDS } from './fields.js'
import { makeStory } from './story.js'

// …inside App, above the return:
const missing = FIELDS.filter((field) => words[field.key].trim() === '').length

// …in the JSX, under the form:
{missing === 0 ? (
  <p className="ml__story">{makeStory(words)}</p>
) : (
  <p className="ml__hint">{missing} more words to go before the story appears.</p>
)}
```

`trim()` cuts the spaces off both ends, so a field with only spaces counts as empty. `missing` is a value
**derived** from the state: we calculate it again on every draw, instead of keeping a second copy that could fall out of sync.

:::check Check
Fill in the fields one by one: the hint counts down, and when the last field gets a letter, the story appears. Delete one
field: the story goes away again.
:::

### Start over

A button that clears the fields: the state goes back to `EMPTY`.

```jsx file=src/App.jsx mark=3-5
// …in the JSX, after the story paragraph (inside the same fragment):
<div className="ml__actions">
<button type="button" className="ml__button ml__button--ghost" onClick={() => setWords(EMPTY)}>
  Start over
</button>
</div>
```

The story paragraph and the new button row now come together, so wrap them in a fragment `<>…</>`: the conditional
still returns one thing, and a fragment adds no element to the page.

:::check Check
Click "Start over": every field is empty, and the hint is back. The beginner level is done: commit it
(`git add .`, `git commit -m "Beginner level done"`).
:::

## Intermediate level {level=2}

### More stories

One story gets boring. We keep the stories in data, with holes written as `{name}` in curly braces, and fill them with one
small function. Create `src/stories.js` (it replaces `story.js`, which you can delete):

```js file=src/stories.js mark=1-14,17-19
export const STORIES = [
  {
    title: 'The Big Adventure',
    text: 'One sunny morning, {name} set off for {place}. On the way a giant {animal} appeared. Instead of running away, {name} started {verb} and handed over a plate of {food}. The {animal} loved it, and they were best friends ever after.',
  },
  {
    title: 'The Strange Recipe',
    text: 'The most famous chef in the world, {name}, is cooking a special lunch in {place} today. The secret ingredient is {food}. When the guest arrived, a {animal}, everybody started {verb}. The restaurant has been full ever since.',
  },
  {
    title: 'Breaking News',
    text: 'Breaking news from {place}! {name} says a {animal} stole their lunch: {food}. Witnesses say the thief was {verb} the whole time. The police are investigating.',
  },
]

// Fill the holes with the player's words.
export function fillStory(text, words) {
  return text.replace(/\{(\w+)\}/g, (_, key) => words[key])
}
```

`replace` looks for a pattern in the text: `/\{(\w+)\}/g` is a [[regular expression]] that means "an opening brace, one or
more letters, a closing brace", everywhere in the text (`g`). The function we give is called for every match, and its
result replaces the match: `key` is the part in the brackets of the pattern (`name`, `animal`, …), so it is swapped for
the player's word. Now `App` needs to know which story is chosen:

```jsx file=src/App.jsx mark=2,5-6,9-22,25
import { FIELDS } from './fields.js'
import { STORIES, fillStory } from './stories.js'

// …inside App:
const [storyIndex, setStoryIndex] = useState(0)
const story = STORIES[storyIndex]

// …in the JSX, between the form and the story:
<div className="ml__actions">
  <select
    className="ml__select"
    aria-label="Story"
    value={storyIndex}
    onChange={(event) => setStoryIndex(Number(event.target.value))}
  >
    {STORIES.map((item, index) => (
      <option key={item.title} value={index}>
        {item.title}
      </option>
    ))}
  </select>
</div>

// …and the story itself:
<p className="ml__story">{fillStory(story.text, words)}</p>
```

A `<select>` is controlled exactly like a text field: `value` in, `onChange` out. We keep the **index** of the story in the
state, and the story itself is looked up from the list.

:::check Check
Pick another story in the list: the same words are poured into a different text, and the story changes at once.
:::

### Surprise me

A button that picks a random story. `Math.random() * STORIES.length` gives a number from 0 up to (but not including) the length;
`Math.floor` rounds it down to a whole index.

```jsx file=src/App.jsx mark=2-8
// …in the "ml__actions" div, after the select:
<button
  type="button"
  className="ml__button ml__button--ghost"
  onClick={() => setStoryIndex(Math.floor(Math.random() * STORIES.length))}
>
  Surprise me
</button>
```

:::try Try it
Add a fourth story to `STORIES`. Do you need to change `App`? No: the list, the story picker and the random button all
read `STORIES`. That is why we keep content in data.
:::

## Advanced level {level=3}

### Highlighting the words

Players love to spot where their words landed. To mark them we cannot use a plain string any more: we need a piece of
JSX for every word. `split` with a pattern that has a capture group cuts the text at the holes and keeps the names in
between: `'Hello {name}!'` becomes `['Hello ', 'name', '!']`, and every second piece (the odd places) is a name. Add to
`src/stories.js`:

```js file=src/stories.js mark=2-4
// Cut a story into pieces: with the capture group, every second piece is the name of a hole.
export function splitStory(text) {
  return text.split(/\{(\w+)\}/)
}
```

and draw the pieces in `App`: a text piece as it is, a hole as a `<mark>` with the player's word.

```jsx file=src/App.jsx mark=1,4-8
import { STORIES, fillStory, splitStory } from './stories.js'

// …the story paragraph becomes:
<p className="ml__story">
  {splitStory(story.text).map((part, index) =>
    index % 2 === 1 ? <mark key={index}>{words[part]}</mark> : part,
  )}
</p>
```

`index % 2 === 1` is true for the odd places (`%` is the remainder of a division). The `key` here is the index: it is
safe, because the list is rebuilt from the text and never reordered.

:::check Check
The story appears again, now with every word you typed on a yellow background.
:::

### Copy the story

The highlighted version is made of elements, so for the clipboard we use the plain text from `fillStory`.
`navigator.clipboard.writeText` takes a moment, so in an `async` function we wait for it with `await`; `try … catch`
handles a failure, and `setTimeout` switches "Copied!" back after some milliseconds:

```jsx file=src/App.jsx mark=2,4-12,15-17
// …inside App:
const [copied, setCopied] = useState(false)

const copy = async () => {
  try {
    await navigator.clipboard.writeText(fillStory(story.text, words))
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  } catch {
    setCopied(false)
  }
}

// …in the actions, next to "Start over":
<button type="button" className="ml__button" onClick={copy}>
  {copied ? 'Copied!' : 'Copy'}
</button>
```

:::check Check
Click "Copy" and paste the story into any text field: the plain story, without the highlighting, is there.
:::

:::try Try it
Let the player edit the story: put a `<textarea>` with its own state in place of the dropdown, so they can write a story
with their own `{name}`-style holes. Whatever `fields.js` lists would be the words that make sense in it.
:::

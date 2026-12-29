# What we build

A notes app: write a note with a title, see all notes as cards, delete the ones you do not need, search through them, and
see when each was written. Notes are the first app where the data is **text that matters**, so we take more care: asking
before deleting, keeping the notes in the browser, and handling dates properly.

:::levels
- Write notes, see them as cards, delete them. | about 1.5 hours
- Dates, a search box, and notes that are saved in the browser. | about 1.5 hours
- Editing a note, a live word count, and the latest change shown first. | about 1.5 hours
:::

**Helpful to know (recommended, not required):** components, state, lists and forms. Each is explained where it first appears.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 11-notes/start https://github.com/mazsola739/rika-mentoring.git notes-app
cd notes-app
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `notes-app` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows the title "Notes". The exercise brings `src/App.css` (the ready classes `notes`, `notes__form`,
`notes__card`, …) and `src/useLocalStorage.js` (a ready-made [[hook]] that keeps a value in the browser; we use it at the intermediate level).
:::

### The form

A note is `{ id, title, body }`. Writing one needs a title field and a larger text area; both are controlled fields, and the form
keeps them. The form remembers the text in [[state]] (`useState`): a value that survives between draws, and changing it with its setter draws the screen again. A controlled field shows what is in the state and writes every change back with `onChange`. `onSave` is a [[prop|props]]: an input the component gets from the component that uses it. When the form is sent (`onSubmit`; `event.preventDefault()` stops the browser from reloading the page), it hands the finished note up. A note without a title gets one ("Untitled"), and a completely
empty note is not saved. Create `src/components/NoteForm.jsx`:

```jsx file=src/components/NoteForm.jsx mark=1,3-5,7-13,15-38,40
import { useState } from 'react'

function NoteForm({ onSave }) {
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')

  const submit = (event) => {
    event.preventDefault()
    if (title.trim() === '' && body.trim() === '') return
    onSave({ title: title.trim() || 'Untitled', body: body.trim() })
    setTitle('')
    setBody('')
  }

  return (
    <form className="notes__form" onSubmit={submit}>
      <input
        className="notes__field"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="Title"
        aria-label="Title"
      />
      <textarea
        className="notes__field"
        value={body}
        onChange={(event) => setBody(event.target.value)}
        placeholder="Write your note…"
        aria-label="Write your note…"
      />
      <div className="notes__actions">
        <button type="submit" className="notes__button">
          Save note
        </button>
      </div>
    </form>
  )
}

export default NoteForm
```

A `<textarea>` is controlled like an `<input>`: in React it takes its text from `value`, not from what is written between its tags.
`title.trim() || 'Untitled'` means "the trimmed title, or 'Untitled' if that is empty": `||` takes the second when the first is
an empty text.

### Cards

Each note is shown as a card. The card only shows, and reports the click of the delete button. Create
`src/components/NoteCard.jsx`:

```jsx file=src/components/NoteCard.jsx mark=1-16,18
function NoteCard({ note, onDelete }) {
  return (
    <li>
      <article className="notes__card">
        <h3 className="notes__card-title">{note.title}</h3>
        <p className="notes__card-body">{note.body}</p>
        <footer className="notes__card-foot">
          <span />
          <button type="button" className="notes__link notes__link--danger" onClick={onDelete}>
            Delete
          </button>
        </footer>
      </article>
    </li>
  )
}

export default NoteCard
```

An `<article>` is the right element for a self-contained piece such as a note, and a `<footer>` can close it. The card's text
keeps your line breaks, because the CSS has `white-space: pre-wrap`. Now `App` holds the list. New notes go to the **front** of the
array, so the newest is on top: `map` turns every note into a card, and each gets a `key`: a unique value by which React tells the list items apart.

```jsx file=src/App.jsx mark=1,3-4,7,9,11-14,19-32
import { useState } from 'react'
import './App.css'
import NoteCard from './components/NoteCard.jsx'
import NoteForm from './components/NoteForm.jsx'

function App() {
  const [notes, setNotes] = useState([])

  const addNote = ({ title, body }) => setNotes([{ id: crypto.randomUUID(), title, body }, ...notes])

  const deleteNote = (id) => {
    if (!window.confirm('Delete this note?')) return
    setNotes(notes.filter((note) => note.id !== id))
  }

  return (
    <main className="notes">
      <h1 className="notes__title">Notes</h1>
      <div className="notes__layout">
        <NoteForm onSave={addNote} />
        <div className="notes__main">
          {notes.length === 0 ? (
            <p className="notes__empty">No notes yet. Write the first one!</p>
          ) : (
            <ul className="notes__list">
              {notes.map((note) => (
                <NoteCard key={note.id} note={note} onDelete={() => deleteNote(note.id)} />
              ))}
            </ul>
          )}
        </div>
      </div>
    </main>
  )
}

export default App
```

`window.confirm(…)` is the browser's built-in question box: it returns `true` if the user presses OK. A note might hold a
lot of writing, and a deleted note is gone, so it is worth the extra click. `[{ … }, ...notes]` is a new array with the new note
first, and then all the old ones.

:::check Check
Write a title and a text, press "Save note": a card appears on the right, and the form empties. Add a second: it goes on top. Click Delete: the browser asks, and
"Cancel" keeps the note. Write two lines in the text area: the card shows both. The beginner level is done: commit it.
:::

## Intermediate level {level=2}

### Dates

Every note should say when it was written. We store the moment as a text in the standard format (`'2026-10-03T14:05:09.000Z'`, made by
`new Date().toISOString()`): it is the same everywhere, sorts correctly as plain text, and survives being saved in the browser,
which only keeps text. For people we turn it into a readable form with `Intl.DateTimeFormat`, which writes dates the way
the visitor's language does. Create `src/formatDate.js`:

```js file=src/formatDate.js mark=2,4
// A date for people: "Oct 3, 2026, 4:05 PM", in the language of the visitor's browser.
const formatter = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })

export const formatDate = (iso) => formatter.format(new Date(iso))
```

`undefined` means "the browser's own language"; you could write `'en-GB'` or `'hu-HU'` to force one. The formatter is made once,
outside the function, because making it is slower than using it. The notes get a `createdAt`, and the card shows it. A `<time>`
element with a `dateTime` attribute tells machines the exact moment, while people read the text inside:

```jsx file=src/App.jsx mark=1-4
const addNote = ({ title, body }) => {
  const now = new Date().toISOString()
  setNotes([{ id: crypto.randomUUID(), title, body, createdAt: now }, ...notes])
}
```

```jsx file=src/components/NoteCard.jsx mark=1,4-6
import { formatDate } from '../formatDate.js'

// …in the footer, instead of the empty span:
<span>
  Created: <time dateTime={note.createdAt}>{formatDate(note.createdAt)}</time>
</span>
```

:::check Check
A new note shows "Created: Oct 3, 2026, 4:05 PM" (in your language and time zone). If the page turns blank, reload it: notes written before
this step have no date, but they are not saved yet, so reloading removes them. (The same goes for the next steps: delete the test notes whenever a new property arrives, or
clear the saved data in the developer tools.)
:::

### Search

With many notes you search. The text of the box is state, and the list that is shown is **derived**: the notes whose title or
text contains the search words. The notes themselves are never touched, so clearing the box brings everything back.
Both sides are made lowercase so that capital letters do not matter, and `includes('')` is true for any text, so an empty box
shows everything without a special case:

```jsx file=src/App.jsx mark=2,5-6,9-17,20
// …inside App:
const [query, setQuery] = useState('')

// The notes that match the search.
const needle = query.trim().toLowerCase()
const visible = notes.filter((note) => `${note.title} ${note.body}`.toLowerCase().includes(needle))

// …in the "notes__main" div, above the list:
<input
  className="notes__field"
  type="search"
  value={query}
  onChange={(event) => setQuery(event.target.value)}
  placeholder="Search notes"
  aria-label="Search notes"
/>
<p className="notes__count">{visible.length} of {notes.length} notes</p>

// …the list shows `visible`, and the empty message tells the two cases apart:
<p className="notes__empty">{notes.length === 0 ? 'No notes yet. Write the first one!' : 'Nothing matches.'}</p>
```

Use `visible.length === 0` as the condition of the empty message, and map over `visible`.

:::check Check
Write three notes and type a word of one in the box: only that card stays, and the counter says "1 of 3 notes". Clear the box: all
three are back.
:::

### Saved notes

Notes are the one thing you must not lose. Use the hook from the exercise instead of `useState`:

```jsx file=src/App.jsx mark=1,4
import { useLocalStorage } from './useLocalStorage.js'

// …inside App, instead of useState([]):
const [notes, setNotes] = useLocalStorage('notes-list', [])
```

:::check Check
Write a note, refresh the page, close and reopen the tab: the notes are there, with their dates. The `query` is an ordinary
`useState`: the search starts empty every time, as it should.
:::

## Advanced level {level=3}

### Editing a note

A real notes app lets you change a note. We reuse the form: it can show either a new note or an existing one. `App` keeps the
`id` of the note being edited (`null` when none), and `editing` is that note, looked up from the list (`?? null` gives `null` when
`find` finds nothing). Clicking "Edit" on a card sets the id, and the form gets the note. The form starts its fields from the
note: `note?.title ?? ''` is "the note's title, or an empty text if there is no note" (`?.` safely reads a property of
something that may be `null`). It also counts the words as you type: a derived value, split on any run of spaces
(`/\s+/`):

```jsx file=src/components/NoteForm.jsx mark=2-5,11-14
// `note` is the note being edited, or null for a new one.
function NoteForm({ note, onSave, onCancel }) {
  const [title, setTitle] = useState(note?.title ?? '')
  const [body, setBody] = useState(note?.body ?? '')
  const words = body.trim() === '' ? 0 : body.trim().split(/\s+/).length

  const submit = (event) => {
    event.preventDefault()
    if (title.trim() === '' && body.trim() === '') return
    onSave({ title: title.trim() || 'Untitled', body: body.trim() })
    if (!note) {
      setTitle('')
      setBody('')
    }
  }

  // …the return stays as it was, with the changes below
}
```

In the JSX, the count goes under the text area, the main button changes its text with the mode, and a Cancel button shows up while editing:

```jsx file=src/components/NoteForm.jsx mark=1,4,6-10
<p className="notes__words">{words} words</p>
// …
<button type="submit" className="notes__button">
  {note ? 'Update note' : 'Save note'}
</button>
{note && (
  <button type="button" className="notes__button notes__button--ghost" onClick={onCancel}>
    Cancel
  </button>
)}
```

The fields start from the note only **once**, when the component is created. To restart them for another note, we use a trick with `key`: `key={editing?.id ?? 'new'}` on the form. A different note means a different `key`, and a different `key` means a brand-new
form with fresh state. In `App`:

```jsx file=src/App.jsx mark=1-2,4-12,15,18
const [editingId, setEditingId] = useState(null)
const editing = notes.find((note) => note.id === editingId) ?? null

const saveNote = ({ title, body }) => {
  const now = new Date().toISOString()
  if (editing) {
    setNotes(notes.map((note) => (note.id === editing.id ? { ...note, title, body, updatedAt: now } : note)))
    setEditingId(null)
  } else {
    setNotes([{ id: crypto.randomUUID(), title, body, createdAt: now, updatedAt: now }, ...notes])
  }
}

// …the form in the JSX:
<NoteForm key={editing?.id ?? 'new'} note={editing} onSave={saveNote} onCancel={() => setEditingId(null)} />

// …and the card gets a way to start editing:
<NoteCard key={note.id} note={note} editing={note.id === editingId} onEdit={() => setEditingId(note.id)} onDelete={() => deleteNote(note.id)} />
```

`saveNote` now does both jobs: one `map` that replaces the note being edited with a changed copy and a new `updatedAt`, or the
"add to the front" from before, which also sets `updatedAt`. In `NoteCard`, a second link calls `onEdit`, and the card gets the
class `is-editing` while it is the one being edited. Deleting the note you are editing should close the form too: add
`if (id === editingId) setEditingId(null)` to `deleteNote`.

The whole `NoteCard` now looks like this (the new props are `editing` and `onEdit`):

```jsx file=src/components/NoteCard.jsx mark=3,6,12,15-17
import { formatDate } from '../formatDate.js'

function NoteCard({ note, editing, onEdit, onDelete }) {
  return (
    <li>
      <article className={editing ? 'notes__card is-editing' : 'notes__card'}>
        <h3 className="notes__card-title">{note.title}</h3>
        <p className="notes__card-body">{note.body}</p>
        <footer className="notes__card-foot">
          <span>
            Created: <time dateTime={note.createdAt}>{formatDate(note.createdAt)}</time>
          </span>
          <button type="button" className="notes__link" onClick={onEdit}>
            Edit
          </button>
          <button type="button" className="notes__link notes__link--danger" onClick={onDelete}>
            Delete
          </button>
        </footer>
      </article>
    </li>
  )
}

export default NoteCard
```

:::check Check
Click "Edit" on a card: the form fills with its title and text, the button says "Update note", and "Cancel" appears. Change the text and
update: the card changes. Click "Edit" on another card in the middle of an edit: the form switches to that note.
:::

### The latest change first

An edited note should rise to the top, and the card should say "Edited", not "Created". The search result gets sorted by `updatedAt`:
ISO dates are text, and text in this format sorts in time order, so `localeCompare` is enough. Notes saved earlier have no `updatedAt` yet, so `??` falls back to `createdAt` for them. `filter` has made a copy, so `sort` is safe:

```jsx file=src/App.jsx mark=3
const visible = notes
  .filter((note) => `${note.title} ${note.body}`.toLowerCase().includes(needle))
  .sort((a, b) => (b.updatedAt ?? b.createdAt).localeCompare(a.updatedAt ?? a.createdAt))
```

```jsx file=src/components/NoteCard.jsx mark=1,4
const changed = note.updatedAt !== undefined && note.updatedAt !== note.createdAt

// …in the footer:
{changed ? 'Edited' : 'Created'}: <time dateTime={changed ? note.updatedAt : note.createdAt}>{formatDate(changed ? note.updatedAt : note.createdAt)}</time>
```

:::check Check
Edit the oldest note: it jumps to the top and says "Edited:" with the new time.
:::

:::try Try it
Add a "pin" to a note: a `pinned` property, and sort the pinned ones first (`Number(b.pinned) - Number(a.pinned) || …`). Or add colors:
a small `<select>` in the form that sets a `color` property, used by the card as its background.
:::

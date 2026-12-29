# What we build

The classic to-do list: add tasks, tick them off, delete them. It is the classic because it contains every basic move of a
React app on a list of things: **c**reate, **r**ead, **u**pdate and **d**elete, with the data in state. You also learn
filtering a list without losing anything, and keeping the list in the browser.

:::levels
- Add, complete and delete tasks. | about 2 hours
- "All / Active / Done" filters, a counter, and a list that is saved in the browser. | about 1 hour
- Editing a task in place, and a button that clears the completed ones. | about 1 hour
:::

**Before you start you need:** the basics. It helps, but is not required, to know components, props and state.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 09-todo/start https://github.com/mazsola739/rika-mentoring.git todo-list
cd todo-list
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `todo-list` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows the title "To-Do List". `src/App.css` is ready and styles the class names used below (`todo`,
`todo__form`, `todo__item`, …). The exercise also contains `src/useLocalStorage.js`, a small ready-made [[hook]] that we
use at the intermediate level.
:::

### Adding a task

A task is an object: `{ id, text, done }`. The `id` is a unique name, so that we can always say which task we mean (two tasks
can have the same text). `crypto.randomUUID()` makes one: a long random text that never repeats. The list is an array in state, in
`App`. The field for the new text belongs to the form, and nobody else needs it, so the form keeps it and only hands up the
finished text, through a function prop. Create `src/components/TaskForm.jsx`:

```jsx file=src/components/TaskForm.jsx mark=1,3-4,6-12,14-28,30
import { useState } from 'react'

function TaskForm({ onAdd }) {
  const [text, setText] = useState('')

  const submit = (event) => {
    event.preventDefault()
    const clean = text.trim()
    if (clean === '') return
    onAdd(clean)
    setText('')
  }

  return (
    <form className="todo__form" onSubmit={submit}>
      <input
        className="todo__input"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="What needs doing?"
        aria-label="New task"
      />
      <button type="submit" className="todo__button">
        Add
      </button>
    </form>
  )
}

export default TaskForm
```

`{ onAdd }` is a [[prop|props]], a value (here a function) that the parent writes on the tag. `useState('')` creates
[[state]], a value React remembers for the component: `text` is the value, `setText` changes it and makes React redraw.
The field is [[controlled]]: it shows `text`, and `onChange` stores every typed letter.

We listen to the form's `onSubmit`, not the button's click: that way ++Enter++ in the field adds the task too. A form submit
would reload the page, so `event.preventDefault()` cancels that. An empty text is ignored, and after adding, the field is
emptied. Now `App`:

```jsx file=src/App.jsx mark=1,3,6,8,13
import { useState } from 'react'
import './App.css'
import TaskForm from './components/TaskForm.jsx'

function App() {
  const [tasks, setTasks] = useState([])

  const addTask = (text) => setTasks([...tasks, { id: crypto.randomUUID(), text, done: false }])

  return (
    <main className="todo">
      <h1 className="todo__title">To-Do List</h1>
      <TaskForm onAdd={addTask} />
    </main>
  )
}

export default App
```

`[...tasks, newTask]` is a **new** array: all the old tasks, then the new one. Never `tasks.push(…)`: that changes the old array,
and React would not see a change.

### Showing the list

To show a list, `map` turns every task into a `<li>`. Each needs a `key`, the unique name that lets React tell the items
apart when the list changes: the `id` is exactly for this. When the list is empty, a friendly line is better than empty space.
Add to `App`, under the form:

```jsx file=src/App.jsx mark=1-11
{tasks.length === 0 ? (
  <p className="todo__empty">Nothing here yet. Add a task!</p>
) : (
  <ul className="todo__list">
    {tasks.map((task) => (
      <li key={task.id} className="todo__item">
        {task.text}
      </li>
    ))}
  </ul>
)}
```

:::check Check
Type a task and press ++Enter++: it appears in the list, and the field empties. Add a few. An empty field adds nothing. At the
start you see the "Nothing here yet" line.
:::

:::mistake Common mistake
Using the **index** of the item as the `key` (`tasks.map((task, index) => <li key={index}>`). When you delete a task from the
middle, the indexes shift, and React matches the old rows to the wrong tasks: checkboxes and edit fields stick to the wrong
line. A stable id does not have this problem.
:::

### Completing and deleting

Each row gets its own component with a checkbox, the text and a delete button. It does not change anything itself: it only
reports a click through function props, and `App`, which owns the list, decides. Create `src/components/TaskItem.jsx`:

```jsx file=src/components/TaskItem.jsx mark=1-13,15
function TaskItem({ task, onToggle, onDelete }) {
  return (
    <li className={task.done ? 'todo__item is-done' : 'todo__item'}>
      <label className="todo__label">
        <input type="checkbox" checked={task.done} onChange={onToggle} />
        <span className="todo__text">{task.text}</span>
      </label>
      <button type="button" className="todo__icon" aria-label={`Delete: ${task.text}`} onClick={onDelete}>
        ×
      </button>
    </li>
  )
}

export default TaskItem
```

The row gets the class `is-done` when the task is done: the CSS strikes the text through. The `aria-label` gives the icon
button a name that a screen reader can say. In `App`, two functions change the list. To change **one** task, `map` makes a new
array where that task is replaced by a copy with `done` flipped; to remove one, `filter` keeps all the others:

```jsx file=src/App.jsx mark=1,4-5,9-16
import TaskItem from './components/TaskItem.jsx'

// …inside App, after addTask:
const toggleTask = (id) => setTasks(tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task)))
const deleteTask = (id) => setTasks(tasks.filter((task) => task.id !== id))

// …and the list uses TaskItem:
<ul className="todo__list">
  {tasks.map((task) => (
    <TaskItem
      key={task.id}
      task={task}
      onToggle={() => toggleTask(task.id)}
      onDelete={() => deleteTask(task.id)}
    />
  ))}
</ul>
```

`{ ...task, done: !task.done }` copies every property of the task and then overrides `done`. `task.id !== id` is true for
every task except the one to remove, so `filter` drops exactly that one.

:::check Check
Tick a task: it turns grey and strikes through; untick: back to normal. Click × on a task from the middle: only that one goes,
and the others keep their state. The beginner level is done: commit it.
:::

## Intermediate level {level=2}

### Filters and a counter

With many tasks you want to see only what is left. The filter is state: `'all'`, `'active'` or `'done'`. The list that we show
is **derived**: a filtered copy, calculated on every draw. The real `tasks` array stays whole, so switching the filter never
loses anything.

```jsx file=src/App.jsx mark=1,4,6-11,14-26,29-31
const FILTERS = { all: 'All', active: 'Active', done: 'Done' }

// …inside App:
const [filter, setFilter] = useState('all')

const left = tasks.filter((task) => !task.done).length
const visible = tasks.filter((task) => {
  if (filter === 'active') return !task.done
  if (filter === 'done') return task.done
  return true
})

// …in the JSX, between the form and the list:
<div className="todo__filters" role="group" aria-label="Filter">
  {Object.keys(FILTERS).map((name) => (
    <button
      key={name}
      type="button"
      className={filter === name ? 'todo__filter is-active' : 'todo__filter'}
      aria-pressed={filter === name}
      onClick={() => setFilter(name)}
    >
      {FILTERS[name]}
    </button>
  ))}
</div>

// …the list shows `visible` instead of `tasks`, and under it the counter:
<div className="todo__footer">
  <span>{left} tasks left</span>
</div>
```

The empty-state line should now say something different when the list is empty only because of the filter. Use
`visible.length === 0` for the condition (instead of `tasks.length === 0`), and change the `<p>` line under it to this:

```jsx file=src/App.jsx
<p className="todo__empty">{tasks.length === 0 ? 'Nothing here yet. Add a task!' : 'No tasks in this filter.'}</p>
```

:::check Check
Add three tasks, tick one. "Active" shows two, "Done" shows one, "All" three, and the counter says "2 tasks left". Switch to
"Done", untick the task: it disappears from that view (it is not done any more), and it is back in "All".
:::

### A list that stays

Close the tab, and the tasks are gone. `useLocalStorage` from `src/useLocalStorage.js` is a drop-in replacement for `useState`
that also saves the value in the browser and reads it back at the start. A [[hook]] is a function whose name starts with
`use`; this one keeps the value with `useState`, saves it in [[localStorage]] (text the browser keeps under a name) after
every change with `useEffect`, and gives back the same pair as `useState`. In `App`, change one line and add an import:

```jsx file=src/App.jsx mark=1,4
import { useLocalStorage } from './useLocalStorage.js'

// …inside App, instead of useState([]):
const [tasks, setTasks] = useLocalStorage('todo-tasks', [])
```

Nothing else changes. The `filter` stays an ordinary `useState`: you do not want the filter to come back after a refresh,
but the tasks you do.

:::check Check
Add tasks, tick one, refresh the page: everything is still there. In the developer tools (++F12++), **Application** → **Local
Storage**, the entry `todo-tasks` holds the list as text.
:::

## Advanced level {level=3}

### Editing in place

A typo should not mean "delete and retype". The row gets a second look: when `editing` is true it shows an input instead of the
text. This state belongs to the row alone, so it lives in `TaskItem`. We also keep a `draft` of the new text, so a cancelled edit
leaves the task as it was. ++Enter++ saves, ++Esc++ cancels, and leaving the field saves too. Here is the changed `TaskItem`:

```jsx file=src/components/TaskItem.jsx mark=1,3-5,7-12,14-17,21-35,38,42-46
import { useState } from 'react'

function TaskItem({ task, onToggle, onSave, onDelete }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(task.text)

  const save = () => {
    const clean = draft.trim()
    if (clean === '') setDraft(task.text)
    else onSave(clean)
    setEditing(false)
  }

  const cancel = () => {
    setDraft(task.text)
    setEditing(false)
  }

  return (
    <li className={task.done ? 'todo__item is-done' : 'todo__item'}>
      {editing ? (
        <input
          className="todo__edit"
          value={draft}
          autoFocus
          aria-label="Edit"
          onChange={(event) => setDraft(event.target.value)}
          onBlur={save}
          onKeyDown={(event) => {
            if (event.key === 'Enter') save()
            if (event.key === 'Escape') cancel()
          }}
        />
      ) : (
        <>
          <label className="todo__label">
            <input type="checkbox" checked={task.done} onChange={onToggle} />
            <span className="todo__text" onDoubleClick={() => setEditing(true)}>
              {task.text}
            </span>
          </label>
          <button type="button" className="todo__icon" aria-label={`Edit: ${task.text}`} onClick={() => setEditing(true)}>
            ✎
          </button>
        </>
      )}
      <button type="button" className="todo__icon" aria-label={`Delete: ${task.text}`} onClick={onDelete}>
        ×
      </button>
    </li>
  )
}

export default TaskItem
```

A double click on the text starts editing, and the ✎ button does the same for keyboard users. `autoFocus` puts the cursor in
the field at once. In `App`, one more function replaces the text of one task, in the same `map` shape as `toggleTask`, and
`TaskItem` gets it:

```jsx file=src/App.jsx mark=1,4
const saveTask = (id, text) => setTasks(tasks.map((task) => (task.id === id ? { ...task, text } : task)))

// …in the TaskItem props:
onSave={(text) => saveTask(task.id, text)}
```

:::check Check
Double-click a task, change the text, press ++Enter++: saved. Press ++Esc++ during an edit: the old text is back. Empty the field
and press ++Enter++: the old text stays, a task is never saved empty.
:::

### Clear completed

One button removes every finished task at once. It only shows up when there is something to clear:

```jsx file=src/App.jsx mark=1,4-8
const clearDone = () => setTasks(tasks.filter((task) => !task.done))

// …in the "todo__footer" div, after the counter:
{tasks.some((task) => task.done) && (
  <button type="button" className="todo__button todo__button--ghost" onClick={clearDone}>
    Clear completed
  </button>
)}
```

`some` asks "does at least one item satisfy this?", so the button appears only when a task is done.

:::check Check
Tick two tasks: "Clear completed" appears; click it: both disappear, and the button hides again.
:::

:::try Try it
Add a "due date" to a task: another field in the form, another property in the object, shown in the row. Or sort the visible
list with the not-done tasks first (copy first: `[...visible].sort(…)`, because `sort` changes the array it is called on).
:::

# What we build

A shopping list that you actually want to take to the shop: add items with a quantity, tick them off in the basket, delete
them, and see them grouped by aisle so you do not walk back and forth. On top of the basic moves of a list (add, tick off,
delete) you learn a number field, merging duplicates, and grouping and sorting a list.

:::levels
- Add items with a quantity, tick them off, delete them. | about 1.5 hours
- Aisles: a group per aisle, sorted, and the list saved in the browser. | about 1.5 hours
- Quantity buttons, a progress bar and "clear bought items". | about 1 hour
:::

**Before you start you need:** the basics. It helps, but is not required, to know components, props, state and forms.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 10-shopping-list/start https://github.com/mazsola739/rika-mentoring.git shopping-list
cd shopping-list
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `shopping-list` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows the title "Shopping List". The exercise brings `src/App.css` (the ready classes `shop`, `shop__form`,
`shop__item`, …), `src/aisles.js` (the list of aisles, in English: translate or change it as you like) and
`src/useLocalStorage.js` (a small ready-made [[hook]] for saving in the browser).
:::

### The form: a name and a quantity

An item is `{ id, name, quantity, done }`. The form has two fields. The quantity is an `<input type="number">`, but remember:
whatever a field gives back is **text**, so `'3'` has to be turned into the number 3 before we calculate with it. We keep
the field's content as text while the user types, and convert it when the form is sent. Create `src/components/ItemForm.jsx`:

```jsx file=src/components/ItemForm.jsx mark=1,3-5,7-14,16-38,40
import { useState } from 'react'

function ItemForm({ onAdd }) {
  const [name, setName] = useState('')
  const [quantity, setQuantity] = useState('1')

  const submit = (event) => {
    event.preventDefault()
    const clean = name.trim()
    if (clean === '') return
    onAdd({ name: clean, quantity: Math.max(1, Number(quantity) || 1) })
    setName('')
    setQuantity('1')
  }

  return (
    <form className="shop__form" onSubmit={submit}>
      <input
        className="shop__input"
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="What do you need?"
        aria-label="What do you need?"
      />
      <input
        className="shop__input shop__qty"
        type="number"
        min="1"
        value={quantity}
        onChange={(event) => setQuantity(event.target.value)}
        aria-label="Quantity"
      />
      <button type="submit" className="shop__button">
        Add
      </button>
    </form>
  )
}

export default ItemForm
```

`Number(quantity) || 1` means: if the conversion gives `0` or `NaN` (an empty field gives `0`, nonsense gives `NaN`), use 1
instead; `Math.max(1, …)` makes sure that a negative number cannot get in either, whatever the `min` attribute says (a
user can still type `-5`).

`useState` creates [[state]], a value React remembers for the component: it gives back the value and the function that
changes it, and a change makes React redraw. Both fields are [[controlled]]: they show the state, and `onChange` stores
what is typed. `onAdd` is a [[prop|props]], a function the parent writes on the tag. ++Enter++ submits the form,
`event.preventDefault()` stops the page from reloading, an empty name is ignored, and the fields are emptied after adding.

### Adding, ticking and deleting

Create `src/components/ShopItem.jsx`: a checkbox with the name, the quantity, and a delete button. It changes nothing
itself: it gets the item and two functions as props, and reports clicks through them.

```jsx file=src/components/ShopItem.jsx mark=1-14,16
function ShopItem({ item, onToggle, onDelete }) {
  return (
    <li className={item.done ? 'shop__item is-done' : 'shop__item'}>
      <label className="shop__label">
        <input type="checkbox" checked={item.done} onChange={onToggle} />
        <span className="shop__name">{item.name}</span>
      </label>
      <span className="shop__amount">× {item.quantity}</span>
      <button type="button" className="shop__icon shop__icon--delete" aria-label={`Delete: ${item.name}`} onClick={onDelete}>
        ×
      </button>
    </li>
  )
}

export default ShopItem
```

Now `App`. One update function does for ticking now, and for quantities later: `changeItem(id, change)` takes the id and an
object with the properties to change, and spreads them over a copy of the item (`{ ...item, ...change }`: the later
spread wins). Adding has one extra rule: the same item twice should not make two lines, but add up the quantity, so
we look for an existing item with the same name (ignoring capital letters, with `toLowerCase`). The list is an array in
state, and we always give React a new one: `[...items, item]` adds, `map` replaces, `filter` removes. In the list, each
item needs a `key`, a unique name (here the `id`) that lets React tell the items apart:

```jsx file=src/App.jsx mark=1,3-4,7,10-17,19-20,25-39
import { useState } from 'react'
import './App.css'
import ItemForm from './components/ItemForm.jsx'
import ShopItem from './components/ShopItem.jsx'

function App() {
  const [items, setItems] = useState([])

  // The same item again adds to its quantity instead of making a second line.
  const addItem = ({ name, quantity }) => {
    const same = items.find((item) => item.name.toLowerCase() === name.toLowerCase())
    if (same) {
      setItems(items.map((item) => (item === same ? { ...item, quantity: item.quantity + quantity, done: false } : item)))
    } else {
      setItems([...items, { id: crypto.randomUUID(), name, quantity, done: false }])
    }
  }

  const changeItem = (id, change) => setItems(items.map((item) => (item.id === id ? { ...item, ...change } : item)))
  const deleteItem = (id) => setItems(items.filter((item) => item.id !== id))

  return (
    <main className="shop">
      <h1 className="shop__title">Shopping List</h1>
      <ItemForm onAdd={addItem} />
      {items.length === 0 ? (
        <p className="shop__empty">The list is empty. Type what you need!</p>
      ) : (
        <ul className="shop__list">
          {items.map((item) => (
            <ShopItem
              key={item.id}
              item={item}
              onToggle={() => changeItem(item.id, { done: !item.done })}
              onDelete={() => deleteItem(item.id)}
            />
          ))}
        </ul>
      )}
    </main>
  )
}

export default App
```

If the item is already on the list, it gets a new `quantity`, and `done: false`: if you had ticked "milk" and now add milk again,
you obviously need it again.

:::check Check
Add "Milk" with 2, then "milk" with 1: one line, "× 3" (the names are compared without caring about capitals). Tick it: struck
through. Delete it: the empty message returns. The beginner level is done: commit it.
:::

:::mistake Common mistake
Comparing `item.name === name` without `toLowerCase()`: "Milk" and "milk" would become two lines. When you compare text typed
by a person, decide what "the same" means: here, ignoring capitals.
:::

## Intermediate level {level=2}

### Aisles: grouping and sorting

To shop without going back and forth, the list should follow the shop. `src/aisles.js` already lists the aisles. Each item now has
an `aisle`, chosen in the form with a `<select>`. In `ItemForm`:

```jsx file=src/components/ItemForm.jsx mark=1,4,7,10-16
import { AISLES } from '../aisles.js'

// …inside ItemForm, with the other state:
const [aisle, setAisle] = useState('produce')

// …in submit:
onAdd({ name: clean, quantity: Math.max(1, Number(quantity) || 1), aisle })

// …in the form, before the Add button:
<select className="shop__select" value={aisle} onChange={(event) => setAisle(event.target.value)} aria-label="Aisle">
  {AISLES.map((item) => (
    <option key={item.key} value={item.key}>
      {item.label}
    </option>
  ))}
</select>
```

In `App`, `addItem` takes the aisle and stores it, and two milks in different aisles are different items:

```jsx file=src/App.jsx mark=1,3-4,8
import { AISLES } from './aisles.js'

const addItem = ({ name, quantity, aisle }) => {
  const same = items.find((item) => item.name.toLowerCase() === name.toLowerCase() && item.aisle === aisle)
  if (same) {
    setItems(items.map((item) => (item === same ? { ...item, quantity: item.quantity + quantity, done: false } : item)))
  } else {
    setItems([...items, { id: crypto.randomUUID(), name, quantity, aisle, done: false }])
  }
}
```

Now the grouping. The data stays one flat array; for display we **derive** a list of groups: for every aisle, its items, sorted. In
a group the items not yet bought come first, then the bought ones (`Number(true)` is 1, so subtracting sorts `false` before
`true`), and each half is in alphabetical order (`localeCompare` compares texts the way people sort them, with accents too).
Aisles with no items are left out, so the page shows only what you need:

```jsx file=src/App.jsx mark=3-8,11-25
// …inside App, before the return:
// One group per aisle that has items; in a group the bought items sink to the bottom, then A to Z.
const groups = AISLES.map((aisle) => ({
  ...aisle,
  items: items
    .filter((item) => item.aisle === aisle.key)
    .sort((a, b) => Number(a.done) - Number(b.done) || a.name.localeCompare(b.name)),
})).filter((group) => group.items.length > 0)

// …and instead of the single list:
groups.map((group) => (
  <section key={group.key} className="shop__group">
    <h2 className="shop__aisle">{group.label}</h2>
    <ul className="shop__list">
      {group.items.map((item) => (
        <ShopItem
          key={item.id}
          item={item}
          onToggle={() => changeItem(item.id, { done: !item.done })}
          onDelete={() => deleteItem(item.id)}
        />
      ))}
    </ul>
  </section>
))
```

The `sort` function takes two items and returns a negative number (the first goes first), a positive one, or zero. `a || b`
means "if the first part is zero (a tie), use the second": that is how "not done first, then by name" works. `sort` changes the
array it is called on, but `filter` has just made a fresh copy for it, so the state stays untouched.

:::check Check
Add "Bread" (Bakery), "Apples" (Fruit & vegetables), "Bananas" (Fruit & vegetables): two groups, in shop order, with Apples before
Bananas. Tick Apples: it sinks below Bananas.
:::

### A list that stays

At the shop, the list is useless if the page forgot it. Use the exercise's hook: it works like `useState`, but also saves
the value in the browser's [[localStorage]] and reads it back after a refresh.

```jsx file=src/App.jsx mark=1,4
import { useLocalStorage } from './useLocalStorage.js'

// …inside App, instead of useState([]):
const [items, setItems] = useLocalStorage('shopping-items', [])
```

:::check Check
Add a few items, tick one, refresh the page: all there, in the same state. This is a real, usable list now.
:::

## Advanced level {level=3}

### Quantity buttons

Typing a new item just to add one more is tedious. Two small buttons change the quantity of an item, never below 1. `ShopItem`
gets an `onQuantity` function that takes a step (+1 or -1):

```jsx file=src/components/ShopItem.jsx mark=1
function ShopItem({ item, onToggle, onQuantity, onDelete }) {
  // …the same as before, except for the stepper below
}
```

The stepper replaces the "× quantity" text:

```jsx file=src/components/ShopItem.jsx mark=1-9
<div className="shop__stepper">
  <button type="button" className="shop__icon" aria-label={`Less: ${item.name}`} onClick={() => onQuantity(-1)}>
    −
  </button>
  <span className="shop__amount">{item.quantity}</span>
  <button type="button" className="shop__icon" aria-label={`More: ${item.name}`} onClick={() => onQuantity(1)}>
    +
  </button>
</div>
```

```jsx file=src/App.jsx mark=2
// …in the ShopItem props:
onQuantity={(step) => changeItem(item.id, { quantity: Math.max(1, item.quantity + step) })}
```

The `aria-label`s are needed because the visible text of the buttons is only a sign, and a screen reader needs to hear what it
changes and for which item.

:::check Check
Click + and −: the quantity changes, and it stops at 1.
:::

### Progress and clearing

At the bottom, a bar shows how much is in the basket, and a button throws the bought items off the list when you are home. Both
are derived from `items` (`<>…</>` is a fragment: it groups elements without adding one to the page):

```jsx file=src/App.jsx mark=1,4,7-21
const clearBought = () => setItems(items.filter((item) => !item.done))

// …inside App, before the return:
const bought = items.filter((item) => item.done).length

// …at the end of the main element:
{items.length > 0 && (
  <>
    <div className="shop__progress" role="img" aria-label={`${bought} of ${items.length} items in the basket`}>
      <i style={{ width: `${(bought / items.length) * 100}%` }} />
    </div>
    <div className="shop__footer">
      <span>{bought} of {items.length} items in the basket</span>
      {bought > 0 && (
        <button type="button" className="shop__button shop__button--ghost" onClick={clearBought}>
          Clear bought items
        </button>
      )}
    </div>
  </>
)}
```

:::check Check
With four items, tick two: the bar is half full and says "2 of 4 items in the basket". "Clear bought items" removes the two
ticked ones, and the bar starts again.
:::

:::try Try it
Add a "price" to an item and show the sum of what is still to buy at the bottom (`reduce` adds a list up:
`items.reduce((sum, item) => sum + item.price * item.quantity, 0)`). Or let the user rename an aisle: where would that state live?
:::

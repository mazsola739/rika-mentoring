# Mit építünk?

A klasszikus teendőlista: felveszel teendőket, kipipálod, törlöd őket. Azért klasszikus, mert egy React-app minden alapmozdulatát
tartalmazza egy dolgokból álló listán: **c**reate, **r**ead, **u**pdate és **d**elete, vagyis létrehozás, olvasás, módosítás és törlés, az adattal az
állapotban. Megtanulsz egy listát szűrni anélkül, hogy bármi elveszne, és a listát a böngészőben tartani.

:::levels
- Teendő felvétele, kipipálása és törlése. | kb. 2 óra
- „Mind / Folyamatban / Kész” szűrők, számláló, és a böngészőben mentett lista. | kb. 1 óra
- Teendő szerkesztése helyben, és gomb a kész teendők törlésére. | kb. 1 óra
:::

**Mielőtt nekikezdesz, kell:** az Alapok. Jól jön, de nem feltétel, ha ismered a komponenseket, a propokat és az állapotot.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 09-todo/start https://github.com/mazsola739/rika-mentoring.git todo-list
cd todo-list
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `todo-list` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldalon a „To-Do List” cím látszik. Az `src/App.css` kész, és a lent használt osztályneveket stílusozza (`todo`,
`todo__form`, `todo__item`, …). A feladat tartalmazza az `src/useLocalStorage.js` fájlt is, egy kis kész [[hook]]ot,
amelyet a középszinten használunk.
:::

### Teendő felvétele

Egy teendő egy objektum: `{ id, text, done }`. Az `id` egyedi név, hogy mindig meg tudjuk mondani, melyik teendőre gondolunk (két
teendőnek lehet ugyanaz a szövege). A `crypto.randomUUID()` készít egyet: egy hosszú véletlen szöveget, amely sosem ismétlődik. A lista egy
tömb az állapotban, az `App`-ban. Az új szöveg mezője az űrlapé, és más nem használja, ezért az űrlap tartja, és csak a kész szöveget adja
fel egy függvény-propon át. Hozd létre a `src/components/TaskForm.jsx` fájlt:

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
        placeholder="Mit kell csinálni?"
        aria-label="Új teendő"
      />
      <button type="submit" className="todo__button">
        Hozzáad
      </button>
    </form>
  )
}

export default TaskForm
```

Az `{ onAdd }` egy [[prop|props]], egy érték (itt függvény), amelyet a szülő a címkére ír. A `useState('')`
[[állapotot|state]] hoz létre, egy értéket, amelyet a React megjegyez a komponensnek: a `text` az érték, a `setText`
megváltoztatja, és a React újrarajzol. A mező [[vezérelt|controlled]]: a `text`-et mutatja, az `onChange` pedig minden
leütött betűt eltárol.

Az űrlap `onSubmit`-ját figyeljük, nem a gomb kattintását: így az ++Enter++ is hozzáad a mezőben. Az űrlap elküldése újratöltené az oldalt, ezért az
`event.preventDefault()` megakadályozza. Az üres szöveget figyelmen kívül hagyjuk, hozzáadás után pedig kiürítjük a mezőt. Most az `App`:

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

A `[...tasks, newTask]` **új** tömb: az összes régi teendő, utána az új. Soha ne `tasks.push(…)`: az a régi tömböt módosítja, a React pedig nem
venné észre a változást.

### A lista megjelenítése

A lista kirajzolásához a `map` minden teendőből egy `<li>`-t csinál. Mindegyiknek kell egy `key`, az egyedi név, amelyből a React
megkülönbözteti az elemeket, ha a lista változik: erre való az `id`. Ha a lista üres, egy barátságos sor jobb az üres helynél. Add hozzá az
`App`-hoz, az űrlap alá:

```jsx file=src/App.jsx mark=1-11
{tasks.length === 0 ? (
  <p className="todo__empty">Itt még nincs semmi. Adj hozzá egy teendőt!</p>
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

:::check Ellenőrzés
Írj be egy teendőt, és nyomj ++Enter++-t: megjelenik a listában, a mező pedig kiürül. Adj hozzá párat. Az üres mező nem ad hozzá semmit. Az elején az
„Itt még nincs semmi” sort látod.
:::

:::mistake Gyakori hiba
Az elem **sorszámát** használni `key`-nek (`tasks.map((task, index) => <li key={index}>`). Ha a közepéről törlöd az egyik teendőt, a sorszámok
eltolódnak, a React pedig a régi sorokat rossz teendőkhöz párosítja: a jelölőnégyzetek és a szerkesztőmezők rossz soron ragadnak. Az állandó azonosítónak nincs ez a baja.
:::

### Kipipálás és törlés

Minden sor külön komponens egy jelölőnégyzettel, a szöveggel és egy törlőgombbal. Maga nem módosít semmit: csak a függvény-propokon át jelzi a
kattintást, és az `App`, amely a listát birtokolja, dönt. Hozd létre a `src/components/TaskItem.jsx` fájlt:

```jsx file=src/components/TaskItem.jsx mark=1-13,15
function TaskItem({ task, onToggle, onDelete }) {
  return (
    <li className={task.done ? 'todo__item is-done' : 'todo__item'}>
      <label className="todo__label">
        <input type="checkbox" checked={task.done} onChange={onToggle} />
        <span className="todo__text">{task.text}</span>
      </label>
      <button type="button" className="todo__icon" aria-label={`Törlés: ${task.text}`} onClick={onDelete}>
        ×
      </button>
    </li>
  )
}

export default TaskItem
```

A sor `is-done` osztályt kap, ha a teendő kész: a CSS áthúzza a szöveget. Az `aria-label` nevet ad az ikongombnak, amelyet a képernyőolvasó ki tud
mondani. Az `App`-ban két függvény módosítja a listát. **Egy** teendő módosításához a `map` új tömböt készít, amelyben az a teendő egy
másolattal van lecserélve, a `done` megfordítva; egy eltávolításához a `filter` megtartja az összes többit:

```jsx file=src/App.jsx mark=1,4-5,9-16
import TaskItem from './components/TaskItem.jsx'

// …az App-ban, az addTask után:
const toggleTask = (id) => setTasks(tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task)))
const deleteTask = (id) => setTasks(tasks.filter((task) => task.id !== id))

// …és a lista a TaskItem-et használja:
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

A `{ ...task, done: !task.done }` lemásolja a teendő minden tulajdonságát, majd felülírja a `done`-t. A `task.id !== id` minden teendőre igaz, kivéve az
eltávolítandót, így a `filter` éppen azt az egyet dobja el.

:::check Ellenőrzés
Pipálj ki egy teendőt: szürke lesz és áthúzott; vedd le a pipát: újra normális. Kattints a × gombra egy középső teendőn: csak az az egy tűnik el, a többi megtartja az
állapotát. A kezdő szint kész: commitold.
:::

## Közép szint {level=2}

### Szűrők és számláló

Sok teendő mellett csak azt akarod látni, ami még hátravan. A szűrő állapot: `'all'`, `'active'` vagy `'done'`. A listát, amelyet mutatunk,
**származtatjuk**: egy szűrt másolat, minden rajzoláskor újraszámolva. Az igazi `tasks` tömb egész marad, így a szűrő váltása sosem vesz el semmit.

```jsx file=src/App.jsx mark=1,4,6-11,14-26,29-31
const FILTERS = { all: 'Mind', active: 'Folyamatban', done: 'Kész' }

// …az App-ban:
const [filter, setFilter] = useState('all')

const left = tasks.filter((task) => !task.done).length
const visible = tasks.filter((task) => {
  if (filter === 'active') return !task.done
  if (filter === 'done') return task.done
  return true
})

// …a JSX-ben, az űrlap és a lista között:
<div className="todo__filters" role="group" aria-label="Szűrő">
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

// …a lista a `tasks` helyett a `visible`-t mutatja, alatta pedig a számláló:
<div className="todo__footer">
  <span>{left} teendő van hátra</span>
</div>
```

Az üres lista sora mondjon mást, ha a lista csak a szűrő miatt üres. A feltétel legyen
`visible.length === 0` (a `tasks.length === 0` helyett), az alatta lévő `<p>` sort pedig cseréld erre:

```jsx file=src/App.jsx
<p className="todo__empty">{tasks.length === 0 ? 'Itt még nincs semmi. Adj hozzá egy teendőt!' : 'Ebben a szűrőben nincs teendő.'}</p>
```

:::check Ellenőrzés
Adj hozzá három teendőt, pipálj ki egyet. A „Folyamatban” kettőt mutat, a „Kész” egyet, a „Mind” hármat, a számláló pedig „2 teendő van hátra”. Válts a
„Kész”-re, vedd le a pipát a teendőről: eltűnik abból a nézetből (már nem kész), a „Mind”-ben pedig megvan.
:::

### Egy lista, amely megmarad

Zárd be a fület, és a teendők eltűnnek. A `src/useLocalStorage.js` `useLocalStorage`-e a `useState` közvetlen helyettesítője, amely az értéket a
böngészőben is elmenti, és az elején visszaolvassa. A [[hook]] olyan függvény, amelynek a neve `use`-zal kezdődik; ez a
`useState`-tel tartja az értéket, minden változás után `useEffect`-tel elmenti a [[localStorage]]-ba (szöveg, amelyet a
böngésző egy név alatt megőriz), és ugyanazt a párt adja vissza, mint a `useState`. Az `App`-ban cserélj ki egy sort, és adj hozzá egy importot:

```jsx file=src/App.jsx mark=1,4
import { useLocalStorage } from './useLocalStorage.js'

// …az App-ban, a useState([]) helyett:
const [tasks, setTasks] = useLocalStorage('todo-tasks', [])
```

Más nem változik. A `filter` marad egy sima `useState`: nem akarod, hogy a szűrő visszatérjen egy frissítés után, a teendőket viszont igen.

:::check Ellenőrzés
Adj hozzá teendőket, pipálj ki egyet, frissítsd az oldalt: minden megvan. A fejlesztői eszközökben (++F12++), **Application** → **Local
Storage** alatt a `todo-tasks` bejegyzés szövegként tartalmazza a listát.
:::

## Haladó szint {level=3}

### Szerkesztés helyben

Egy elírás ne jelentsen „törlés és újragépelés”-t. A sor második arcot kap: ha az `editing` igaz, a szöveg helyett egy beviteli mezőt mutat. Ez az állapot csak a
soré, ezért a `TaskItem`-ben él. Az új szövegből egy `draft` (piszkozat) is van, így egy megszakított szerkesztés érintetlenül hagyja a teendőt. Az ++Enter++ ment, az ++Esc++
elvet, és a mező elhagyása is ment. Itt a módosított `TaskItem`:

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
          aria-label="Szerkesztés"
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
          <button type="button" className="todo__icon" aria-label={`Szerkesztés: ${task.text}`} onClick={() => setEditing(true)}>
            ✎
          </button>
        </>
      )}
      <button type="button" className="todo__icon" aria-label={`Törlés: ${task.text}`} onClick={onDelete}>
        ×
      </button>
    </li>
  )
}

export default TaskItem
```

A szövegre kattintva duplán elindul a szerkesztés, a ✎ gomb pedig ugyanezt teszi a billentyűzetet használóknak. Az `autoFocus` rögtön a mezőbe teszi a kurzort. Az
`App`-ban még egy függvény cseréli egy teendő szövegét, ugyanabban a `map` alakban, mint a `toggleTask`, a `TaskItem` pedig megkapja:

```jsx file=src/App.jsx mark=1,4
const saveTask = (id, text) => setTasks(tasks.map((task) => (task.id === id ? { ...task, text } : task)))

// …a TaskItem propjai között:
onSave={(text) => saveTask(task.id, text)}
```

:::check Ellenőrzés
Kattints duplán egy teendőre, írd át a szöveget, nyomj ++Enter++-t: mentve. Nyomj ++Esc++-t szerkesztés közben: visszajön a régi szöveg. Ürítsd ki a mezőt, és nyomj ++Enter++-t: a régi szöveg
marad, egy teendő sosem mentődik üresen.
:::

### Készek törlése

Egy gomb az összes kész teendőt egyszerre eltávolítja. Csak akkor jelenik meg, ha van mit törölni:

```jsx file=src/App.jsx mark=1,4-8
const clearDone = () => setTasks(tasks.filter((task) => !task.done))

// …a „todo__footer” divben, a számláló után:
{tasks.some((task) => task.done) && (
  <button type="button" className="todo__button todo__button--ghost" onClick={clearDone}>
    Késznek jelöltek törlése
  </button>
)}
```

A `some` azt kérdezi: „legalább egy elem megfelel ennek?”, így a gomb csak akkor jelenik meg, ha van kész teendő.

:::check Ellenőrzés
Pipálj ki két teendőt: megjelenik a „Késznek jelöltek törlése”; kattints rá: mindkettő eltűnik, a gomb pedig újra elrejtőzik.
:::

:::try Próbáld ki
Adj a teendőhöz „határidőt”: még egy mező az űrlapon, még egy tulajdonság az objektumban, a sorban megjelenítve. Vagy rendezd a látható listát úgy, hogy a nem kész
teendők legyenek elöl (előbb másolj: `[...visible].sort(…)`, mert a `sort` azt a tömböt módosítja, amelyen meghívják).
:::

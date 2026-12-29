# Mit építünk?

Egy Kanban-tábla, olyan, amilyet a csapatok használnak: oszlopok (Teendő, Folyamatban, Kész) kártyákkal, amiket köztük **húzol**, és egy másik kártyára ejtve a tiéd közvetlenül elé kerül. A kártyáknak színes prioritása, késve pirosra váltó határideje és szerkeszthető címe van. Több táblát is vezethetsz (Studio, Home, …), és minden elmentődik a böngésződben. Az új nagy ötlet a **beágyazott állapot** (egy táblának oszlopai vannak, egy oszlopnak kártyái), és hogy egy reducer hogyan tartja rendben.

:::levels
- Három oszlop, kártyák hozzáadása és törlése, az első reducer. | kb. 1,5 óra
- Húzás oszlopok között és átrendezés, prioritások, szerkesztés, mentés. | kb. 2,5 óra
- Pirosra váltó határidők és több tábla. | kb. 1 óra
:::

**Jó, ha ismered (ajánlott, de nem kötelező):** állapot, `useReducer`, `useEffect`, a dnd-kit húzás alapjai. Mindegyiket röviden elmagyarázzuk, ahol előkerül.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 38-kanban/start https://github.com/mazsola739/rika-mentoring.git kanban
cd kanban
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `kanban` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldal a „Kanban Board” címet mutatja. A `src/App.css` kész (osztályok: `kb`, `kb__board`, `kb__column`, `kb__ticket`, …). A `src/seed.js` a kezdőadatokat tartalmazza, az `@dnd-kit/core` pedig már fel van telepítve.
:::

### Beágyazott állapot

Nyisd meg a `src/seed.js` fájlt. Egy **tábla** egy objektum oszlopok listájával, és minden oszlopnak kártyák listája van:

```js
{ columns: [ { id: 'todo', cards: [ { id: 'c1', title: 'Sketch the landing page', priority: 'high', due: '2026-12-06' } ] }, … ] }
```

Egy oszlop csak az `id`-ját tárolja (`todo`, `doing`, `done`); a látható nevet egy nyelvi táblából vesszük, így ugyanaz az adat mindkét nyelven működik. Egy kártya módosítása azt jelenti, hogy **három szinttel lejjebb** változtatunk valamit, az eredeti érintése nélkül: másold a táblát, az oszlopot és a kártyát. Kézzel minden kezelőben ez hosszú és könnyű elrontani, ezért az összes változtatást egy helyre gyűjtjük, egy **reducerbe**: egy sima `(board, action) => newBoard` függvénybe. Készítsd el a `src/boardReducer.js` fájlt:

```js file=src/boardReducer.js
// Egy tábla: { columns: [{ id, cards }] }. Minden eset új táblát ad vissza, és sosem módosítja a régit.
const mapCards = (board, fn) => ({ ...board, columns: board.columns.map((column) => ({ ...column, cards: fn(column.cards, column.id) })) })

export const boardReducer = (board, action) => {
  switch (action.type) {
    case 'add':
      return mapCards(board, (cards, columnId) => (columnId === action.column ? [...cards, { id: action.id, title: action.title, priority: 'medium', due: '' }] : cards))
    case 'remove':
      return mapCards(board, (cards) => cards.filter((card) => card.id !== action.id))
    default:
      return board
  }
}
```

A `mapCards` segéd egyszer elvégzi az unalmas másolást: újraépíti a táblát, és **minden oszlop kártyalistáját** átadja egy függvénynek, ami az új listát adja vissza. Így minden eset csak azt mondja meg, mi történik egy listával. Az `add` hozzáfűz egy kártyát az egyező oszlophoz, a többit békén hagyja; a `remove` minden listából kiszűri a kártyát. A reducer tiszta: nincs benne `Date.now()`, így az `id` az akcióval érkezik. A `(board, action) => { … }` egy **nyílfüggvény**, a `function (board, action) { … }` rövidebb írásmódja.

### Oszlopok és űrlap az új kártyáknak

A `src/components/AddCard.jsx`-ben egy kis űrlap. Nyílfüggvényként írt komponens, az `onAdd` [[propot|props]] a szülőtől kapja, a mező pedig vezérelt: az értéke [[állapotban|state]] van (`useState`):

```jsx file=src/components/AddCard.jsx
import { useState } from 'react'

const AddCard = ({ onAdd }) => {
  const [title, setTitle] = useState('')

  const submit = (event) => {
    event.preventDefault()
    if (!title.trim()) return
    onAdd(title.trim())
    setTitle('')
  }

  return (
    <form className="kb__form" onSubmit={submit}>
      <input className="kb__input" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Új kártya" aria-label="Új kártya" />
      <button type="submit" className="kb__button">
        Hozzáadás
      </button>
    </form>
  )
}

export default AddCard
```

Aztán a `src/components/Column.jsx`: egy cím a kártyák számával, a kártyák és az űrlap. Egyelőre egy kártya csak a címe és egy törlés gomb (a következő szinten csinálunk igazi `Card` komponenst):

```jsx file=src/components/Column.jsx
import AddCard from './AddCard.jsx'

const NAMES = { todo: 'Teendő', doing: 'Folyamatban', done: 'Kész' }

const Column = ({ column, dispatch }) => (
  <section className="kb__column" aria-label={NAMES[column.id]}>
    <h2 className="kb__column-title">
      {NAMES[column.id]} <span className="kb__count">{column.cards.length}</span>
    </h2>
    <ul className="kb__cards">
      {column.cards.map((card) => (
        <li key={card.id} className="kb__ticket">
          <div className="kb__ticket-top">
            <span className="kb__name">{card.title}</span>
            <button type="button" className="kb__icon" aria-label={`Törlés: ${card.title}`} onClick={() => dispatch({ type: 'remove', id: card.id })}>
              ×
            </button>
          </div>
        </li>
      ))}
    </ul>
    <AddCard onAdd={(title) => dispatch({ type: 'add', column: column.id, id: `c${Date.now()}`, title })} />
  </section>
)

export default Column
```

A `src/App.jsx`-ben a `useReducer` köti a reducert egy állapothoz, és visszaadja a `dispatch`-et: a `dispatch(action)` lefuttatja a reducert, a React pedig kirajzolja az új eredményt.

```jsx file=src/App.jsx
import { useReducer } from 'react'
import './App.css'
import { boardReducer } from './boardReducer.js'
import Column from './components/Column.jsx'
import { SEED_BOARD } from './seed.js'

const App = () => {
  const [board, dispatch] = useReducer(boardReducer, SEED_BOARD)

  return (
    <main className="kb">
      <h1 className="kb__title">Kanban tábla</h1>
      <div className="kb__board">
        {board.columns.map((column) => (
          <Column key={column.id} column={column} dispatch={dispatch} />
        ))}
      </div>
    </main>
  )
}

export default App
```

:::check Ellenőrzés
Három oszlop a seed kártyáival, mindegyiken egy számláló. Írj be egy címet a „Teendő” űrlapjába: a kártya csak annak az oszlopnak az aljára kerül. A kereszt töröl egy kártyát, és a számláló csökken. A kezdő szint kész: commitold.
:::

:::mistake Gyakori hiba
A kártya helyben módosítása a reducerben (`card.priority = 'high'; return board`). A reducer ekkor pontosan ugyanazt az objektumot adja vissza, így a React nem rajzol újra. Az útvonal minden szintjén másolat kell: tábla, oszlop, kártya.
:::

## Közép szint {level=2}

### Több akció: szerkesztés és prioritás

Még két eset a reducerbe. Az `edit` egy `changes` halmazt olvaszt egy kártyába, bármelyik mezőről legyen szó (cím, prioritás, később a határidő), így egy eset mindet lefedi:

```js file=src/boardReducer.js
// …a switch-ben, az 'add' és a 'remove' mellett:
case 'edit':
  return mapCards(board, (cards) => cards.map((card) => (card.id === action.id ? { ...card, ...action.changes } : card)))
```

Most az igazi `src/components/Card.jsx`, egy prioritás-választóval és egy ceruzával, ami a címet egy kis szerkesztő űrlappá változtatja. A prioritás a seed fájl `PRIORITIES` értékeinek egyike, a CSS pedig mindegyiknek színes szélt ad:

```jsx file=src/components/Card.jsx
import { useState } from 'react'
import { PRIORITIES } from '../seed.js'

const Card = ({ card, dispatch }) => {
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(card.title)

  const save = (event) => {
    event.preventDefault()
    if (title.trim()) dispatch({ type: 'edit', id: card.id, changes: { title: title.trim() } })
    setEditing(false)
  }

  return (
    <li className="kb__ticket">
      <div className="kb__ticket-top">
        {editing ? (
          <form className="kb__edit" onSubmit={save}>
            <input className="kb__input" value={title} onChange={(event) => setTitle(event.target.value)} aria-label="Szerkesztés" autoFocus />
            <button type="submit" className="kb__button">
              Mentés
            </button>
            <button type="button" className="kb__button kb__button--ghost" onClick={() => setEditing(false)}>
              Mégse
            </button>
          </form>
        ) : (
          <span className="kb__name">{card.title}</span>
        )}
      </div>
      <div className="kb__ticket-bottom">
        <select className={`kb__priority kb__priority--${card.priority}`} value={card.priority} aria-label="Prioritás" onChange={(event) => dispatch({ type: 'edit', id: card.id, changes: { priority: event.target.value } })}>
          {PRIORITIES.map((priority) => (
            <option key={priority} value={priority}>
              {priority}
            </option>
          ))}
        </select>
        <button type="button" className="kb__icon" aria-label="Szerkesztés" onClick={() => setEditing(true)}>
          ✎
        </button>
        <button type="button" className="kb__icon" aria-label={`Törlés: ${card.title}`} onClick={() => dispatch({ type: 'remove', id: card.id })}>
          ×
        </button>
      </div>
    </li>
  )
}

export default Card
```

A `Column`-ban az inline `<li>`-t cseréld `<Card key={card.id} card={card} dispatch={dispatch} />`-ra, és a fájl tetejére írd be: `import Card from './Card.jsx'`. Az `editing` és a `title` állapot **egy kártyára helyi**: senki másnak nem kell tudnia, hogy egy kártyát éppen szerkesztenek, ezért nem kerül a reducerbe.

### Kártyák mozgatása

Egy mozgatás **egyszerre két listát** változtat: a kártya kilép az egyikből, belép a másikba, egy bizonyos helyre. Az akció megmondja, mit: `{ type: 'move', id, column, before }`, ahol a `before` annak a kártyának az id-ja, ami elé kell érkezni, vagy `null` a végére. Add hozzá az esetet:

```js file=src/boardReducer.js
case 'move': {
  // A kártyát kivesszük az oszlopából, majd a célba tesszük az `action.before` elé (vagy a végére).
  const card = board.columns.flatMap((column) => column.cards).find((item) => item.id === action.id)
  if (!card || action.before === action.id) return board
  return mapCards(board, (cards, columnId) => {
    const rest = cards.filter((item) => item.id !== action.id)
    if (columnId !== action.column) return rest
    const at = rest.findIndex((item) => item.id === action.before)
    return at === -1 ? [...rest, card] : [...rest.slice(0, at), card, ...rest.slice(at)]
  })
}
```

Lépésről lépésre: megkeressük a kártyát (a `flatMap` az összes oszlop összes kártyáját egy listába teszi). Aztán minden oszlopból kivesszük a kártyát (`rest`). Csak a cél-oszlopba tesszük vissza: a végére (az `at === -1` azt jelenti, hogy a `before` `null` volt vagy nem található), vagy a `before` kártya elé, a listát az adott indexnél kettévágva. Egy oszlopon belüli mozgatás tehát ugyanaz, mint az átrendezés. Egy kártya önmagára ejtése nem változtat semmit (`return board`).

Most a húzás oldala, a **dnd-kit** könyvtárral. A `DndContext` körbeveszi mindazt, ami részt vesz, és jelzi, ha a húzás véget ért, a `useDraggable` húzhatóvá tesz egy elemet, a `useDroppable` pedig célterületté; mindegyik kap egy `id`-t, a `listeners` a fogantyúra kerül, a `setNodeRef` pedig megmondja a könyvtárnak, melyik elemről van szó. Egy csavarral: egy **kártya egyszerre** húzható és célterület is. A `Card`-ban:

```jsx file=src/components/Card.jsx
import { useDraggable, useDroppable } from '@dnd-kit/core'

// …a Card most a `columnId`-t is propként kapja, ezért az első sora ez lesz:
const Card = ({ card, columnId, dispatch }) => {

// …és benne, a többi állapot mellett:
const drag = useDraggable({ id: card.id })
// Ugyanez az elem célterület is: egy kártyára ejtve a húzott kártya elé kerül.
const drop = useDroppable({ id: card.id, data: { column: columnId, card: true } })
const setRef = (node) => {
  drag.setNodeRef(node)
  drop.setNodeRef(node)
}
const classes = ['kb__ticket', drag.isDragging && 'is-dragging', drop.isOver && 'is-over'].filter(Boolean).join(' ')

// …és a JSX-ben: <li ref={setRef} className={classes}>, a felső sor elején egy fogantyúval:
<button type="button" className="kb__handle" aria-label="Kártya húzása" {...drag.listeners} {...drag.attributes}>
  ⠿
</button>
```

Egy csomópontnak csak egy `ref`-je lehet, ezért a `setRef` ugyanazt az elemet adja át mindkét hooknak. A `data` egy kis jegyzet a célterületen: melyik oszlopban van, és hogy kártya. Az oszlop is célterület, ugyanilyen jegyzettel. A hook miatt a `Column`-nak `return`-ös törzs kell, ezért itt a teljes fájl:

```jsx file=src/components/Column.jsx
import { useDroppable } from '@dnd-kit/core'
import AddCard from './AddCard.jsx'
import Card from './Card.jsx'

const NAMES = { todo: 'Teendő', doing: 'Folyamatban', done: 'Kész' }

const Column = ({ column, dispatch }) => {
  const { setNodeRef, isOver } = useDroppable({ id: column.id, data: { column: column.id } })

  return (
    <section ref={setNodeRef} className={isOver ? 'kb__column is-over' : 'kb__column'} aria-label={NAMES[column.id]}>
      <h2 className="kb__column-title">
        {NAMES[column.id]} <span className="kb__count">{column.cards.length}</span>
      </h2>
      <ul className="kb__cards">
        {column.cards.map((card) => (
          <Card key={card.id} card={card} columnId={column.id} dispatch={dispatch} />
        ))}
      </ul>
      <AddCard onAdd={(title) => dispatch({ type: 'add', column: column.id, id: `c${Date.now()}`, title })} />
    </section>
  )
}

export default Column
```

Végül a `src/components/Board.jsx` tartja a `DndContext`-et, és az elengedést `move` akcióvá alakítja. Mutat egy **húzási fedőréteget** is: a kártya egy másolatát, ami követi a mutatót, míg az eredeti a helyén marad, halványan. Egy oszlop sosem vágja le, ami egy `transform`-mal mozgatott kártyával előfordulhat:

```jsx file=src/components/Board.jsx
import { DndContext, DragOverlay, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { useState } from 'react'
import Column from './Column.jsx'

const Board = ({ board, dispatch }) => {
  const [activeId, setActiveId] = useState(null)
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }))
  const active = board.columns.flatMap((column) => column.cards).find((card) => card.id === activeId)

  const onDragEnd = ({ active, over }) => {
    setActiveId(null)
    if (!over) return
    // Kártyára ejtve: elé kerül. Oszlopra ejtve: a végére.
    dispatch({ type: 'move', id: active.id, column: over.data.current.column, before: over.data.current.card ? over.id : null })
  }

  return (
    <DndContext sensors={sensors} onDragStart={({ active }) => setActiveId(active.id)} onDragEnd={onDragEnd} onDragCancel={() => setActiveId(null)}>
      <div className="kb__board">
        {board.columns.map((column) => (
          <Column key={column.id} column={column} dispatch={dispatch} />
        ))}
      </div>
      <DragOverlay>{active ? <div className={`kb__ticket kb__ghost kb__priority--${active.priority}`}>{active.title}</div> : null}</DragOverlay>
    </DndContext>
  )
}

export default Board
```

A `src/App.jsx`-ben a `Column` importja helyére a `Board` importja kerül, a teljes `<div className="kb__board">…</div>` helyére pedig
a `Board` (ezt a `div`-et ő maga rajzolja ki):

```jsx file=src/App.jsx
import Board from './components/Board.jsx'

// …a JSX-ben, a cím alatt:
<Board board={board} dispatch={dispatch} />
```

:::check Ellenőrzés
Húzz meg egy kártyát a fogantyújánál: egy másolat követi a mutatót, az eredeti elhalványul. Egy másik oszlop fölött az kivilágosodik, egy kártya fölött egy zöld vonal mutatja, hova érkezik. Engedd el: ott van, a számlálók változtak. Húzz egy kártyát följebb ugyanabban az oszlopban: a sorrend változik. Oszlopon kívüli elengedés nem csinál semmit. Szerkessz egy címet a ceruzával, válts prioritást, és nézd, ahogy a színes szél változik.
:::

:::mistake Gyakori hiba
Elfelejteni, hogy az `over.data.current` a **te** általad a `data:`-val csatolt jegyzet, nem valami, amit a könyvtár tölt ki. Ha egy elengedés nem csinál semmit, logold az `over`-t, és nézd meg, hogy az oszlopnak és a kártyának is van-e `data`-ja benne a `column`-nal.
:::

### Mentés

Minden egyetlen állapotobjektum, így a mentés egyetlen `JSON.stringify`. Két kis kiegészítés az `App`-ban: a reducer első állapota **betöltődik** (egy függvény, így csak egyszer fut, az elején: a lusta forma, `useReducer(reducer, null, load)`), és egy effekt (`useEffect`, a rajzolás után futó kód, itt minden `board`-változáskor) visszaírja a `localStorage`-ba, a böngésző kis szövegtárába:

```jsx file=src/App.jsx
import { useEffect, useReducer } from 'react'

const KEY = 'kanban-board'

// Az első állapot: amit legutóbb elmentettünk, vagy a kezdőadat.
const load = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? SEED_BOARD
  } catch {
    return SEED_BOARD
  }
}

// …az App-ban:
const [board, dispatch] = useReducer(boardReducer, null, load)

useEffect(() => {
  localStorage.setItem(KEY, JSON.stringify(board))
}, [board])
```

:::check Ellenőrzés
Mozgass pár kártyát, szerkessz egyet, töltsd újra: a tábla ugyanaz. A közép szint kész: commitold.
:::

## Haladó szint {level=3}

### Határidők

Minden kártyának már van `due` mezője. Egy dátummező ugyanazzal az `edit` akcióval írja, egy kis segéd pedig eldönti, késik-e. Tedd a `src/dates.js`-be:

```js file=src/dates.js
// A mai nap ÉÉÉÉ-HH-NN alakban, helyi időben, és hogy egy határidő elmúlt-e.
export const today = () => new Date().toLocaleDateString('en-CA')

export const isOverdue = (due) => Boolean(due) && due < today()
```

Az `ÉÉÉÉ-HH-NN` szövegek dátumsorrendben hasonlíthatók össze egy sima `<`-rel. Az üres `due` hamis, így sosem késik. A `Card` alsó sorában, a prioritás mellett:

```jsx file=src/components/Card.jsx
import { isOverdue } from '../dates.js'

// …a Card-ban, a „done” oszlop kártyája sosem késik:
const late = isOverdue(card.due) && columnId !== 'done'

// …az alsó sorban:
<input className={late ? 'kb__due is-overdue' : 'kb__due'} type="date" value={card.due} aria-label="Határidő" onChange={(event) => dispatch({ type: 'edit', id: card.id, changes: { due: event.target.value } })} />

// …és az <li> végén:
{late && <div className="kb__late">Lejárt</div>}
```

A késést minden rajzoláskor a dátumból és az oszlopból **számoljuk**, sosem tároljuk, így a kártya „Kész”-be mozgatása külön kód nélkül megnyugtatja.

### Több tábla

Most egy állapotobjektum tart sok táblát. A tábla-reducer módosítása helyett **becsomagoljuk**: egy külső reducer maga kezeli a táblákról szóló akciókat (`switch`, `addBoard`), minden mást pedig a belsőnek ad át, csak az aktuális táblára. Add a `src/boardReducer.js`-hez:

```js file=src/boardReducer.js
import { emptyBoard } from './seed.js'

// Sok tábla: { current, boards: { [id]: { name, columns } } }. A tábla-akciókat a belső reducer kapja az aktuális táblára.
export const boardsReducer = (state, action) => {
  switch (action.type) {
    case 'switch':
      return { ...state, current: action.id }
    case 'addBoard':
      return { current: action.id, boards: { ...state.boards, [action.id]: { name: action.name, ...emptyBoard() } } }
    default: {
      const board = state.boards[state.current]
      return { ...state, boards: { ...state.boards, [state.current]: boardReducer(board, action) } }
    }
  }
}
```

Minden eddig megírt kártya, oszlop és mozgatás változatlanul működik, mert a belső reducer mindig csak egy táblát lát. Állítsd át az `App`-ot a nagyobb állapotra: a reducer a `boardsReducer`, az első érték a `SEED` (`{ current: 'studio', boards: { studio: …, home: … } }`), a lefelé átadott tábla pedig a `state.boards[state.current]`. A mentési kulcsnak adj új nevet, például `'kanban-state'`, hogy a régi egytáblás adat ne keveredjen az új alakkal. Aztán egy fülsor, a `src/components/Boards.jsx`:

```jsx file=src/components/Boards.jsx
import { useState } from 'react'

const Boards = ({ state, dispatch }) => {
  const [name, setName] = useState('')

  const submit = (event) => {
    event.preventDefault()
    if (!name.trim()) return
    dispatch({ type: 'addBoard', id: `b${Date.now()}`, name: name.trim() })
    setName('')
  }

  return (
    <nav className="kb__tabs" aria-label="Táblák">
      {Object.entries(state.boards).map(([id, board]) => (
        <button key={id} type="button" className={id === state.current ? 'kb__tab is-current' : 'kb__tab'} aria-pressed={id === state.current} onClick={() => dispatch({ type: 'switch', id })}>
          {board.name}
        </button>
      ))}
      <form className="kb__form" onSubmit={submit}>
        <input className="kb__input" value={name} onChange={(event) => setName(event.target.value)} placeholder="Új tábla neve" aria-label="Új tábla neve" />
        <button type="submit" className="kb__button">
          +
        </button>
      </form>
    </nav>
  )
}

export default Boards
```

Végül az `App` a tábla fölött mutatja a `Boards`-ot. Itt a teljes `src/App.jsx`:

```jsx file=src/App.jsx
import { useEffect, useReducer } from 'react'
import './App.css'
import { boardsReducer } from './boardReducer.js'
import Board from './components/Board.jsx'
import Boards from './components/Boards.jsx'
import { SEED } from './seed.js'

const KEY = 'kanban-state'

// Az első állapot: amit legutóbb elmentettünk, vagy a kezdőadat.
const load = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? SEED
  } catch {
    return SEED
  }
}

const App = () => {
  const [state, dispatch] = useReducer(boardsReducer, null, load)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state))
  }, [state])

  return (
    <main className="kb">
      <h1 className="kb__title">Kanban tábla</h1>
      <Boards state={state} dispatch={dispatch} />
      <Board board={state.boards[state.current]} dispatch={dispatch} />
    </main>
  )
}

export default App
```

A `Boards`-ban az `Object.entries` a táblák objektumát `[id, board]` párok listájává alakítja, amin végig lehet menni.

:::check Ellenőrzés
Két fül, „Studio” és „Home”, mindegyiknek saját kártyái; a váltás nem keveri őket. Adj hozzá egy „Trip” nevű táblát: üresen nyílik, három oszloppal. Adj egy kártyának tegnapi dátumot: a dátum pirosra vált, és megjelenik a „Lejárt”; húzd a kártyát a „Kész”-be, és megnyugszik. Töltsd újra: a táblák, a kártyák és az aktuális fül mind megvannak. A lecke kész: commitold.
:::

:::try Próbáld ki
Adj hozzá egy gombot, ami kiüríti a „Kész” oszlop összes kártyáját (egy új reducer-eset, `clearDone`), vagy egy számlálót arról, hány lejárt kártya van az egyes táblákon. Egy igazi csapattábla emberekkel és mindenkinek élő frissítéssel is bírna, aki éppen nézi: ahhoz szerver kell, ezért itt kihagyjuk.
:::

# Mit építünk?

Egy bevásárlólista, amelyet tényleg magaddal viszel a boltba: tételeket veszel fel mennyiséggel, a kosárban kipipálod, törlöd őket,
és részlegek szerint csoportosítva látod, hogy ne kelljen oda-vissza járkálni. A listák alapmozdulatai (felvétel, pipálás,
törlés) mellett megtanulod a számmezőt, az ismétlődések összevonását, valamint egy lista csoportosítását és rendezését.

:::levels
- Tételek felvétele mennyiséggel, kipipálás, törlés. | kb. 1,5 óra
- Részlegek: csoport részlegenként, rendezve, a lista pedig a böngészőben mentve. | kb. 1,5 óra
- Mennyiséggombok, haladássáv és a „bevásárolt tételek törlése”. | kb. 1 óra
:::

**Mielőtt nekikezdesz, kell:** az Alapok. Jól jön, de nem feltétel, ha ismered a komponenseket, a propokat, az állapotot
és az űrlapokat.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 10-shopping-list/start https://github.com/mazsola739/rika-mentoring.git shopping-list
cd shopping-list
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `shopping-list` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldalon a „Shopping List” cím látszik. A feladat hozza az `src/App.css` fájlt (a kész `shop`, `shop__form`, `shop__item`, … osztályokkal), az
`src/aisles.js` fájlt (a részlegek listája, angolul: fordítsd le vagy változtasd, ahogy jólesik) és az `src/useLocalStorage.js` fájlt (egy
kis kész [[hook]] a böngészőben mentéshez).
:::

### Az űrlap: név és mennyiség

Egy tétel: `{ id, name, quantity, done }`. Az űrlapnak két mezője van. A mennyiség egy `<input type="number">`, de ne feledd: amit egy mező
visszaad, az **szöveg**, ezért a `'3'`-at számmá, 3-má kell alakítani, mielőtt számolunk vele. A mező tartalmát szövegként tartjuk, amíg a felhasználó
gépel, és az űrlap elküldésekor alakítjuk át. Hozd létre a `src/components/ItemForm.jsx` fájlt:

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
        placeholder="Mit kell venni?"
        aria-label="Mit kell venni?"
      />
      <input
        className="shop__input shop__qty"
        type="number"
        min="1"
        value={quantity}
        onChange={(event) => setQuantity(event.target.value)}
        aria-label="Mennyiség"
      />
      <button type="submit" className="shop__button">
        Hozzáad
      </button>
    </form>
  )
}

export default ItemForm
```

A `Number(quantity) || 1` azt jelenti: ha az átalakítás `0`-t vagy `NaN`-t ad (az üres mező `0`-t ad, az értelmetlen `NaN`-t), legyen helyette 1; a
`Math.max(1, …)` pedig gondoskodik róla, hogy negatív szám se kerüljön be, bármit mond is a `min` attribútum (a felhasználó így is beírhat `-5`-öt).

A `useState` [[állapotot|state]] hoz létre, egy értéket, amelyet a React megjegyez a komponensnek: visszaadja az értéket
és a függvényt, amely megváltoztatja, a változásra pedig a React újrarajzol. Mindkét mező [[vezérelt|controlled]]: az
állapotot mutatják, az `onChange` pedig eltárolja, amit beírsz. Az `onAdd` egy [[prop|props]], egy függvény, amelyet a
szülő a címkére ír. Az ++Enter++ elküldi az űrlapot, az `event.preventDefault()` megakadályozza az oldal újratöltését,
az üres nevet figyelmen kívül hagyjuk, a mezők hozzáadás után kiürülnek.

### Felvétel, pipálás és törlés

Hozd létre a `src/components/ShopItem.jsx` fájlt: egy jelölőnégyzet a névvel, a mennyiség és egy törlőgomb. Maga nem módosít semmit: a tételt és két függvényt kap propként,
és ezeken át jelzi a kattintást.

```jsx file=src/components/ShopItem.jsx mark=1-14,16
function ShopItem({ item, onToggle, onDelete }) {
  return (
    <li className={item.done ? 'shop__item is-done' : 'shop__item'}>
      <label className="shop__label">
        <input type="checkbox" checked={item.done} onChange={onToggle} />
        <span className="shop__name">{item.name}</span>
      </label>
      <span className="shop__amount">× {item.quantity}</span>
      <button type="button" className="shop__icon shop__icon--delete" aria-label={`Törlés: ${item.name}`} onClick={onDelete}>
        ×
      </button>
    </li>
  )
}

export default ShopItem
```

Most az `App`. Egy módosító függvény mostantól a pipálásra, később a mennyiségekre is jó: a `changeItem(id, change)` megkapja az azonosítót és egy objektumot a módosítandó
tulajdonságokkal, és ezeket egy másolatra szórja (`{ ...item, ...change }`: a későbbi szórás nyer). A felvételnek van egy plusz szabálya: ugyanaz a tétel kétszer ne
legyen két sor, hanem a mennyiség adódjon össze, ezért egy azonos nevű meglévő tételt keresünk (a nagybetűket figyelmen kívül hagyva, a `toLowerCase`-zel).
A lista egy tömb az állapotban, és a Reactnak mindig újat adunk: a `[...items, item]` hozzáad, a `map` lecserél, a `filter`
eltávolít. A listában minden elemnek kell egy `key`, egyedi név (itt az `id`), amelyből a React megkülönbözteti őket:

```jsx file=src/App.jsx mark=1,3-4,7,10-17,19-20,25-39
import { useState } from 'react'
import './App.css'
import ItemForm from './components/ItemForm.jsx'
import ShopItem from './components/ShopItem.jsx'

function App() {
  const [items, setItems] = useState([])

  // Ugyanaz a tétel újra a mennyiségéhez ad, ahelyett hogy új sort csinálna.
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
        <p className="shop__empty">A lista üres. Írd be, mit kell venni!</p>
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

Ha a tétel már rajta van a listán, új `quantity`-t kap és `done: false`-t: ha kipipáltad a „tej”-et, és most újra felveszed, nyilván megint kell.

:::check Ellenőrzés
Vedd fel a „Tej”-et 2-vel, majd a „tej”-et 1-gyel: egyetlen sor lesz „× 3”-mal (a neveket a nagybetűk figyelmen kívül hagyásával hasonlítjuk össze). Pipáld ki: áthúzott.
Töröld: visszatér az üres üzenet. A kezdő szint kész: commitold.
:::

:::mistake Gyakori hiba
Az `item.name === name` összehasonlítás `toLowerCase()` nélkül: a „Tej” és a „tej” két sor lenne. Amikor egy ember által beírt szöveget hasonlítasz össze, döntsd el, mit
jelent az „ugyanaz”: itt azt, hogy a nagybetűk nem számítanak.
:::

## Közép szint {level=2}

### Részlegek: csoportosítás és rendezés

Hogy oda-vissza járkálás nélkül vásárolhass, a listának a boltot kell követnie. Az `src/aisles.js` már felsorolja a részlegeket. Minden tételnek most van egy `aisle`-ja, amelyet az
űrlapon egy `<select>`-tel választunk. Az `ItemForm`-ban:

```jsx file=src/components/ItemForm.jsx mark=1,4,7,10-16
import { AISLES } from '../aisles.js'

// …az ItemForm-ban, a többi állapot mellett:
const [aisle, setAisle] = useState('produce')

// …a submit-ban:
onAdd({ name: clean, quantity: Math.max(1, Number(quantity) || 1), aisle })

// …az űrlapban, a Hozzáad gomb előtt:
<select className="shop__select" value={aisle} onChange={(event) => setAisle(event.target.value)} aria-label="Részleg">
  {AISLES.map((item) => (
    <option key={item.key} value={item.key}>
      {item.label}
    </option>
  ))}
</select>
```

Az `App`-ban az `addItem` megkapja a részleget és eltárolja, és két, különböző részlegbeli tej két külön tétel:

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

Most a csoportosítás. Az adat marad egyetlen lapos tömb; a megjelenítéshez csoportok listáját **származtatjuk**: minden részleghez a tételeit, rendezve. Egy
csoportban a még meg nem vett tételek jönnek előbb, utána a megvettek (a `Number(true)` 1, így a kivonás a `false`-t a `true` elé rendezi), és mindkét fél
ábécérendben van (a `localeCompare` úgy hasonlít össze szövegeket, ahogy az emberek rendeznek, az ékezetekkel együtt). A tétel nélküli részlegeket kihagyjuk, így az oldal csak azt
mutatja, ami kell:

```jsx file=src/App.jsx mark=3-8,11-25
// …az App-ban, a return előtt:
// Egy csoport minden részlegre, amelyben van tétel; a csoportban a megvett tételek lesüllyednek, aztán A-tól Z-ig.
const groups = AISLES.map((aisle) => ({
  ...aisle,
  items: items
    .filter((item) => item.aisle === aisle.key)
    .sort((a, b) => Number(a.done) - Number(b.done) || a.name.localeCompare(b.name)),
})).filter((group) => group.items.length > 0)

// …és az egyetlen lista helyett:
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

A `sort` függvénye két tételt kap, és negatív számot ad (az első megy előre), pozitívat, vagy nullát. Az `a || b` azt jelenti: „ha az első rész nulla (döntetlen), használd a másodikat”: így
működik a „nem kész elöl, aztán név szerint”. A `sort` azt a tömböt módosítja, amelyen meghívják, de a `filter` éppen friss másolatot készített neki, így az állapot érintetlen marad.

:::check Ellenőrzés
Vedd fel: „Kenyér” (Bakery), „Alma” (Fruit & vegetables), „Banán” (Fruit & vegetables): két csoport, bolti sorrendben, az Alma a Banán előtt. Pipáld ki az Almát: a Banán alá süllyed.
:::

### Egy lista, amely megmarad

A boltban a lista haszontalan, ha az oldal elfelejtette. Használd a feladat hookját: úgy működik, mint a `useState`, de az
értéket a böngésző [[localStorage]]-ába is elmenti, és frissítés után visszaolvassa.

```jsx file=src/App.jsx mark=1,4
import { useLocalStorage } from './useLocalStorage.js'

// …az App-ban, a useState([]) helyett:
const [items, setItems] = useLocalStorage('shopping-items', [])
```

:::check Ellenőrzés
Adj hozzá néhány tételt, pipálj ki egyet, frissítsd az oldalt: minden megvan, ugyanabban az állapotban. Ez már igazi, használható lista.
:::

## Haladó szint {level=3}

### Mennyiséggombok

Új tételt gépelni csak azért, hogy eggyel többet vegyél, fárasztó. Két kis gomb módosítja egy tétel mennyiségét, 1 alá sosem. A `ShopItem` kap egy `onQuantity` függvényt,
amely egy lépést vesz át (+1 vagy -1):

```jsx file=src/components/ShopItem.jsx mark=1
function ShopItem({ item, onToggle, onQuantity, onDelete }) {
  // …ugyanaz, mint eddig, a lenti léptető kivételével
}
```

A léptető a „× mennyiség” szöveget váltja le:

```jsx file=src/components/ShopItem.jsx mark=1-9
<div className="shop__stepper">
  <button type="button" className="shop__icon" aria-label={`Kevesebb: ${item.name}`} onClick={() => onQuantity(-1)}>
    −
  </button>
  <span className="shop__amount">{item.quantity}</span>
  <button type="button" className="shop__icon" aria-label={`Több: ${item.name}`} onClick={() => onQuantity(1)}>
    +
  </button>
</div>
```

```jsx file=src/App.jsx mark=2
// …a ShopItem propjai között:
onQuantity={(step) => changeItem(item.id, { quantity: Math.max(1, item.quantity + step) })}
```

Az `aria-label`ek azért kellenek, mert a gombok látható szövege csak egy jel, a képernyőolvasónak pedig hallania kell, mit módosít és melyik tételen.

:::check Ellenőrzés
Kattints a + és − gombra: a mennyiség változik, és 1-nél megáll.
:::

### Haladás és takarítás

Alul egy sáv mutatja, mennyi van már a kosárban, egy gomb pedig leveszi a listáról a megvett tételeket, amikor hazaértél. Mindkettő az `items`-ből származtatott
(a `<>…</>` fragment: úgy fog össze elemeket, hogy nem tesz újat az oldalra):

```jsx file=src/App.jsx mark=1,4,7-21
const clearBought = () => setItems(items.filter((item) => !item.done))

// …az App-ban, a return előtt:
const bought = items.filter((item) => item.done).length

// …a main elem végén:
{items.length > 0 && (
  <>
    <div className="shop__progress" role="img" aria-label={`${bought} / ${items.length} tétel a kosárban`}>
      <i style={{ width: `${(bought / items.length) * 100}%` }} />
    </div>
    <div className="shop__footer">
      <span>{bought} / {items.length} tétel a kosárban</span>
      {bought > 0 && (
        <button type="button" className="shop__button shop__button--ghost" onClick={clearBought}>
          Bevásárolt tételek törlése
        </button>
      )}
    </div>
  </>
)}
```

:::check Ellenőrzés
Négy tétel közül pipálj ki kettőt: a sáv félig tele van, és azt írja: „2 / 4 tétel a kosárban”. A „Bevásárolt tételek törlése” a két kipipáltat eltávolítja, a sáv pedig újrakezdődik.
:::

:::try Próbáld ki
Adj egy tételhez „árat”, és alul mutasd a még megveendők összegét (a `reduce` összead egy listát: `items.reduce((sum, item) => sum + item.price * item.quantity, 0)`). Vagy hadd nevezhesse át a
felhasználó a részleget: hol élne ez az állapot?
:::

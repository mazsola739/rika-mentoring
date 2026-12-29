# Mit építünk?

Egy kis webshop: termékek listája, amiben keresel, szűrsz és rendezel, minden termékhez külön oldal, és egy **kosár**, ami mindenhol ugyanaz (a fejléc mutatja, mennyi minden van benne). A végén egy pénztár következik űrlappal és **színjáték fizetéssel**, meg a rendeléseid listája. Az új nagy ötlet a **globális állapot**: a kosarat a fejléc, a termékoldalak és a kosároldal is használja, ezért mindegyik fölött él, egy [[Context]]-ben és egy reducerben, és bármelyik komponens eléri.

**A fizetésről.** Egy valódi bolt a fizetést egy szolgáltatóra bízza (egy cégre, ami helyette kezeli a kártyákat), és maga sosem lát kártyaszámot. Itt nincs szolgáltató, ezért a fizetési lépés egy jól láthatóan megjelölt **színjáték**: te mondod meg egy kitalált banknak, hogy fogadja el vagy utasítsa el, az vár egy kicsit, a bolt pedig reagál. Semmit nem terhelünk meg, és kártyaadatot sem kérünk. Amit megtanulsz, az a bolt oldala: a várakozás állapota, a hiba, és hogy mi történik a kosárral és a rendeléssel.

:::levels
- Termékek listája és külön oldal minden termékhez, útválasztással. | kb. 1,5 óra
- Kosár globális állapottal, végösszeg, keresés, szűrők és rendezés, mentés a böngészőben. | kb. 2,5 óra
- Pénztár ellenőrzéssel, a színjáték fizetés és a rendelések oldala. | kb. 2 óra
:::

**Jó, ha ismered** (ajánlott, de nem feltétel): útválasztás, `useReducer`, `useEffect` és vezérelt űrlapok.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 44-webshop/start https://github.com/mazsola739/rika-mentoring.git webshop
cd webshop
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `webshop` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldalon a „Corner Shop” felirat látszik. A `src/App.css` kész (osztálynevek: `ws`, `ws__card`, `ws__line`, …). Három kis fájl érkezik a projekttel: a `src/products.js` (16 termék és a kategóriák; az ár **centben** van, az `1400` 14,00-t jelent, így sosem adunk össze tizedeseket, mint `0.1 + 0.2`), a `src/money.js` (a centből „€14.00”-t csinál) és a `src/ProductArt.jsx` (a termék képét [[SVG]]-ként rajzolja, így a boltnak nincs szüksége képfájlokra). A `react-router-dom` telepítve van. A minták angolul vannak, nyugodtan lefordíthatod.
:::

### Oldalak útválasztóval

A kódban a függvényeket [[arrow function|nyílfüggvényként]] írjuk: a `const Name = () => { … }` ugyanazt csinálja, mint a `function Name() { … }`, és ha a törzs egyetlen kifejezés, azt `return` nélkül adja vissza.

Egy boltnak több oldala van: a lista, egy termék, a kosár. Az **útválasztó** (router) minden címhez egy komponenst mutat. Mi a `HashRouter`-t használjuk (a címek így néznek ki: `#/cart`), ami bármilyen statikus tárhelyen működik. A `Routes` és a `Route` mondja meg, melyik komponens melyik útvonalhoz tartozik, a `Link` pedig az oldal újratöltése nélkül vált címet. A `src/App.jsx`-ben:

```jsx file=src/App.jsx
import { HashRouter, Link, NavLink, Route, Routes } from 'react-router-dom'
import './App.css'
import Product from './pages/Product.jsx'
import Shop from './pages/Shop.jsx'

const App = () => {
  return (
    <HashRouter>
      <main className="ws">
        <header className="ws__head">
          <h1 className="ws__logo">
            <Link to="/">Sarokbolt</Link>
          </h1>
          <nav className="ws__nav">
            <NavLink to="/" end>
              Termékek
            </NavLink>
          </nav>
        </header>
        <Routes>
          <Route path="/" element={<Shop />} />
          <Route path="/product/:id" element={<Product />} />
        </Routes>
      </main>
    </HashRouter>
  )
}

export default App
```

Az `:id` az útvonalban egy **paraméter**: a `/product/p3` és a `/product/p7` ugyanazt a komponenst használja, más azonosítóval. A `NavLink` olyan hivatkozás, ami az aktuális oldalon megkapja az `active` osztályt (a CSS használja), az `end` pedig azt éri el, hogy a „Termékek” csak a `/` címen aktív, nem minden címen, ami `/`-rel kezdődik.

### A termékek listája

A komponensnek szükséges adat [[props]]-ként érkezik a szülőtől, itt ez a `product`.

Először egy kártya egy termékhez. Készítsd el a `src/components/ProductCard.jsx` fájlt:

```jsx file=src/components/ProductCard.jsx
import { Link } from 'react-router-dom'
import ProductArt from '../ProductArt.jsx'
import { money } from '../money.js'

const ProductCard = ({ product }) => (
  <li className="ws__card">
    <Link to={`/product/${product.id}`}>
      <ProductArt product={product} />
    </Link>
    <div className="ws__body">
      <Link to={`/product/${product.id}`} className="ws__name">
        {product.name}
      </Link>
      <span className="ws__muted">{product.category}</span>
      <span className="ws__price">{money(product.price)}</span>
    </div>
  </li>
)

export default ProductCard
```

Az oldal a `map`-pel termékenként egy kártyát készít; a `key` alapján különbözteti meg őket a React.

Aztán az oldal, a `src/pages/Shop.jsx`:

```jsx file=src/pages/Shop.jsx
import ProductCard from '../components/ProductCard.jsx'
import { PRODUCTS } from '../products.js'

const Shop = () => (
  <ul className="ws__grid">
    {PRODUCTS.map((product) => (
      <ProductCard key={product.id} product={product} />
    ))}
  </ul>
)

export default Shop
```

### Külön oldal egy termékhez

A `useParams` a cím paramétereit adja vissza. Keresd meg az ilyen azonosítójú terméket, és kezeld azt az esetet is, ha nincs (valaki rossz címet gépelt). `src/pages/Product.jsx`:

```jsx file=src/pages/Product.jsx
import { Link, useParams } from 'react-router-dom'
import ProductArt from '../ProductArt.jsx'
import { money } from '../money.js'
import { PRODUCTS } from '../products.js'

const Product = () => {
  const { id } = useParams()
  const product = PRODUCTS.find((item) => item.id === id)

  if (!product) {
    return (
      <p className="ws__empty">
        Nincs ilyen termék. <Link to="/">Vissza a termékekhez</Link>
      </p>
    )
  }

  return (
    <>
      <Link to="/">← Vissza a termékekhez</Link>
      <div className="ws__product">
        <ProductArt product={product} />
        <div className="ws__detail">
          <h2>{product.name}</h2>
          <span className="ws__muted">{product.category}</span>
          <span className="ws__price">{money(product.price)}</span>
          <span className="ws__muted">{product.stock} raktáron</span>
        </div>
      </div>
    </>
  )
}

export default Product
```

:::check Ellenőrzés
Tizenhat kártya rajzolt képpel és árral. Kattints egyre: a cím `#/product/p3` lesz, és megnyílik a termékoldal; a böngésző vissza gombja a listára visz. Írd be a címsorba: `#/product/zzz`: megjelenik a barátságos üzenet. A kezdő szint kész: commitolj.
:::

:::mistake Gyakori hiba
`<a href="/product/p3">` használata `Link` helyett. Egy sima hivatkozás újratölti az egész oldalt, és eldobja az app állapotát. A `Link` újratöltés nélkül váltja a címet és cseréli a komponenst.
:::

## Közép szint {level=2}

### A kosár: globális állapot

A kosárra három helyen van szükség: egy gomb a kártyákon és a termékoldalon, egy jelvény a fejlécben, és maga a kosároldal. Ha minden szinten [[props]]-ként adnánk le, kész káosz lenne. A **Context** lehetővé teszi, hogy egy magasabban lévő komponens értéket kínáljon mindennek, ami alatta van. Ezt egy **reducerrel** kombináljuk: ez egy függvény, ami megkapja a jelenlegi állapotot és egy *actiont* (annak leírását, mi történt, például „tedd be ezt a terméket”), és visszaadja az új állapotot. A `useReducer` futtatja, és ad egy `dispatch`-et, amivel actiont küldhetsz. Készítsd el a `src/cart.jsx` fájlt:

```jsx file=src/cart.jsx
import { createContext, useContext, useEffect, useReducer } from 'react'
import { PRODUCTS } from './products.js'

const KEY = 'webshop-cart'
const CartContext = createContext(null)

const stockOf = (id) => PRODUCTS.find((product) => product.id === id)?.stock ?? 0

// A kosár { id, qty } elemek listája. Minden eset új listát ad vissza.
const cartReducer = (items, action) => {
  switch (action.type) {
    case 'add':
      return items.some((item) => item.id === action.id)
        ? items.map((item) => (item.id === action.id ? { ...item, qty: Math.min(item.qty + 1, stockOf(item.id)) } : item))
        : [...items, { id: action.id, qty: 1 }]
    case 'setQty':
      return items.map((item) => (item.id === action.id ? { ...item, qty: Math.max(1, Math.min(action.qty, stockOf(item.id))) } : item))
    case 'remove':
      return items.filter((item) => item.id !== action.id)
    case 'clear':
      return []
    default:
      return items
  }
}

const load = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? []
  } catch {
    return []
  }
}

export const CartProvider = ({ children }) => {
  const [items, dispatch] = useReducer(cartReducer, null, load)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(items))
  }, [items])

  // Az azonosítókat összekapcsoljuk a katalógussal; a darabszám és a végösszeg számolt érték, nem tároljuk.
  const lines = items.map((item) => ({ ...PRODUCTS.find((product) => product.id === item.id), qty: item.qty }))
  const count = lines.reduce((sum, line) => sum + line.qty, 0)
  const total = lines.reduce((sum, line) => sum + line.qty * line.price, 0)

  return <CartContext.Provider value={{ lines, count, total, dispatch }}>{children}</CartContext.Provider>
}

export const useCart = () => useContext(CartContext)
```

Olvasd darabonként. Az állapot csak `{ id, qty }` párokat tárol: az ár és a név a katalógusban van, így a kosárban sosem avulhatnak el. A reducer nem engedi, hogy a darabszám a raktárkészlet fölé vagy 1 alá menjen. A `CartProvider` egy komponens, ami másokat (`children`) vesz körül, és mindnyájuknak felkínálja a `{ lines, count, total, dispatch }` értéket; a `useCart` egy apró [[custom hook]], ami ezt olvassa. Az effekt (a `useEffect` a képernyő kirajzolása után futtat kódot, itt valahányszor az `items` változik) minden változás után elmenti a kosarat a `localStorage`-be, a böngésző kis szövegtárába, a `load` (a `useReducer` lusta formája) pedig egyszer, induláskor beolvassa, így a kosár túléli az újratöltést. A `count` és a `total` **számolt** érték: minden rajzoláskor a `lines`-ból készül.

Vedd körül az appot a szolgáltatóval, és tedd a darabszámot a fejlécbe. Az `App.jsx`-ben:

```jsx file=src/App.jsx
import { HashRouter, Link, NavLink, Route, Routes } from 'react-router-dom'
import './App.css'
import { CartProvider, useCart } from './cart.jsx'
import Product from './pages/Product.jsx'
import Shop from './pages/Shop.jsx'

// Külön komponens, mert csak a szolgáltatón *belüli* komponens használhatja a kosarat.
const Header = () => {
  const { count } = useCart()

  return (
    <header className="ws__head">
      <h1 className="ws__logo">
        <Link to="/">Sarokbolt</Link>
      </h1>
      <nav className="ws__nav">
        <NavLink to="/" end>
          Termékek
        </NavLink>
        <NavLink to="/cart">
          Kosár
          {count > 0 && <span className="ws__badge">{count}</span>}
        </NavLink>
      </nav>
    </header>
  )
}

const App = () => {
  return (
    <HashRouter>
      <CartProvider>
        <main className="ws">
          <Header />
          <Routes>
            <Route path="/" element={<Shop />} />
            <Route path="/product/:id" element={<Product />} />
          </Routes>
        </main>
      </CartProvider>
    </HashRouter>
  )
}

export default App
```

Most egy „Kosárba” gomb a kártyákra. A `useCart()` hívása miatt a kártya törzse `{ … return (…) }` alakot kap, ezért itt a teljes `src/components/ProductCard.jsx`:

```jsx file=src/components/ProductCard.jsx
import { Link } from 'react-router-dom'
import ProductArt from '../ProductArt.jsx'
import { useCart } from '../cart.jsx'
import { money } from '../money.js'

const ProductCard = ({ product }) => {
  const { dispatch } = useCart()

  return (
    <li className="ws__card">
      <Link to={`/product/${product.id}`}>
        <ProductArt product={product} />
      </Link>
      <div className="ws__body">
        <Link to={`/product/${product.id}`} className="ws__name">
          {product.name}
        </Link>
        <span className="ws__muted">{product.category}</span>
        <span className="ws__price">{money(product.price)}</span>
        <button type="button" className="ws__button" onClick={() => dispatch({ type: 'add', id: product.id })}>
          Kosárba
        </button>
      </div>
    </li>
  )
}

export default ProductCard
```

A termékoldalon a gomb azt is tudja, mennyi van már ebből a termékből a kosárban, és megáll, ha elfogyott a készlet:

```jsx file=src/pages/Product.jsx
import { useCart } from '../cart.jsx'

// …a Product tetején:
const { lines, dispatch } = useCart()

// …és a „nincs ilyen termék” ellenőrzés után:
const inCart = lines.find((line) => line.id === product.id)?.qty ?? 0
const soldOut = inCart >= product.stock

// …a részletek oszlopában:
<button type="button" className="ws__button" disabled={soldOut} onClick={() => dispatch({ type: 'add', id: product.id })}>
  {soldOut ? 'Elfogyott' : 'Kosárba'}
</button>
```

(Hívd a `useCart()`-ot a `Product` legtetején, az `if (!product)` ellenőrzés fölött: egy [[hook]] sosem kerülhet egy korai `return` után. Az `inCart` és a `soldOut` az ellenőrzés után számolódik, ahol már biztos, hogy van `product`.)

:::check Ellenőrzés
Nyomj a „Kosárba” gombra néhány kártyán: a fejléc jelvénye egyre többet mutat. Töltsd újra az oldalt: a jelvény megtartja a számot. Egy 3 darab készletű terméknél nyomd meg négyszer a gombot az oldalán: a harmadik után „Elfogyott” lesz rajta.
:::

### A kosár oldala

A `src/pages/Cart.jsx` listázza a sorokat mennyiségvezérlővel és törlés gombbal, meg a végösszeget. Az üres kosár üzenetet kap üres lista helyett:

```jsx file=src/pages/Cart.jsx
import { Link } from 'react-router-dom'
import ProductArt from '../ProductArt.jsx'
import { useCart } from '../cart.jsx'
import { money } from '../money.js'

const Cart = () => {
  const { lines, total, dispatch } = useCart()

  if (lines.length === 0) {
    return (
      <p className="ws__empty">
        A kosarad üres. <Link to="/">Vissza a termékekhez</Link>
      </p>
    )
  }

  return (
    <>
      <ul className="ws__lines">
        {lines.map((line) => (
          <li key={line.id} className="ws__line">
            <ProductArt product={line} />
            <div>
              <div className="ws__name">{line.name}</div>
              <span className="ws__muted">{money(line.price)}</span>
            </div>
            <div className="ws__qty">
              <button type="button" aria-label="Kevesebb" disabled={line.qty <= 1} onClick={() => dispatch({ type: 'setQty', id: line.id, qty: line.qty - 1 })}>
                −
              </button>
              <span>{line.qty}</span>
              <button type="button" aria-label="Több" disabled={line.qty >= line.stock} onClick={() => dispatch({ type: 'setQty', id: line.id, qty: line.qty + 1 })}>
                +
              </button>
            </div>
            <button type="button" className="ws__button ws__button--ghost" onClick={() => dispatch({ type: 'remove', id: line.id })}>
              Törlés
            </button>
          </li>
        ))}
      </ul>
      <div className="ws__total">
        <span>Végösszeg</span>
        <span>{money(total)}</span>
      </div>
    </>
  )
}

export default Cart
```

Az `App.jsx`-ben importáld az oldalt, és vedd fel az útvonalát a `<Routes>`-ba:

```jsx file=src/App.jsx
import Cart from './pages/Cart.jsx'

// …a többi Route mellé:
<Route path="/cart" element={<Cart />} />
```

Minden sor már tartalmazza a `price`, `name` és `stock` mezőt, mert a `lines` összekapcsolta a kosarat a katalógussal. A végösszeg a contextből jön, így az oldal, a fejléc és később a pénztár is ugyanazt a számot mutatja.

:::check Ellenőrzés
Nyisd meg a „Kosár” oldalt: minden sorban kép, ár és mennyiség a − és + gombokkal. A mínusz 1-nél, a plusz a készletnél le van tiltva. A „Törlés” kiveszi a sort. A végösszeg minden változást követ, a fejléc jelvénye is. Töröld ki mindent: megjelenik az üres kosár üzenete.
:::

### Keresés, szűrés, rendezés

A `Shop`-ban három választás (a szöveg, a kategória, a sorrend) dönti el, mely termékek látszanak. Mindegyik [[state]] (a `useState` megőriz egy értéket, és ha változik, újrarajzolja a komponenst), a látható lista pedig ezekből **számolt**. A keresőmező és a választólista *vezérelt*: az állapotot mutatják, és minden változást visszaírnak bele:

```jsx file=src/pages/Shop.jsx
import { useState } from 'react'
import ProductCard from '../components/ProductCard.jsx'
import { CATEGORIES, PRODUCTS } from '../products.js'

const SORTS = {
  name: (a, b) => a.name.localeCompare(b.name),
  low: (a, b) => a.price - b.price,
  high: (a, b) => b.price - a.price,
}

const LABELS = { name: 'Név szerint', low: 'Ár: növekvő', high: 'Ár: csökkenő' }

const Shop = () => {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [sort, setSort] = useState('name')

  // Minden rajzoláskor a három választásból számoljuk: nincs külön állapot.
  const shown = PRODUCTS.filter((product) => (!category || product.category === category) && product.name.toLowerCase().includes(query.trim().toLowerCase())).sort(SORTS[sort])

  return (
    <>
      <div className="ws__bar">
        <input className="ws__input" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Keresés a termékek között" aria-label="Keresés a termékek között" />
        <select className="ws__select" value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Rendezés">
          {Object.keys(SORTS).map((key) => (
            <option key={key} value={key}>
              {LABELS[key]}
            </option>
          ))}
        </select>
      </div>
      <div className="ws__chips">
        {['', ...CATEGORIES].map((name) => (
          <button key={name} type="button" className="ws__chip" aria-pressed={category === name} onClick={() => setCategory(name)}>
            {name === '' ? 'Mind' : name}
          </button>
        ))}
      </div>
      {shown.length === 0 ? (
        <p className="ws__empty">Nincs ilyen termék.</p>
      ) : (
        <ul className="ws__grid">
          {shown.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </ul>
      )}
    </>
  )
}

export default Shop
```

A `filter` már új tömböt ad, így a `.sort()` hívása az eredményén nem nyúl a `PRODUCTS`-hoz. A rendező függvények egy objektumban vannak, így a választólista értéke kiválasztja az egyiket: `SORTS[sort]`. A szűrőgombok listája elején egy `''` áll a „Mind”-nek, az `aria-pressed` pedig a segítő technológiának mondja meg, melyik van bekapcsolva.

:::check Ellenőrzés
Írd be: „pot”: az agyagcserép és a cserepes páfrány. Töröld a keresőt, és kattints a „paper” gombra: csak papíráruk. Válts vissza a „Mind”-re, és rendezz „Ár: csökkenő” szerint: elöl az öntözőkanna. Találat nélküli keresésnél megjelenik az üzenet. A közép szint kész: commitolj.
:::

:::mistake Gyakori hiba
A teljes termék (név, ár) betétele a kosár állapotába. Ha a katalógusban változik az ár, a kosár a régit mutatja. Az állapotban az azonosítókat és a mennyiségeket tartsd, rajzoláskor pedig kapcsold össze a katalógussal.
:::

## Haladó szint {level=3}

### A pénztár űrlapja

A pénztár a szállítási adatokat kéri be. Az ellenőrzés egy kis függvény, ami egy objektumot ad vissza hibaüzenetekkel, rossz mezőnként egyet. Készítsd el a `src/pages/Checkout.jsx` fájlt, először csak az űrlappal:

```jsx file=src/pages/Checkout.jsx
import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useCart } from '../cart.jsx'
import { money } from '../money.js'

const Checkout = () => {
  const { lines, total } = useCart()
  const [form, setForm] = useState({ name: '', email: '', address: '' })
  const [errors, setErrors] = useState({})

  // Nincs mit venni: vissza a kosárhoz.
  if (lines.length === 0) return <Navigate to="/cart" replace />

  const validate = () => {
    const found = {}
    if (!form.name.trim()) found.name = 'Ez a mező kötelező.'
    if (!form.address.trim()) found.address = 'Ez a mező kötelező.'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) found.email = 'Adj meg egy e-mail-címet.'
    return found
  }

  const submit = (event) => {
    event.preventDefault()
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0) return
    // …a fizetés a következő lépés
  }

  const field = (name, label, type = 'text') => (
    <label className="ws__field">
      {label}
      <input className="ws__input" type={type} value={form[name]} onChange={(event) => setForm({ ...form, [name]: event.target.value })} aria-invalid={Boolean(errors[name])} />
      {errors[name] && <p className="ws__error">{errors[name]}</p>}
    </label>
  )

  return (
    <div className="ws__checkout">
      <form className="ws__form" onSubmit={submit} noValidate>
        <h2>Szállítási adatok</h2>
        {field('name', 'Név')}
        {field('email', 'E-mail', 'email')}
        {field('address', 'Cím')}
        <button type="submit" className="ws__button">
          Fizetés (színjáték)
        </button>
      </form>
      <div className="ws__summary">
        {lines.map((line) => (
          <div key={line.id} className="ws__row">
            <span>
              {line.qty} × {line.name}
            </span>
            <span>{money(line.qty * line.price)}</span>
          </div>
        ))}
        <div className="ws__total">
          <span>Végösszeg</span>
          <span>{money(total)}</span>
        </div>
      </div>
    </div>
  )
}

export default Checkout
```

A `<Navigate>` rajzolás közben irányít át; a `replace` kicseréli az előzményt, így a vissza gomb nem dob ide újra. A `noValidate` kikapcsolja a böngésző saját buborékjait, hogy a mi üzeneteink látszódjanak. A `field` egy kis segéd, ami a címkét, a mezőt és az üzenetét adja vissza, így a három mező nem ismétli a jelölést. Az `App`-ban importáld (`import Checkout from './pages/Checkout.jsx'`) és vedd fel az útvonalat (`<Route path="/checkout" element={<Checkout />} />`). Aztán tegyél egy hivatkozást a `Cart` aljára, a végösszeg `</div>`-je után:

```jsx file=src/pages/Cart.jsx
<Link to="/checkout" className="ws__button">
  Tovább a pénztárhoz
</Link>
```

:::check Ellenőrzés
Egy nem üres kosárból a „Tovább a pénztárhoz” megmutatja az űrlapot és egy összesítőt ugyanazzal a végösszeggel. Nyomd meg a gombot üres mezőkkel: három üzenet jelenik meg. Írd be: `#/checkout` üres kosárral: a kosár oldalára kerülsz.
:::

### A színjáték fizetés és a rendelés

Készítsd el a `src/orders.js` fájlt. Ez tartja a mentett rendeléseket és a színjáték fizetési szolgáltatót:

```js file=src/orders.js
const KEY = 'webshop-orders'

export const loadOrders = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? []
  } catch {
    return []
  }
}

// A legújabb rendelés kerül előre.
export const saveOrder = (order) => localStorage.setItem(KEY, JSON.stringify([order, ...loadOrders()]))

// Színjáték fizetési szolgáltató: vár egy kicsit, aztán azt teszi, amit a „bankkal” mondattunk.
export const pretendPay = (cents, outcome) =>
  new Promise((resolve, reject) => {
    setTimeout(() => (outcome === 'decline' ? reject(new Error('declined')) : resolve({ paymentId: `pay_${Date.now()}`, cents })), 1200)
  })
```

A `pretendPay` egy ígéretet (promise) ad vissza: egy várakozást, ami 1,2 másodperc múlva jól vagy rosszul ér véget, pont úgy, mint egy valódi szolgáltatóhoz intézett kérés: annak is kell idő, és néha nemet mond. Ezért van egy fizetési képernyőnek **három** állapota, nem kettő: üres, fizetés alatt, sikertelen. Add hozzá a `Checkout`-hoz, világos felirattal és egy választóval a bank válaszához, hogy mindkét kimenetelt gyakorolhasd. A teljes `src/pages/Checkout.jsx` most ez:

```jsx file=src/pages/Checkout.jsx
import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useCart } from '../cart.jsx'
import { money } from '../money.js'
import { pretendPay, saveOrder } from '../orders.js'

const Checkout = () => {
  const navigate = useNavigate()
  const { lines, total, dispatch } = useCart()
  const [form, setForm] = useState({ name: '', email: '', address: '' })
  const [errors, setErrors] = useState({})
  const [outcome, setOutcome] = useState('approve')
  const [status, setStatus] = useState('idle') // idle | paying | declined

  // Fizetés közben a kosár kiürül: ilyenkor ne ugorjunk a kosár oldalára.
  if (lines.length === 0 && status !== 'paying') return <Navigate to="/cart" replace />

  const validate = () => {
    const found = {}
    if (!form.name.trim()) found.name = 'Ez a mező kötelező.'
    if (!form.address.trim()) found.address = 'Ez a mező kötelező.'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) found.email = 'Adj meg egy e-mail-címet.'
    return found
  }

  const submit = async (event) => {
    event.preventDefault()
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0) return
    setStatus('paying')
    try {
      await pretendPay(total, outcome)
      const order = { id: `A${Date.now().toString(36).toUpperCase()}`, date: new Date().toISOString(), name: form.name.trim(), total, lines: lines.map(({ id, name, price, qty }) => ({ id, name, price, qty })) }
      saveOrder(order)
      dispatch({ type: 'clear' })
      navigate(`/orders/${order.id}`, { replace: true })
    } catch {
      setStatus('declined')
    }
  }

  const field = (name, label, type = 'text') => (
    <label className="ws__field">
      {label}
      <input className="ws__input" type={type} value={form[name]} onChange={(event) => setForm({ ...form, [name]: event.target.value })} aria-invalid={Boolean(errors[name])} />
      {errors[name] && <p className="ws__error">{errors[name]}</p>}
    </label>
  )

  return (
    <div className="ws__checkout">
      <form className="ws__form" onSubmit={submit} noValidate>
        <h2>Szállítási adatok</h2>
        {field('name', 'Név')}
        {field('email', 'E-mail', 'email')}
        {field('address', 'Cím')}
        <p className="ws__notice">Ez egy bemutató bolt: itt nem fizetsz igazi pénzt, és semmilyen kártyaadatot nem kérünk. A fizetés csak színjáték.</p>
        <label className="ws__field">
          Mit válaszoljon a kitalált bank?
          <select className="ws__select" value={outcome} onChange={(event) => setOutcome(event.target.value)}>
            <option value="approve">Elfogadja</option>
            <option value="decline">Elutasítja</option>
          </select>
        </label>
        {status === 'declined' && (
          <p className="ws__error" role="alert">
            A kitalált bank elutasította a fizetést. Próbáld újra, vagy válts a fenti választáson.
          </p>
        )}
        <button type="submit" className="ws__button" disabled={status === 'paying'}>
          {status === 'paying' ? 'A kitalált bank dolgozik…' : 'Fizetés (színjáték)'}
        </button>
      </form>
      <div className="ws__summary">
        {lines.map((line) => (
          <div key={line.id} className="ws__row">
            <span>
              {line.qty} × {line.name}
            </span>
            <span>{money(line.qty * line.price)}</span>
          </div>
        ))}
        <div className="ws__total">
          <span>Végösszeg</span>
          <span>{money(total)}</span>
        </div>
      </div>
    </div>
  )
}

export default Checkout
```

A rendelés elmentése és a kosár ürítése **csak a sikeres fizetés után** történik; egy elutasított fizetés mindent úgy hagy, ahogy volt, hogy a vásárló újra próbálkozhasson. A gomb le van tiltva fizetés közben: enélkül egy ideges dupla kattintás kétszer fizetne. A rendelés a nevek és árak másolatát őrzi (nem csak azonosítókat), mert egy rendelés annak a feljegyzése, ami megtörtént: nem változhat, ha a katalógus változik.

:::mistake Gyakori hiba
A kosár kiürítése *még azelőtt*, hogy a fizetés megerősítést kapna. Ha a fizetés ezután megbukik, a vásárló kosara odalett. Csak azután változtass, hogy a hibázható lépés sikerült.
:::

### Rendelések

A `src/pages/Orders.jsx` a mentett rendeléseket listázza. Vásárlás után a `/orders/A1B2C3` címre navigálunk, így az oldal egy **opcionális** paramétert (`:id?`) is olvas, és ebből mutat köszönetet és emeli ki a rendelést:

```jsx file=src/pages/Orders.jsx
import { Link, useParams } from 'react-router-dom'
import { money } from '../money.js'
import { loadOrders } from '../orders.js'

const Orders = () => {
  const { id } = useParams() // vásárlás után kapja meg: /orders/A1B2C3
  const orders = loadOrders()

  return (
    <>
      {id && <p className="ws__thanks">Köszönjük a rendelést!</p>}
      {orders.length === 0 ? (
        <p className="ws__empty">
          Még nincs rendelésed. <Link to="/">Vissza a termékekhez</Link>
        </p>
      ) : (
        <ul className="ws__lines">
          {orders.map((order) => (
            <li key={order.id} className={order.id === id ? 'ws__order is-new' : 'ws__order'}>
              <strong>Rendelés {order.id}</strong>
              <span className="ws__muted">
                {new Date(order.date).toLocaleString('hu-HU')} · {order.lines.reduce((sum, line) => sum + line.qty, 0)} tétel
              </span>
              <span>{order.lines.map((line) => `${line.qty} × ${line.name}`).join(', ')}</span>
              <span className="ws__price">{money(order.total)}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

export default Orders
```

Az `App`-ban importáld (`import Orders from './pages/Orders.jsx'`), vedd fel az útvonalat `<Route path="/orders/:id?" element={<Orders />} />`, és egy harmadik hivatkozást a fejlécbe: `<NavLink to="/orders">Rendelések</NavLink>`.

:::check Ellenőrzés
Töltsd ki az űrlapot, hagyd a bankot „Elfogadja” értéken, és nyomd meg a „Fizetés (színjáték)” gombot: a gomb egy másodpercig azt írja, hogy a bank dolgozik, aztán megnyílik a rendelések oldala köszönettel és a kiemelt rendeléseddel; a kosár jelvénye eltűnt. Tegyél be újra valamit, válaszd az „Elutasítja” értéket és fizess: piros üzenet jelenik meg, a kosár még tele van, és az „Elfogadja”-ra váltva be tudod fejezni. Töltsd újra a rendelések oldalát: a rendelések megvannak. A lecke kész: commitolj.
:::

:::try Próbáld ki
Adj egy kedvezménykód mezőt a kosárhoz (a `SPRING` 10% kedvezmény; a végösszeg továbbra is számolt, nem tárolt), vagy egy „Újrarendelés” gombot minden rendeléshez, ami visszateszi a sorait a kosárba. Egy valódi bolthoz fiókok és a tulajdonos admin oldala is kellene, amihez igazi szerver kell.
:::

# What we build

A small web shop: a product list you can search, filter and sort, a page for every product, and a **cart** that is the same everywhere you go (the header shows how many things are in it). At the end there is a checkout with a form and a **pretend payment**, and a list of your orders. The big new idea is **global state**: the cart is needed by the header, the product pages and the cart page, so it lives above all of them in a [[Context]] and a reducer, and any component can reach it.

**About the payment.** A real shop hands the payment to a provider (a company that handles cards for you), and never touches card numbers itself. We have no provider here, so the payment step is a clearly labelled **pretend**: you tell a pretend bank to approve or decline, it waits a moment, and the shop reacts. Nothing is charged and no card details are asked. The part you learn is the shop's side: the waiting state, the failure, and what happens to the cart and the order.

:::levels
- A product list and a page for every product, with routing. | about 1.5 hours
- A cart with global state, totals, search, filters and sorting, saved in the browser. | about 2.5 hours
- Checkout with validation, the pretend payment, and an orders page. | about 2 hours
:::

**Helpful to know** (recommended, not required): routing, `useReducer`, `useEffect` and controlled forms.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 44-webshop/start https://github.com/mazsola739/rika-mentoring.git webshop
cd webshop
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `webshop` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows "Corner Shop". `src/App.css` is ready (class names `ws`, `ws__card`, `ws__line`, …). Three small files come with the project: `src/products.js` (16 products and their categories; the price is in **cents**, `1400` means 14.00, so we never add decimals like `0.1 + 0.2`), `src/money.js` (turns cents into "€14.00") and `src/ProductArt.jsx` (draws a product's picture as an [[SVG]], so the shop needs no image files). `react-router-dom` is installed.
:::

### Pages with a router

The code here writes functions as [[arrow function|arrow functions]]: `const Name = () => { … }` does the same as `function Name() { … }`, and a body that is a single expression is returned without `return`.

A shop has several pages: the list, one product, the cart. A **router** shows one component for each address. We use `HashRouter` (addresses like `#/cart`), which works on any static host. `Routes` and `Route` say which component belongs to which path, and `Link` changes the address without reloading the page. In `src/App.jsx`:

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
            <Link to="/">Corner Shop</Link>
          </h1>
          <nav className="ws__nav">
            <NavLink to="/" end>
              Products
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

`:id` in a path is a **parameter**: `/product/p3` and `/product/p7` use the same component with a different id. `NavLink` is a link that gets the class `active` on the current page (the CSS uses it), and `end` makes "Products" active only on `/`, not on every address that starts with `/`.

### The product list

The data a component needs arrives as [[props]] from its parent, here `product`.

First a card for one product. Make `src/components/ProductCard.jsx`:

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

The page makes one card per product with `map`; the `key` lets React tell the cards apart.

Then the page, `src/pages/Shop.jsx`:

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

### A page for one product

`useParams` returns the parameters of the address. Find the product with that id, and handle the case when there is none (someone typed a wrong address). `src/pages/Product.jsx`:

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
        There is no such product. <Link to="/">Back to products</Link>
      </p>
    )
  }

  return (
    <>
      <Link to="/">← Back to products</Link>
      <div className="ws__product">
        <ProductArt product={product} />
        <div className="ws__detail">
          <h2>{product.name}</h2>
          <span className="ws__muted">{product.category}</span>
          <span className="ws__price">{money(product.price)}</span>
          <span className="ws__muted">{product.stock} in stock</span>
        </div>
      </div>
    </>
  )
}

export default Product
```

:::check Check
Sixteen cards with drawn pictures and prices. Click one: the address becomes `#/product/p3` and the product page opens; the browser's back button returns to the list. Type `#/product/zzz` in the address bar: the friendly message appears. The beginner level is done: commit.
:::

:::mistake Common mistake
Using `<a href="/product/p3">` instead of `Link`. A plain link reloads the whole page and throws the app's state away. `Link` changes the address and swaps the component without a reload.
:::

## Intermediate level {level=2}

### The cart: global state

The cart is needed in three places: a button on the cards and the product page, a badge in the header, and the cart page. Passing it down as [[props]] through every level would be a mess. A **Context** lets a component high up offer a value to everything below it. We combine it with a **reducer**: a function that takes the current state and an *action* (a description of what happened, such as “add this product”) and returns the new state. `useReducer` runs it and gives you `dispatch` to send actions. Make `src/cart.jsx`:

```jsx file=src/cart.jsx
import { createContext, useContext, useEffect, useReducer } from 'react'
import { PRODUCTS } from './products.js'

const KEY = 'webshop-cart'
const CartContext = createContext(null)

const stockOf = (id) => PRODUCTS.find((product) => product.id === id)?.stock ?? 0

// The cart is a list of { id, qty }. Every case returns a new list.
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

  // Join the ids with the catalog; count and total are calculated, never stored.
  const lines = items.map((item) => ({ ...PRODUCTS.find((product) => product.id === item.id), qty: item.qty }))
  const count = lines.reduce((sum, line) => sum + line.qty, 0)
  const total = lines.reduce((sum, line) => sum + line.qty * line.price, 0)

  return <CartContext.Provider value={{ lines, count, total, dispatch }}>{children}</CartContext.Provider>
}

export const useCart = () => useContext(CartContext)
```

Read it in pieces. The state stores only `{ id, qty }`: the price and name live in the catalog, so they can never go out of date in the cart. The reducer never lets a quantity go above the stock or below 1. `CartProvider` is a component that wraps others (`children`) and offers `{ lines, count, total, dispatch }` to all of them; `useCart` is a tiny [[custom hook]] that reads it. The effect (`useEffect` runs code after the screen is drawn, here whenever `items` changes) saves the cart to `localStorage`, the browser’s small text store, after each change, and `load` (the lazy form of `useReducer`) reads it once at the start, so the cart survives a reload. `count` and `total` are **calculated** on each render from `lines`.

Wrap the app in the provider, and put the count in the header. In `App.jsx`:

```jsx file=src/App.jsx
import { HashRouter, Link, NavLink, Route, Routes } from 'react-router-dom'
import './App.css'
import { CartProvider, useCart } from './cart.jsx'
import Product from './pages/Product.jsx'
import Shop from './pages/Shop.jsx'

// A component of its own, because only a component *inside* the provider can use the cart.
const Header = () => {
  const { count } = useCart()

  return (
    <header className="ws__head">
      <h1 className="ws__logo">
        <Link to="/">Corner Shop</Link>
      </h1>
      <nav className="ws__nav">
        <NavLink to="/" end>
          Products
        </NavLink>
        <NavLink to="/cart">
          Cart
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

Now an "Add to cart" button on the cards. Calling `useCart()` means the card body becomes `{ … return (…) }`, so here is the whole `src/components/ProductCard.jsx`:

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
          Add to cart
        </button>
      </div>
    </li>
  )
}

export default ProductCard
```

On the product page the button also knows how many of this item are already in the cart, and stops when the stock is used up:

```jsx file=src/pages/Product.jsx
import { useCart } from '../cart.jsx'

// …at the top of Product:
const { lines, dispatch } = useCart()

// …and after the not-found check:
const inCart = lines.find((line) => line.id === product.id)?.qty ?? 0
const soldOut = inCart >= product.stock

// …in the detail column:
<button type="button" className="ws__button" disabled={soldOut} onClick={() => dispatch({ type: 'add', id: product.id })}>
  {soldOut ? 'Sold out' : 'Add to cart'}
</button>
```

(Call `useCart()` at the very top of `Product`, above the `if (!product)` check: a [[hook]] can never come after an early `return`. Calculate `inCart` and `soldOut` after the check, where `product` is known to exist.)

:::check Check
Press "Add to cart" on a few cards: the badge in the header counts up. Reload: the badge keeps its number. On a product with stock 3 press the button four times on its page: after the third the button says "Sold out".
:::

### The cart page

`src/pages/Cart.jsx` lists the lines with a quantity control and a remove button, and the total. An empty cart gets a message instead of an empty list:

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
        Your cart is empty. <Link to="/">Back to products</Link>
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
              <button type="button" aria-label="Less" disabled={line.qty <= 1} onClick={() => dispatch({ type: 'setQty', id: line.id, qty: line.qty - 1 })}>
                −
              </button>
              <span>{line.qty}</span>
              <button type="button" aria-label="More" disabled={line.qty >= line.stock} onClick={() => dispatch({ type: 'setQty', id: line.id, qty: line.qty + 1 })}>
                +
              </button>
            </div>
            <button type="button" className="ws__button ws__button--ghost" onClick={() => dispatch({ type: 'remove', id: line.id })}>
              Remove
            </button>
          </li>
        ))}
      </ul>
      <div className="ws__total">
        <span>Total</span>
        <span>{money(total)}</span>
      </div>
    </>
  )
}

export default Cart
```

In `App.jsx`, import the page and add its route inside `<Routes>`:

```jsx file=src/App.jsx
import Cart from './pages/Cart.jsx'

// …next to the other routes:
<Route path="/cart" element={<Cart />} />
```

Each line already carries `price`, `name` and `stock` because `lines` joined the cart with the catalog. The total comes from the context, so the page, the header and later the checkout all show the same number.

:::check Check
Open "Cart": every line has a picture, a price and a quantity with − and +. The minus is disabled at 1 and the plus at the stock limit. "Remove" deletes the line. The total follows every change and the header badge too. Remove everything: the empty message.
:::

### Search, filter and sort

In `Shop` three choices (the text, the category, the order) decide which products are shown. Each is [[state]] (`useState` keeps a value and draws the component again when it changes), and the visible list is **calculated** from them. The search box and the select are *controlled*: they show the state and write every change back to it:

```jsx file=src/pages/Shop.jsx
import { useState } from 'react'
import ProductCard from '../components/ProductCard.jsx'
import { CATEGORIES, PRODUCTS } from '../products.js'

const SORTS = {
  name: (a, b) => a.name.localeCompare(b.name),
  low: (a, b) => a.price - b.price,
  high: (a, b) => b.price - a.price,
}

const LABELS = { name: 'By name', low: 'Price: low to high', high: 'Price: high to low' }

const Shop = () => {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [sort, setSort] = useState('name')

  // Calculated on every render from the three choices: no extra state.
  const shown = PRODUCTS.filter((product) => (!category || product.category === category) && product.name.toLowerCase().includes(query.trim().toLowerCase())).sort(SORTS[sort])

  return (
    <>
      <div className="ws__bar">
        <input className="ws__input" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search products" aria-label="Search products" />
        <select className="ws__select" value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort">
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
            {name === '' ? 'All' : name}
          </button>
        ))}
      </div>
      {shown.length === 0 ? (
        <p className="ws__empty">No product matches.</p>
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

`filter` already makes a new array, so calling `.sort()` on its result does not touch `PRODUCTS`. The sort functions sit in an object, so the select's value picks one: `SORTS[sort]`. The chips are a list with `''` in front for "All", and `aria-pressed` tells assistive technology which one is on.

:::check Check
Type "pot": the clay pot and the fern in a pot. Clear the search and click the "paper" chip: only paper goods. Go back to "All" and sort by "Price: high to low": the watering can is first. A search with no result shows the message. The intermediate level is done: commit.
:::

:::mistake Common mistake
Putting the whole product (name, price) into the cart state. When the price changes in the catalog, the cart shows the old price. Keep the ids and quantities in state, and join with the catalog when you draw.
:::

## Advanced level {level=3}

### The checkout form

The checkout collects delivery details. Validation is a small function that returns an object of messages, one per bad field. Make `src/pages/Checkout.jsx`, first only the form:

```jsx file=src/pages/Checkout.jsx
import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useCart } from '../cart.jsx'
import { money } from '../money.js'

const Checkout = () => {
  const { lines, total } = useCart()
  const [form, setForm] = useState({ name: '', email: '', address: '' })
  const [errors, setErrors] = useState({})

  // Nothing to buy: go back to the cart.
  if (lines.length === 0) return <Navigate to="/cart" replace />

  const validate = () => {
    const found = {}
    if (!form.name.trim()) found.name = 'This field is required.'
    if (!form.address.trim()) found.address = 'This field is required.'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) found.email = 'Enter an email address.'
    return found
  }

  const submit = (event) => {
    event.preventDefault()
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0) return
    // …the payment comes next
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
        <h2>Delivery details</h2>
        {field('name', 'Name')}
        {field('email', 'Email', 'email')}
        {field('address', 'Address')}
        <button type="submit" className="ws__button">
          Pay (pretend)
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
          <span>Total</span>
          <span>{money(total)}</span>
        </div>
      </div>
    </div>
  )
}

export default Checkout
```

`<Navigate>` redirects while drawing; `replace` swaps the history entry so the back button does not bounce you here again. `noValidate` turns off the browser's own bubbles so our messages show. `field` is a small helper that returns the label, the input and its message, so the three fields do not repeat the markup. In `App`, import it (`import Checkout from './pages/Checkout.jsx'`) and add the route (`<Route path="/checkout" element={<Checkout />} />`). Then put a link at the bottom of `Cart`, after the total's `</div>`:

```jsx file=src/pages/Cart.jsx
<Link to="/checkout" className="ws__button">
  Go to checkout
</Link>
```

:::check Check
From a cart with items, "Go to checkout" shows the form and a summary with the same total. Press the button with empty fields: three messages. Type `#/checkout` with an empty cart: you land on the cart page.
:::

### The pretend payment and the order

Make `src/orders.js`. It holds the saved orders and the pretend payment provider:

```js file=src/orders.js
const KEY = 'webshop-orders'

export const loadOrders = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? []
  } catch {
    return []
  }
}

// The newest order goes first.
export const saveOrder = (order) => localStorage.setItem(KEY, JSON.stringify([order, ...loadOrders()]))

// A pretend payment provider: it waits a moment and then does what the "bank" was told to do.
export const pretendPay = (cents, outcome) =>
  new Promise((resolve, reject) => {
    setTimeout(() => (outcome === 'decline' ? reject(new Error('declined')) : resolve({ paymentId: `pay_${Date.now()}`, cents })), 1200)
  })
```

`pretendPay` returns a promise: a wait that ends well or badly after 1.2 seconds, exactly like a call to a real provider would: a real one also needs time and sometimes says no. That is why a payment screen has **three** states, not two: idle, paying, failed. Add them to `Checkout`, with a clear notice and a way to choose the bank's answer, so you can practise both outcomes. The whole `src/pages/Checkout.jsx` is now:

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

  // While paying, the cart is emptied: do not bounce to the cart page then.
  if (lines.length === 0 && status !== 'paying') return <Navigate to="/cart" replace />

  const validate = () => {
    const found = {}
    if (!form.name.trim()) found.name = 'This field is required.'
    if (!form.address.trim()) found.address = 'This field is required.'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) found.email = 'Enter an email address.'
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
        <h2>Delivery details</h2>
        {field('name', 'Name')}
        {field('email', 'Email', 'email')}
        {field('address', 'Address')}
        <p className="ws__notice">This is a demo shop: you pay no real money and we ask for no card details. The payment is pretend.</p>
        <label className="ws__field">
          What should the pretend bank answer?
          <select className="ws__select" value={outcome} onChange={(event) => setOutcome(event.target.value)}>
            <option value="approve">Approve</option>
            <option value="decline">Decline</option>
          </select>
        </label>
        {status === 'declined' && (
          <p className="ws__error" role="alert">
            The pretend bank declined the payment. Try again, or change the choice above.
          </p>
        )}
        <button type="submit" className="ws__button" disabled={status === 'paying'}>
          {status === 'paying' ? 'The pretend bank is working…' : 'Pay (pretend)'}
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
          <span>Total</span>
          <span>{money(total)}</span>
        </div>
      </div>
    </div>
  )
}

export default Checkout
```

The order is saved and the cart cleared **only after** the payment succeeded; a declined payment leaves everything as it was so the customer can try again. The button is disabled while paying: without that a nervous double click would pay twice. The order keeps a copy of the names and prices (not only ids), because an order is a record of what happened: it must not change when the catalog does.

:::mistake Common mistake
Clearing the cart *before* the payment is confirmed. If the payment then fails, the customer's cart is gone. Change things only after the step that can fail has succeeded.
:::

### Orders

`src/pages/Orders.jsx` lists the saved orders. After a purchase we navigate to `/orders/A1B2C3`, so the page also reads an **optional** parameter (`:id?`) and uses it to show a thank-you and highlight that order:

```jsx file=src/pages/Orders.jsx
import { Link, useParams } from 'react-router-dom'
import { money } from '../money.js'
import { loadOrders } from '../orders.js'

const Orders = () => {
  const { id } = useParams() // set right after a purchase: /orders/A1B2C3
  const orders = loadOrders()

  return (
    <>
      {id && <p className="ws__thanks">Thank you for your order!</p>}
      {orders.length === 0 ? (
        <p className="ws__empty">
          You have no orders yet. <Link to="/">Back to products</Link>
        </p>
      ) : (
        <ul className="ws__lines">
          {orders.map((order) => (
            <li key={order.id} className={order.id === id ? 'ws__order is-new' : 'ws__order'}>
              <strong>Order {order.id}</strong>
              <span className="ws__muted">
                {new Date(order.date).toLocaleString('en-GB')} · {order.lines.reduce((sum, line) => sum + line.qty, 0)} items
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

In `App`, import it (`import Orders from './pages/Orders.jsx'`), add the route `<Route path="/orders/:id?" element={<Orders />} />` and a third link, `<NavLink to="/orders">Orders</NavLink>`, in the header.

:::check Check
Fill in the form, leave the bank on "Approve" and press "Pay (pretend)": the button says the bank is working for a second, then the orders page opens with a thank-you and your order highlighted; the cart badge is gone. Add something again, choose "Decline" and pay: a red message appears, the cart is still full, and switching to "Approve" lets you finish. Reload the orders page: the orders are still there. The lesson is done: commit.
:::

:::try Try it
Add a discount code field to the cart (`SPRING` takes 10% off; the total is still calculated, not stored), or a "Reorder" button on each order that puts its lines back in the cart. A real shop would also need accounts and an admin page for the owner, which need a real server.
:::

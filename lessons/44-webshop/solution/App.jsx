import { HashRouter, Link, NavLink, Route, Routes } from 'react-router-dom'
import { useText } from '@shared/i18n.js'
import './app.css'
import { CartProvider, useCart } from './cart.jsx'
import Cart from './pages/Cart.jsx'
import Checkout from './pages/Checkout.jsx'
import Orders from './pages/Orders.jsx'
import Product from './pages/Product.jsx'
import Shop from './pages/Shop.jsx'
import { TEXT } from './text.js'

const Header = () => {
  const t = useText(TEXT)
  const { count } = useCart()

  return (
    <header className="ws__head">
      <h1 className="ws__logo">
        <Link to="/">{t.shop}</Link>
      </h1>
      <nav className="ws__nav">
        <NavLink to="/" end>
          {t.products}
        </NavLink>
        <NavLink to="/cart">
          {t.cart}
          {count > 0 && <span className="ws__badge">{count}</span>}
        </NavLink>
        <NavLink to="/orders">{t.orders}</NavLink>
      </nav>
    </header>
  )
}

const App = () => {
  const t = useText(TEXT)

  return (
    <HashRouter>
      <CartProvider>
        <main className="ws">
          <Header />
          <Routes>
            <Route path="/" element={<Shop />} />
            <Route path="/product/:id" element={<Product />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/orders/:id?" element={<Orders />} />
          </Routes>
          <p className="ws__muted">{t.note}</p>
        </main>
      </CartProvider>
    </HashRouter>
  )
}

export default App

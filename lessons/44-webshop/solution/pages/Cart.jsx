import { Link } from 'react-router-dom'
import { useLang, useText } from '@shared/i18n.js'
import ProductArt from '../ProductArt.jsx'
import { useCart } from '../cart.jsx'
import { money } from '../money.js'
import { TEXT } from '../text.js'

const Cart = () => {
  const t = useText(TEXT)
  const lang = useLang()
  const { lines, total, dispatch } = useCart()

  if (lines.length === 0) {
    return (
      <p className="ws__empty">
        {t.emptyCart} <Link to="/">{t.back}</Link>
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
              <span className="ws__muted">{money(line.price, lang)}</span>
            </div>
            <div className="ws__qty">
              <button type="button" aria-label={t.less} disabled={line.qty <= 1} onClick={() => dispatch({ type: 'setQty', id: line.id, qty: line.qty - 1 })}>
                −
              </button>
              <span>{line.qty}</span>
              <button type="button" aria-label={t.more} disabled={line.qty >= line.stock} onClick={() => dispatch({ type: 'setQty', id: line.id, qty: line.qty + 1 })}>
                +
              </button>
            </div>
            <button type="button" className="ws__button ws__button--ghost" onClick={() => dispatch({ type: 'remove', id: line.id })}>
              {t.remove}
            </button>
          </li>
        ))}
      </ul>
      <div className="ws__total">
        <span>{t.total}</span>
        <span>{money(total, lang)}</span>
      </div>
      <Link to="/checkout" className="ws__button">
        {t.checkout}
      </Link>
    </>
  )
}

export default Cart

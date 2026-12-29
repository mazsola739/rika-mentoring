import { Link, useParams } from 'react-router-dom'
import { useLang, useText } from '@shared/i18n.js'
import ProductArt from '../ProductArt.jsx'
import { useCart } from '../cart.jsx'
import { money } from '../money.js'
import { PRODUCTS } from '../products.js'
import { TEXT } from '../text.js'

const Product = () => {
  const t = useText(TEXT)
  const lang = useLang()
  const { id } = useParams()
  const { lines, dispatch } = useCart()
  const product = PRODUCTS.find((item) => item.id === id)

  if (!product) {
    return (
      <p className="ws__empty">
        {t.notFound} <Link to="/">{t.back}</Link>
      </p>
    )
  }

  const inCart = lines.find((line) => line.id === product.id)?.qty ?? 0
  const soldOut = inCart >= product.stock

  return (
    <>
      <Link to="/">← {t.back}</Link>
      <div className="ws__product">
        <ProductArt product={product} />
        <div className="ws__detail">
          <h2>{product.name}</h2>
          <span className="ws__muted">{t.categories[product.category]}</span>
          <span className="ws__price">{money(product.price, lang)}</span>
          <span className="ws__muted">
            {product.stock} {t.stock}
            {inCart > 0 && ` · ${inCart} ${t.inCart}`}
          </span>
          <button type="button" className="ws__button" disabled={soldOut} onClick={() => dispatch({ type: 'add', id: product.id })}>
            {soldOut ? t.soldOut : t.add}
          </button>
        </div>
      </div>
    </>
  )
}

export default Product

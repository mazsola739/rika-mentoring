import { Link } from 'react-router-dom'
import { useLang, useText } from '@shared/i18n.js'
import ProductArt from '../ProductArt.jsx'
import { useCart } from '../cart.jsx'
import { money } from '../money.js'
import { TEXT } from '../text.js'

const ProductCard = ({ product }) => {
  const t = useText(TEXT)
  const lang = useLang()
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
        <span className="ws__muted">{t.categories[product.category]}</span>
        <span className="ws__price">{money(product.price, lang)}</span>
        <button type="button" className="ws__button" onClick={() => dispatch({ type: 'add', id: product.id })}>
          {t.add}
        </button>
      </div>
    </li>
  )
}

export default ProductCard

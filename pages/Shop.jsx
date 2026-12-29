import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import ProductCard from '../components/ProductCard.jsx'
import { CATEGORIES, PRODUCTS } from '../products.js'
import { TEXT } from '../text.js'

const SORTS = {
  name: (a, b) => a.name.localeCompare(b.name),
  low: (a, b) => a.price - b.price,
  high: (a, b) => b.price - a.price,
}

const Shop = () => {
  const t = useText(TEXT)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [sort, setSort] = useState('name')

  // Calculated on every render from the three choices: no extra state.
  const shown = PRODUCTS.filter((product) => (!category || product.category === category) && product.name.toLowerCase().includes(query.trim().toLowerCase())).sort(SORTS[sort])

  return (
    <>
      <div className="ws__bar">
        <input className="ws__input" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t.search} aria-label={t.search} />
        <select className="ws__select" value={sort} onChange={(event) => setSort(event.target.value)} aria-label={t.sort}>
          {Object.keys(SORTS).map((key) => (
            <option key={key} value={key}>
              {t.sorts[key]}
            </option>
          ))}
        </select>
      </div>
      <div className="ws__chips">
        {['', ...CATEGORIES].map((name) => (
          <button key={name} type="button" className="ws__chip" aria-pressed={category === name} onClick={() => setCategory(name)}>
            {name === '' ? t.all : t.categories[name]}
          </button>
        ))}
      </div>
      {shown.length === 0 ? (
        <p className="ws__empty">{t.noMatch}</p>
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

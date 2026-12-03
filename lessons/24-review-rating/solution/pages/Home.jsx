import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useText } from '@shared/i18n.js'
import Stars from '../components/Stars.jsx'
import { ITEMS } from '../items.js'
import { summarize } from '../stats.js'
import { useReviews } from '../useReviews.js'
import { TEXT } from '../text.js'

function Home() {
  const t = useText(TEXT)
  const { reviews } = useReviews()
  const [sort, setSort] = useState('top')
  const [minStars, setMinStars] = useState(0)

  const rows = ITEMS.map((item) => ({ item, ...summarize(reviews.filter((review) => review.itemId === item.id)) }))
    .filter((row) => row.average >= minStars)
    .sort((a, b) => {
      if (sort === 'name') return a.item.name.localeCompare(b.item.name)
      if (sort === 'most') return b.count - a.count
      return b.average - a.average
    })

  return (
    <>
      <div className="reviews__bar">
        <label className="reviews__field">
          {t.sort}
          <select className="reviews__input" value={sort} onChange={(event) => setSort(event.target.value)}>
            {Object.keys(t.sorts).map((name) => (
              <option key={name} value={name}>
                {t.sorts[name]}
              </option>
            ))}
          </select>
        </label>
        <label className="reviews__field">
          {t.minStars}
          <select className="reviews__input" value={minStars} onChange={(event) => setMinStars(Number(event.target.value))}>
            <option value={0}>{t.anyStars}</option>
            {[3, 4].map((n) => (
              <option key={n} value={n}>
                {t.stars(n)}
              </option>
            ))}
          </select>
        </label>
      </div>
      {rows.length === 0 && <p className="reviews__status">{t.nothing}</p>}
      <ul className="reviews__list">
        {rows.map(({ item, count, average }) => (
          <li key={item.id} className="reviews__card">
            <Link to={`/item/${item.id}`}>
              <h2 className="reviews__name">{item.name}</h2>
            </Link>
            <p className="reviews__meta">{item.blurb}</p>
            <div>
              <Stars value={average} /> <span className="reviews__meta">{count > 0 ? `${average.toFixed(1)} · ${t.reviewsCount(count)}` : t.noReviews}</span>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}

export default Home

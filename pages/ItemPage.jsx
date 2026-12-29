import { Link, useParams } from 'react-router-dom'
import { useText } from '@shared/i18n.js'
import ReviewForm from '../components/ReviewForm.jsx'
import ReviewList from '../components/ReviewList.jsx'
import Stars from '../components/Stars.jsx'
import { ITEMS } from '../items.js'
import { summarize } from '../stats.js'
import { useReviews } from '../useReviews.js'
import { TEXT } from '../text.js'

function ItemPage() {
  const t = useText(TEXT)
  const { id } = useParams()
  const { reviews, voted, addReview, markHelpful } = useReviews()
  const item = ITEMS.find((candidate) => candidate.id === id)

  if (!item) return <p className="reviews__error">{t.notFound}</p>

  const mine = reviews.filter((review) => review.itemId === id)
  const { count, average, distribution } = summarize(mine)

  return (
    <>
      <Link to="/">{t.back}</Link>
      <section className="reviews__card">
        <h2 className="reviews__name">{item.name}</h2>
        <p className="reviews__meta">{item.blurb}</p>
        <div>
          <Stars value={average} /> <span className="reviews__meta">{count > 0 ? `${average.toFixed(1)} · ${t.reviewsCount(count)}` : t.noReviews}</span>
        </div>
        <div className="reviews__bars">
          {distribution.map((n, i) => (
            <div key={i} className="reviews__row">
              <span>{5 - i}★</span>
              <div className="reviews__track">
                <div style={{ width: count ? `${(n / count) * 100}%` : 0 }} />
              </div>
              <span>{n}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="reviews__card">
        <ReviewForm itemId={id} reviews={reviews} onSubmit={addReview} />
      </section>
      <ReviewList reviews={mine} voted={voted} onHelpful={markHelpful} />
    </>
  )
}

export default ItemPage

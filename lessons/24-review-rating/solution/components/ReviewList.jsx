import { useText } from '@shared/i18n.js'
import { TEXT } from '../text.js'
import Stars from './Stars.jsx'

function ReviewList({ reviews, voted, onHelpful }) {
  const t = useText(TEXT)
  if (reviews.length === 0) return <p className="reviews__status">{t.noReviews}</p>

  // The most helpful first. (Copy before sorting: sort changes the array it is called on.)
  const sorted = [...reviews].sort((a, b) => b.helpful - a.helpful)
  return (
    <ul className="reviews__list">
      {sorted.map((review) => (
        <li key={review.id} className="reviews__review">
          <Stars value={review.stars} />
          <strong>{review.author}</strong>
          {review.text && <p>{review.text}</p>}
          <button type="button" className="reviews__button reviews__button--ghost" disabled={voted.includes(review.id)} onClick={() => onHelpful(review.id)}>
            {voted.includes(review.id) ? t.voted(review.helpful) : t.helpful(review.helpful)}
          </button>
        </li>
      ))}
    </ul>
  )
}

export default ReviewList

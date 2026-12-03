import { SEED_REVIEWS } from './items.js'
import { useLocalStorage } from './useLocalStorage.js'

// All the reviews, kept in the browser. One review per person and item: writing again replaces the old one.
export function useReviews() {
  const [reviews, setReviews] = useLocalStorage('review-app-reviews', SEED_REVIEWS)
  const [voted, setVoted] = useLocalStorage('review-app-voted', [])

  const addReview = ({ itemId, author, stars, text }) => {
    const existing = reviews.find((review) => review.itemId === itemId && review.author === author)
    if (existing) setReviews(reviews.map((review) => (review === existing ? { ...review, stars, text } : review)))
    else setReviews([{ id: crypto.randomUUID(), itemId, author, stars, text, helpful: 0 }, ...reviews])
  }

  // Everybody (in this browser) can mark a review as helpful once.
  const markHelpful = (id) => {
    if (voted.includes(id)) return
    setVoted([...voted, id])
    setReviews(reviews.map((review) => (review.id === id ? { ...review, helpful: review.helpful + 1 } : review)))
  }

  return { reviews, voted, addReview, markHelpful }
}

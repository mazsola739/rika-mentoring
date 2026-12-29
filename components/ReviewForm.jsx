import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import { useLocalStorage } from '../useLocalStorage.js'
import { TEXT } from '../text.js'
import Stars from './Stars.jsx'

function ReviewForm({ itemId, reviews, onSubmit }) {
  const t = useText(TEXT)
  const [author, setAuthor] = useLocalStorage('review-author', '')
  const [stars, setStars] = useState(0)
  const [text, setText] = useState('')
  const [problem, setProblem] = useState('')
  const mine = reviews.some((review) => review.itemId === itemId && review.author === author.trim())

  const submit = (event) => {
    event.preventDefault()
    if (author.trim() === '') return setProblem(t.needName)
    if (stars === 0) return setProblem(t.needStars)
    onSubmit({ itemId, author: author.trim(), stars, text: text.trim() })
    setProblem('')
    setStars(0)
    setText('')
  }

  return (
    <form className="reviews__form" onSubmit={submit}>
      <label className="reviews__field">
        {t.yourName}
        <input className="reviews__input" value={author} onChange={(event) => setAuthor(event.target.value)} />
      </label>
      <Stars value={stars} onChange={setStars} />
      <label className="reviews__field">
        {t.yourReview}
        <textarea className="reviews__input" rows={3} value={text} onChange={(event) => setText(event.target.value)} />
      </label>
      {mine && <p className="reviews__meta">{t.already}</p>}
      {problem && <p className="reviews__error">{problem}</p>}
      <button type="submit" className="reviews__button">
        {mine ? t.update : t.send}
      </button>
    </form>
  )
}

export default ReviewForm

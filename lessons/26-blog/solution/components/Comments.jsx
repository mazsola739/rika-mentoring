import { useState } from 'react'
import { useLang, useText } from '@shared/i18n.js'
import { send } from '../api.js'
import { TEXT } from '../text.js'
import { useFetch } from '../useFetch.js'

function Comments({ postId }) {
  const t = useText(TEXT)
  const lang = useLang()
  const { data, loading, reload } = useFetch('/api/comments')
  const [author, setAuthor] = useState('')
  const [text, setText] = useState('')
  const [problem, setProblem] = useState('')

  // The pretend server has one list of all comments: keep the ones of this post, oldest first.
  const comments = (data ?? []).filter((comment) => comment.postId === postId).sort((a, b) => a.createdAt.localeCompare(b.createdAt))

  const submit = async (event) => {
    event.preventDefault()
    if (author.trim() === '' || text.trim() === '') return setProblem(t.needBoth)
    try {
      await send('POST', '/api/comments', { postId, author: author.trim(), text: text.trim() })
      setText('')
      setProblem('')
      reload()
    } catch (error) {
      setProblem(error.message)
    }
  }

  return (
    <section className="blog__form">
      <h3>{t.comments(comments.length)}</h3>
      {loading && !data && <p className="blog__status">{t.loading}</p>}
      {data && comments.length === 0 && <p className="blog__status">{t.noComments}</p>}
      <ul className="blog__comments">
        {comments.map((comment) => (
          <li key={comment.id} className="blog__comment">
            <strong>{comment.author}</strong>{' '}
            <span className="blog__meta">{new Date(comment.createdAt).toLocaleDateString(lang)}</span>
            <p>{comment.text}</p>
          </li>
        ))}
      </ul>
      <form className="blog__form" onSubmit={submit}>
        <label className="blog__field">
          {t.yourName}
          <input className="blog__input" value={author} onChange={(event) => setAuthor(event.target.value)} />
        </label>
        <label className="blog__field">
          {t.yourComment}
          <textarea className="blog__input" rows={3} value={text} onChange={(event) => setText(event.target.value)} />
        </label>
        {problem && <p className="blog__error">{problem}</p>}
        <div className="blog__actions">
          <button type="submit" className="blog__button">
            {t.send}
          </button>
        </div>
      </form>
    </section>
  )
}

export default Comments

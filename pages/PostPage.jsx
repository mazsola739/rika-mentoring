import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useLang, useText } from '@shared/i18n.js'
import { send } from '../api.js'
import Comments from '../components/Comments.jsx'
import Markdown from '../components/Markdown.jsx'
import TagList from '../components/TagList.jsx'
import { TEXT } from '../text.js'
import { useFetch } from '../useFetch.js'
import { usePageTitle } from '../usePageTitle.js'

function PostPage() {
  const t = useText(TEXT)
  const lang = useLang()
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: post, loading, error } = useFetch(`/api/posts/${id}`)
  const [problem, setProblem] = useState('')
  usePageTitle(post ? `${post.title} · ${t.title}` : t.title)

  const remove = async () => {
    if (!window.confirm(t.confirmDelete)) return
    try {
      await send('DELETE', `/api/posts/${id}`)
      navigate('/')
    } catch (failure) {
      setProblem(failure.message)
    }
  }

  return (
    <>
      <Link to="/">{t.back}</Link>
      {loading && <p className="blog__status">{t.loading}</p>}
      {error && <p className="blog__error">{t.notFound}</p>}
      {post && (
        <>
          <article className="blog__article">
            <h2>{post.title}</h2>
            <p className="blog__meta">
              <time dateTime={post.createdAt}>{new Date(post.createdAt).toLocaleDateString(lang)}</time>
            </p>
            <TagList tags={post.tags} />
            <Markdown source={post.body} />
            <div className="blog__actions">
              <Link className="blog__button blog__button--ghost" to={`/edit/${id}`}>
                {t.edit}
              </Link>
              <button type="button" className="blog__button blog__button--ghost" onClick={remove}>
                {t.remove}
              </button>
            </div>
            {problem && <p className="blog__error">{problem}</p>}
          </article>
          <Comments postId={id} />
        </>
      )}
    </>
  )
}

export default PostPage

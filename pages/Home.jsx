import { Link, useSearchParams } from 'react-router-dom'
import { useLang, useText } from '@shared/i18n.js'
import TagList from '../components/TagList.jsx'
import { TEXT } from '../text.js'
import { useFetch } from '../useFetch.js'
import { usePageTitle } from '../usePageTitle.js'

function Home() {
  const t = useText(TEXT)
  const lang = useLang()
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const tag = params.get('tag') ?? ''
  const { data, loading, error, reload } = useFetch(`/api/posts?q=${encodeURIComponent(q)}`)
  usePageTitle(t.title)

  const setParam = (name, value) => {
    const next = new URLSearchParams(params)
    if (value) next.set(name, value)
    else next.delete(name)
    setParams(next, { replace: true })
  }

  // Newest first, and only the posts with the chosen tag.
  const posts = (data ?? [])
    .filter((post) => !tag || post.tags?.includes(tag))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  return (
    <>
      <input
        className="blog__input"
        type="search"
        value={q}
        placeholder={t.searchPlaceholder}
        aria-label={t.search}
        onChange={(event) => setParam('q', event.target.value)}
      />
      {tag && (
        <p className="blog__meta">
          {t.tagFilter(tag)}{' '}
          <button type="button" className="blog__button blog__button--ghost" onClick={() => setParam('tag', '')}>
            {t.clearFilter}
          </button>
        </p>
      )}
      {loading && <p className="blog__status">{t.loading}</p>}
      {error && (
        <p className="blog__error">
          {error}{' '}
          <button type="button" className="blog__button blog__button--ghost" onClick={reload}>
            {t.retry}
          </button>
        </p>
      )}
      {data && posts.length === 0 && <p className="blog__status">{t.noPosts}</p>}
      <ul className="blog__list">
        {posts.map((post) => (
          <li key={post.id} className="blog__card">
            <h2>
              <Link to={`/post/${post.id}`}>{post.title}</Link>
            </h2>
            <p className="blog__meta">
              <time dateTime={post.createdAt}>{new Date(post.createdAt).toLocaleDateString(lang)}</time>
            </p>
            <TagList tags={post.tags} />
          </li>
        ))}
      </ul>
    </>
  )
}

export default Home

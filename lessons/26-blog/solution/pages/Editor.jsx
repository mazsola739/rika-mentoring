import { useParams } from 'react-router-dom'
import { useText } from '@shared/i18n.js'
import PostForm from '../components/PostForm.jsx'
import { TEXT } from '../text.js'
import { useFetch } from '../useFetch.js'
import { usePageTitle } from '../usePageTitle.js'

// /new shows an empty form; /edit/:id first loads the post, then shows the form filled in.
function Editor() {
  const t = useText(TEXT)
  const { id } = useParams()
  const { data: post, loading, error, reload } = useFetch(id ? `/api/posts/${id}` : null)
  usePageTitle(id ? t.editorEdit : t.editorNew)

  if (loading) return <p className="blog__status">{t.loading}</p>
  if (error) {
    return (
      <p className="blog__error">
        {t.notFound}{' '}
        <button type="button" className="blog__button blog__button--ghost" onClick={reload}>
          {t.retry}
        </button>
      </p>
    )
  }
  return <PostForm key={id ?? 'new'} initial={post} />
}

export default Editor

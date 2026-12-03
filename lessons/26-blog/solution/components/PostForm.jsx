import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useText } from '@shared/i18n.js'
import { send } from '../api.js'
import { TEXT } from '../text.js'
import Markdown from './Markdown.jsx'

// A form for a new post (initial is null) or for changing an existing one.
function PostForm({ initial }) {
  const t = useText(TEXT)
  const navigate = useNavigate()
  const [title, setTitle] = useState(initial?.title ?? '')
  const [tags, setTags] = useState(initial?.tags?.join(', ') ?? '')
  const [body, setBody] = useState(initial?.body ?? '')
  const [saving, setSaving] = useState(false)
  const [problem, setProblem] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    if (title.trim() === '' || body.trim() === '') return setProblem(t.needTitle)
    const post = {
      title: title.trim(),
      body,
      tags: tags.split(',').map((tag) => tag.trim().toLowerCase()).filter(Boolean),
    }
    setSaving(true)
    try {
      const saved = initial ? await send('PATCH', `/api/posts/${initial.id}`, post) : await send('POST', '/api/posts', post)
      navigate(`/post/${saved.id}`)
    } catch (error) {
      setProblem(t.savingFailed + error.message)
      setSaving(false)
    }
  }

  return (
    <div className="blog__editor">
      <form className="blog__form" onSubmit={submit}>
        <h2>{initial ? t.editorEdit : t.editorNew}</h2>
        <label className="blog__field">
          {t.postTitle}
          <input className="blog__input" value={title} onChange={(event) => setTitle(event.target.value)} />
        </label>
        <label className="blog__field">
          {t.postTags}
          <input className="blog__input" value={tags} onChange={(event) => setTags(event.target.value)} />
        </label>
        <label className="blog__field">
          {t.postBody}
          <textarea className="blog__input" rows={14} value={body} onChange={(event) => setBody(event.target.value)} />
        </label>
        {problem && <p className="blog__error">{problem}</p>}
        <div className="blog__actions">
          <button type="submit" className="blog__button" disabled={saving}>
            {saving ? t.saving : t.save}
          </button>
          <Link className="blog__button blog__button--ghost" to={initial ? `/post/${initial.id}` : '/'}>
            {t.cancel}
          </Link>
        </div>
      </form>
      <section className="blog__preview" aria-label={t.preview}>
        <h2>{title || t.preview}</h2>
        {body.trim() ? <Markdown source={body} /> : <p className="blog__status">{t.emptyPreview}</p>}
      </section>
    </div>
  )
}

export default PostForm

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useText } from '@shared/i18n.js'
import { createPost } from '../api.js'
import { TEXT } from '../text.js'

const COMMUNITIES = ['gardening', 'baking', 'retro-games', 'stargazing', 'bikes']

const NewPost = () => {
  const t = useText(TEXT)
  const navigate = useNavigate()
  const [form, setForm] = useState({ title: '', body: '', community: COMMUNITIES[0] })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const change = (name) => (event) => setForm({ ...form, [name]: event.target.value })

  const submit = async (event) => {
    event.preventDefault()
    if (!form.title.trim()) {
      setError(t.needTitle)
      return
    }
    setBusy(true)
    setError('')
    try {
      const post = await createPost(form)
      navigate(`/post/${post.id}`)
    } catch (failure) {
      setError(failure.message)
      setBusy(false)
    }
  }

  return (
    <form className="fd__form" onSubmit={submit}>
      <h2>{t.newPost}</h2>
      <select className="fd__input" value={form.community} onChange={change('community')} aria-label={t.community}>
        {COMMUNITIES.map((name) => (
          <option key={name} value={name}>
            c/{name}
          </option>
        ))}
      </select>
      <input className="fd__input" value={form.title} onChange={change('title')} placeholder={t.postTitle} aria-label={t.postTitle} />
      <textarea className="fd__input" rows={5} value={form.body} onChange={change('body')} placeholder={t.postBody} aria-label={t.postBody} />
      {error && (
        <p className="fd__error" role="alert">
          {error}
        </p>
      )}
      <div className="fd__row">
        <button type="submit" className="fd__button" disabled={busy}>
          {t.publish}
        </button>
        <Link to="/" className="fd__button fd__button--ghost">
          {t.cancel}
        </Link>
      </div>
    </form>
  )
}

export default NewPost

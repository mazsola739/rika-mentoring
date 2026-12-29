import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useLang, useText } from '@shared/i18n.js'
import Comment from '../components/Comment.jsx'
import CommentForm from '../components/CommentForm.jsx'
import VoteBox from '../components/VoteBox.jsx'
import { addComment, getPost, votePost } from '../api.js'
import { TEXT } from '../text.js'
import { timeAgo } from '../timeAgo.js'
import { applyVote } from '../votes.js'

const PostPage = () => {
  const t = useText(TEXT)
  const lang = useLang()
  const { id } = useParams()
  const [post, setPost] = useState(null)
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0)

  useEffect(() => {
    let ignore = false
    getPost(id)
      .then((data) => !ignore && setPost(data))
      .catch((failure) => !ignore && setError(failure.message))
    return () => {
      ignore = true
    }
  }, [id, reload])

  const vote = async (current, value) => {
    const next = applyVote(current, value) // the copy keeps the comments and changes the score
    setPost(next)
    try {
      await votePost(current.id, next.myVote)
    } catch {
      setPost(current)
    }
  }

  // Send the comment, then load the post again so the new comment appears in its place in the tree.
  const reply = async (parent, text) => {
    await addComment(id, { parent, text })
    setReload((count) => count + 1)
  }

  if (error) {
    return (
      <p className="fd__error">
        {t.notFound} <Link to="/">{t.back}</Link>
      </p>
    )
  }
  if (!post) return <p className="fd__muted">{t.loading}</p>

  return (
    <>
      <Link to="/">← {t.back}</Link>
      <article className="fd__post">
        <VoteBox post={post} onVote={vote} />
        <div className="fd__body">
          <span className="fd__meta">
            c/{post.community} · {post.author} · {timeAgo(post.createdAt, lang)}
          </span>
          <h2 className="fd__post-title">{post.title}</h2>
          {post.body && <p className="fd__text">{post.body}</p>}
        </div>
      </article>
      <CommentForm label={t.writeComment} onSubmit={(text) => reply(null, text)} />
      <h3>
        {t.commentsTitle} ({post.commentCount})
      </h3>
      {post.comments.length === 0 && <p className="fd__muted">{t.noComments}</p>}
      {post.comments.map((comment) => (
        <Comment key={comment.id} comment={comment} onReply={reply} />
      ))}
    </>
  )
}

export default PostPage

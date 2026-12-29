import { Link } from 'react-router-dom'
import { useLang, useText } from '@shared/i18n.js'
import { TEXT } from '../text.js'
import { timeAgo } from '../timeAgo.js'
import VoteBox from './VoteBox.jsx'

const PostCard = ({ post, onVote }) => {
  const t = useText(TEXT)
  const lang = useLang()

  return (
    <li className="fd__post">
      <VoteBox post={post} onVote={onVote} />
      <div className="fd__body">
        <span className="fd__meta">
          c/{post.community} · {post.author} · {timeAgo(post.createdAt, lang)}
        </span>
        <h2 className="fd__post-title">
          <Link to={`/post/${post.id}`}>{post.title}</Link>
        </h2>
        {post.body && <p className="fd__text">{post.body}</p>}
        <Link to={`/post/${post.id}`} className="fd__link">
          {post.commentCount} {t.comments}
        </Link>
      </div>
    </li>
  )
}

export default PostCard

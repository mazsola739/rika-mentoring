import { useText } from '@shared/i18n.js'
import { TEXT } from '../text.js'

const VoteBox = ({ post, onVote }) => {
  const t = useText(TEXT)

  return (
    <div className="fd__votes">
      <button type="button" className={post.myVote === 1 ? 'fd__vote is-up' : 'fd__vote'} aria-pressed={post.myVote === 1} aria-label={t.upvote} onClick={() => onVote(post, 1)}>
        ▲
      </button>
      <span className="fd__score" aria-live="polite">
        {post.score}
      </span>
      <button type="button" className={post.myVote === -1 ? 'fd__vote is-down' : 'fd__vote'} aria-pressed={post.myVote === -1} aria-label={t.downvote} onClick={() => onVote(post, -1)}>
        ▼
      </button>
    </div>
  )
}

export default VoteBox

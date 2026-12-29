import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import PostCard from '../components/PostCard.jsx'
import { votePost } from '../api.js'
import { TEXT } from '../text.js'
import { useFeed } from '../useFeed.js'
import { useSentinel } from '../useSentinel.js'
import { applyVote } from '../votes.js'

// The list for one sort order. The page gives it a `key`, so a new sort starts a fresh list at page 1.
const FeedList = ({ sort }) => {
  const t = useText(TEXT)
  const { posts, loading, error, hasMore, loadMore, retry, replacePost } = useFeed(sort)
  const [voteError, setVoteError] = useState('')
  const sentinel = useSentinel(loadMore, hasMore && !loading && !error)

  // Optimistic update: the screen changes at once, and is put back if the server says no.
  const vote = async (post, value) => {
    const next = applyVote(post, value)
    setVoteError('')
    replacePost(next)
    try {
      await votePost(post.id, next.myVote)
    } catch {
      replacePost(post)
      setVoteError(t.voteFailed)
    }
  }

  return (
    <>
      {voteError && (
        <p className="fd__error" role="alert">
          {voteError}
        </p>
      )}
      <ul className="fd__list">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} onVote={vote} />
        ))}
      </ul>
      {loading && <p className="fd__muted">{t.loading}</p>}
      {error && (
        <p className="fd__error" role="alert">
          {error}{' '}
          <button type="button" className="fd__link" onClick={retry}>
            {t.retry}
          </button>
        </p>
      )}
      {hasMore && <div ref={sentinel} aria-hidden="true" />}
      {!hasMore && !loading && !error && <p className="fd__muted">{t.end}</p>}
    </>
  )
}

const Feed = () => {
  const t = useText(TEXT)
  const [sort, setSort] = useState('new')

  return (
    <>
      <div className="fd__tabs">
        {Object.keys(t.sorts).map((key) => (
          <button key={key} type="button" className="fd__tab" aria-pressed={sort === key} onClick={() => setSort(key)}>
            {t.sorts[key]}
          </button>
        ))}
      </div>
      <FeedList key={sort} sort={sort} />
    </>
  )
}

export default Feed

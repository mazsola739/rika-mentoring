import { useCallback, useEffect, useState } from 'react'
import { getPosts } from './api.js'

// Loads the feed one page at a time. `loadMore` asks for the next page; the pages pile up in `posts`.
export const useFeed = (sort) => {
  const [feed, setFeed] = useState({ posts: [], totalPages: 1 })
  const [wanted, setWanted] = useState(1) // the page we want to have loaded
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let ignore = false // set when the sort changed (or the page was left) before the answer came back
    setLoading(true)
    setError('')
    getPosts(sort, wanted)
      .then((data) => {
        if (ignore) return
        setFeed((old) => ({ posts: wanted === 1 ? data.results : [...old.posts, ...data.results], totalPages: data.totalPages }))
        setLoading(false)
      })
      .catch((failure) => {
        if (ignore) return
        setError(failure.message)
        setLoading(false)
      })
    return () => {
      ignore = true
    }
  }, [sort, wanted, attempt])

  const loadMore = useCallback(() => setWanted((page) => page + 1), [])
  const retry = useCallback(() => setAttempt((count) => count + 1), [])
  // Put one changed post (a new score, say) back into the list.
  const replacePost = useCallback((post) => setFeed((old) => ({ ...old, posts: old.posts.map((item) => (item.id === post.id ? post : item)) })), [])

  return { posts: feed.posts, loading, error, hasMore: wanted < feed.totalPages, loadMore, retry, replacePost }
}

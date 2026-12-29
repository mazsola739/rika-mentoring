# What we build

A feed like the ones on community sites: posts with **up and down votes** that react instantly, sorting by newest or top, a page for each post with **threaded comments** (a comment can have replies, which have replies, as deep as people go), a form for new posts, and a list that keeps loading as you scroll. The new ideas: a **recursive component** (a comment that draws its own replies), **optimistic updates** (change the screen first, ask the server second, and undo if it refuses), and **infinite scroll** with an `IntersectionObserver`.

The "server" is the course's pretend one (`src/fakeApi.js`): 80 made-up posts with comment trees, generated in your browser, and it remembers your votes, posts and comments in `localStorage`.

:::levels
- A list of posts from the server, with up and down votes. | about 1.5 hours
- Sorting, a page per post with comments, writing posts and comments. | about 2.5 hours
- Nested replies of any depth, and infinite scroll. | about 2.5 hours
:::

**Helpful to know** (recommended, not required): fetching with `useEffect`, routing and custom hooks.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 46-feed/start https://github.com/mazsola739/rika-mentoring.git feed
cd feed
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `feed` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows "Community feed". `src/App.css` is ready (class names `fd`, `fd__post`, `fd__vote`, `fd__comment`, …). `src/fakeApi.js` is the pretend server (its addresses are listed at the top; this lesson uses `/api/feed`), and `src/timeAgo.js` turns a date into "3 hours ago". `react-router-dom` is installed.
:::

### Talking to the server

The code here writes functions as [[arrow function|arrow functions]]: `const Name = () => { … }` does the same as `function Name() { … }`, and a body that is a single expression is returned without `return`.

The pretend server answers like a real one, so we wrap it once and give each question a name. A failed answer (`ok` is `false`) becomes a thrown error that carries the server's own message. Make `src/api.js`:

```js file=src/api.js
import { fakeFetch } from './fakeApi.js'

// Like fetch, but a failed answer becomes a thrown error that carries the server's message.
const request = async (path, options) => {
  const response = await fakeFetch(path, options && { ...options, body: JSON.stringify(options.body) })
  const data = await response.json()
  if (!response.ok) throw new Error(data.message)
  return data
}

export const getPosts = (sort, page) => request(`/api/feed?sort=${sort}&page=${page}`)
export const getPost = (id) => request(`/api/feed/${id}`)
export const votePost = (id, vote) => request(`/api/feed/${id}`, { method: 'PATCH', body: { vote } })
export const createPost = (post) => request('/api/feed', { method: 'POST', body: post })
export const addComment = (id, comment) => request(`/api/feed/${id}/comments`, { method: 'POST', body: comment })
```

The rest of the app only knows `getPosts`, `votePost` and friends. When you move to a real server, only this file changes. A post from `getPosts` looks like this: `{ id, title, body, author, community, createdAt, score, myVote, commentCount }`, where `myVote` is `1`, `-1` or `0` (what *you* voted).

### A post card

Two components. The vote buttons come first, because the post page will need them too. `src/components/VoteBox.jsx`:

```jsx file=src/components/VoteBox.jsx
const VoteBox = ({ post, onVote }) => (
  <div className="fd__votes">
    <button type="button" className={post.myVote === 1 ? 'fd__vote is-up' : 'fd__vote'} aria-pressed={post.myVote === 1} aria-label="Upvote" onClick={() => onVote(post, 1)}>
      ▲
    </button>
    <span className="fd__score" aria-live="polite">
      {post.score}
    </span>
    <button type="button" className={post.myVote === -1 ? 'fd__vote is-down' : 'fd__vote'} aria-pressed={post.myVote === -1} aria-label="Downvote" onClick={() => onVote(post, -1)}>
      ▼
    </button>
  </div>
)

export default VoteBox
```

`aria-pressed` tells a screen reader which button is on, and `aria-live="polite"` makes it announce the score when it changes. The component shows the vote but does not decide anything: it calls `onVote(post, value)` and lets the parent handle it. Then `src/components/PostCard.jsx`:

In `PostCard`, `post` and `onVote` are [[props]]: the inputs a component gets from its parent.

```jsx file=src/components/PostCard.jsx
import { timeAgo } from '../timeAgo.js'
import VoteBox from './VoteBox.jsx'

const PostCard = ({ post, onVote }) => (
  <li className="fd__post">
    <VoteBox post={post} onVote={onVote} />
    <div className="fd__body">
      <span className="fd__meta">
        c/{post.community} · {post.author} · {timeAgo(post.createdAt)}
      </span>
      <h2 className="fd__post-title">{post.title}</h2>
      {post.body && <p className="fd__text">{post.body}</p>}
      <span className="fd__link">{post.commentCount} comments</span>
    </div>
  </li>
)

export default PostCard
```

### Loading the feed

In `App.jsx` a first, simple `Feed`: ask for page 1 when the page opens, and show the three states every server call has: loading, failed, done. `useState` keeps a value and draws the component again when it changes; `useEffect` runs code after the screen is drawn (with `[]`, only once). The `ignore` flag is a guard: if the component goes away before the answer arrives, the answer is dropped.

```jsx file=src/App.jsx
import { useEffect, useState } from 'react'
import './App.css'
import PostCard from './components/PostCard.jsx'
import { getPosts } from './api.js'

const Feed = () => {
  const [posts, setPosts] = useState([])
  const [status, setStatus] = useState('loading') // loading | ready | error

  useEffect(() => {
    let ignore = false
    getPosts('new', 1)
      .then((data) => {
        if (ignore) return
        setPosts(data.results)
        setStatus('ready')
      })
      .catch(() => !ignore && setStatus('error'))
    return () => {
      ignore = true
    }
  }, [])

  if (status === 'loading') return <p className="fd__muted">Loading…</p>
  if (status === 'error') return <p className="fd__error">The feed could not be loaded.</p>

  return (
    <ul className="fd__list">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} onVote={() => {}} />
      ))}
    </ul>
  )
}

const App = () => {
  return (
    <main className="fd">
      <h1 className="fd__title">Community feed</h1>
      <Feed />
    </main>
  )
}

export default App
```

:::check Check
"Loading…" for a moment, then ten posts, newest first, each with a score, an author and "3 hours ago". The vote buttons do nothing yet.
:::

### Voting, instantly

When you press ▲ the number must change **at once**: waiting for the server would make the feed feel sluggish. This is an **optimistic update**: change the screen first, send the request second, and if the server refuses, put things back. The change itself is a small pure function. Make `src/votes.js`:

```js file=src/votes.js
// A vote is -1, 0 or 1. Voting the same way a second time takes the vote back.
export const applyVote = (post, value) => {
  const myVote = post.myVote === value ? 0 : value
  return { ...post, myVote, score: post.score - post.myVote + myVote }
}
```

The new score removes the old vote and adds the new one (`score - post.myVote + myVote`), so going from ▲ straight to ▼ moves the score by two. Use it in `Feed`:

```jsx file=src/App.jsx
import { getPosts, votePost } from './api.js'
import { applyVote } from './votes.js'

// …in Feed:
const [voteError, setVoteError] = useState('')

// Optimistic update: the screen changes at once, and is put back if the server says no.
const vote = async (post, value) => {
  const next = applyVote(post, value)
  setVoteError('')
  setPosts((list) => list.map((item) => (item.id === post.id ? next : item)))
  try {
    await votePost(post.id, next.myVote)
  } catch {
    setPosts((list) => list.map((item) => (item.id === post.id ? post : item)))
    setVoteError('The vote did not go through, so we put it back.')
  }
}

// …the return at the end of Feed becomes this (two elements side by side need a <> … </> wrapper):
return (
  <>
    {voteError && <p className="fd__error" role="alert">{voteError}</p>}
    <ul className="fd__list">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} onVote={vote} />
      ))}
    </ul>
  </>
)
```

`setPosts((list) => …)` is the function form: it works on the latest list even if two votes happen close together. To see the rollback, add `fakeApi.config({ failRate: 0.3 })` in `main.jsx` for a minute (import `fakeApi` from `./fakeApi.js`).

:::check Check
Press ▲: the arrow turns orange and the score goes up at once. Press it again: back to the start. Press ▼ after ▲: the score drops by two. Reload the page: your votes are still there (the pretend server saved them). With `failRate` on, some votes bounce back with the red message. The beginner level is done: commit (and remove the `failRate` line).
:::

:::mistake Common mistake
Waiting for the server before changing the screen: the user presses, nothing happens for half a second, and they press again, which undoes the vote. Optimistic updates are only safe when you also **undo** on failure.
:::

## Intermediate level {level=2}

### Sorting

Which posts come first is a question for the server (it knows all 80), so the sort goes into the request: `getPosts('top', 1)`. In `Feed`, the sort is state, and it is a dependency of the effect, so choosing another sort loads a new list:

```jsx file=src/App.jsx
// …in Feed:
const [sort, setSort] = useState('new')

useEffect(() => {
  let ignore = false
  setStatus('loading')
  getPosts(sort, 1)
    .then((data) => {
      if (ignore) return
      setPosts(data.results)
      setStatus('ready')
    })
    .catch(() => !ignore && setStatus('error'))
  return () => {
    ignore = true
  }
}, [sort])
```

The new `useEffect` replaces the old one. The loading and error messages now sit **under** the tabs, so the tabs stay visible. Replace the two early `return`s of `Feed` and the `return` at the end with this:

```jsx file=src/App.jsx
return (
  <>
    <div className="fd__tabs">
      {['new', 'top'].map((key) => (
        <button key={key} type="button" className="fd__tab" aria-pressed={sort === key} onClick={() => setSort(key)}>
          {key === 'new' ? 'Newest' : 'Top'}
        </button>
      ))}
    </div>
    {voteError && <p className="fd__error" role="alert">{voteError}</p>}
    {status === 'loading' && <p className="fd__muted">Loading…</p>}
    {status === 'error' && <p className="fd__error">The feed could not be loaded.</p>}
    {status === 'ready' && (
      <ul className="fd__list">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} onVote={vote} />
        ))}
      </ul>
    )}
  </>
)
```

:::check Check
"Top" shows the highest scores first, "Newest" the most recent. Switch quickly back and forth: the list always matches the pressed tab, thanks to `ignore`. A vote on a post in "Top" and then a switch to "Newest": the score is the same there.
:::

### Pages: the feed and a post

A post needs its own page, so we add a **router**: it shows one component per address (`HashRouter` writes the address after a `#`), `Link` changes it without a reload, and `useParams` reads the `:id` part. In `App.jsx`, `Feed` moves to `src/pages/Feed.jsx` (with its imports) and `App` becomes the router.

The whole `src/pages/Feed.jsx` (note the `../` in the import paths):

```jsx file=src/pages/Feed.jsx
import { useEffect, useState } from 'react'
import PostCard from '../components/PostCard.jsx'
import { getPosts, votePost } from '../api.js'
import { applyVote } from '../votes.js'

const Feed = () => {
  const [posts, setPosts] = useState([])
  const [status, setStatus] = useState('loading') // loading | ready | error
  const [voteError, setVoteError] = useState('')
  const [sort, setSort] = useState('new')

  useEffect(() => {
    let ignore = false
    setStatus('loading')
    getPosts(sort, 1)
      .then((data) => {
        if (ignore) return
        setPosts(data.results)
        setStatus('ready')
      })
      .catch(() => !ignore && setStatus('error'))
    return () => {
      ignore = true
    }
  }, [sort])

  // Optimistic update: the screen changes at once, and is put back if the server says no.
  const vote = async (post, value) => {
    const next = applyVote(post, value)
    setVoteError('')
    setPosts((list) => list.map((item) => (item.id === post.id ? next : item)))
    try {
      await votePost(post.id, next.myVote)
    } catch {
      setPosts((list) => list.map((item) => (item.id === post.id ? post : item)))
      setVoteError('The vote did not go through, so we put it back.')
    }
  }

  return (
    <>
      <div className="fd__tabs">
        {['new', 'top'].map((key) => (
          <button key={key} type="button" className="fd__tab" aria-pressed={sort === key} onClick={() => setSort(key)}>
            {key === 'new' ? 'Newest' : 'Top'}
          </button>
        ))}
      </div>
      {voteError && <p className="fd__error" role="alert">{voteError}</p>}
      {status === 'loading' && <p className="fd__muted">Loading…</p>}
      {status === 'error' && <p className="fd__error">The feed could not be loaded.</p>}
      {status === 'ready' && (
        <ul className="fd__list">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} onVote={vote} />
          ))}
        </ul>
      )}
    </>
  )
}

export default Feed
```

And the new `src/App.jsx`:

```jsx file=src/App.jsx
import { HashRouter, Link, Route, Routes } from 'react-router-dom'
import './App.css'
import Feed from './pages/Feed.jsx'
import PostPage from './pages/PostPage.jsx'

const App = () => {
  return (
    <HashRouter>
      <main className="fd">
        <header className="fd__head">
          <h1 className="fd__title">
            <Link to="/">Community feed</Link>
          </h1>
        </header>
        <Routes>
          <Route path="/" element={<Feed />} />
          <Route path="/post/:id" element={<PostPage />} />
        </Routes>
      </main>
    </HashRouter>
  )
}

export default App
```

In `PostCard`, import `Link` from `react-router-dom` and make the title (inside the `<h2>`) and the comment count links: a `Link` whose `to` is the text `/post/` followed by the post's id.

```jsx file=src/components/PostCard.jsx
import { Link } from 'react-router-dom'

// …in place of the title and the comment count:
<h2 className="fd__post-title">
  <Link to={`/post/${post.id}`}>{post.title}</Link>
</h2>
<Link to={`/post/${post.id}`} className="fd__link">
  {post.commentCount} comments
</Link>
```

Now `src/pages/PostPage.jsx`. It loads one post (which comes with its `comments`), shows it with the same `VoteBox`, and lists the top-level comments. A comment is `{ id, author, text, createdAt, replies }`; for now we show only the first level and leave the replies for later:

```jsx file=src/pages/PostPage.jsx
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import VoteBox from '../components/VoteBox.jsx'
import { getPost, votePost } from '../api.js'
import { timeAgo } from '../timeAgo.js'
import { applyVote } from '../votes.js'

const PostPage = () => {
  const { id } = useParams()
  const [post, setPost] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let ignore = false
    getPost(id)
      .then((data) => !ignore && setPost(data))
      .catch((failure) => !ignore && setError(failure.message))
    return () => {
      ignore = true
    }
  }, [id])

  const vote = async (current, value) => {
    const next = applyVote(current, value) // the copy keeps the comments and changes the score
    setPost(next)
    try {
      await votePost(current.id, next.myVote)
    } catch {
      setPost(current)
    }
  }

  if (error) {
    return (
      <p className="fd__error">
        There is no such post. <Link to="/">Back to the feed</Link>
      </p>
    )
  }
  if (!post) return <p className="fd__muted">Loading…</p>

  return (
    <>
      <Link to="/">← Back to the feed</Link>
      <article className="fd__post">
        <VoteBox post={post} onVote={vote} />
        <div className="fd__body">
          <span className="fd__meta">
            c/{post.community} · {post.author} · {timeAgo(post.createdAt)}
          </span>
          <h2 className="fd__post-title">{post.title}</h2>
          {post.body && <p className="fd__text">{post.body}</p>}
        </div>
      </article>
      <h3>Comments ({post.commentCount})</h3>
      {post.comments.length === 0 && <p className="fd__muted">No comments yet. Be the first!</p>}
      {post.comments.map((comment) => (
        <div key={comment.id} className="fd__comment">
          <div className="fd__meta">
            {comment.author} · {timeAgo(comment.createdAt)}
          </div>
          <p className="fd__text">{comment.text}</p>
        </div>
      ))}
    </>
  )
}

export default PostPage
```

:::check Check
Click a post title: the post page opens with the comments under it. Vote there, go back: the score in the feed is the same (the pretend server remembered it, and the feed asks again when it opens). The comment count in the heading includes replies, though only first-level comments are listed: we fix that in the advanced level. A wrong address (`#/post/zzz`) shows the message.
:::

### Writing posts and comments

A comment form is reused three times (a top-level comment, a reply, later), so it is a component of its own. It sends its text to whatever `onSubmit` function it is given and shows the error if there is one. `src/components/CommentForm.jsx`:

```jsx file=src/components/CommentForm.jsx
import { useState } from 'react'

// A small form that sends its text to `onSubmit` (an async function) and shows what went wrong.
const CommentForm = ({ onSubmit, onCancel, label }) => {
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    if (!text.trim()) return
    setBusy(true)
    setError('')
    try {
      await onSubmit(text.trim())
      setText('')
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="fd__form" onSubmit={submit}>
      <textarea className="fd__input" rows={3} value={text} onChange={(event) => setText(event.target.value)} aria-label={label} placeholder={label} />
      {error && <p className="fd__error">{error}</p>}
      <div className="fd__row">
        <button type="submit" className="fd__button" disabled={busy || !text.trim()}>
          Send
        </button>
        {onCancel && (
          <button type="button" className="fd__button fd__button--ghost" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}

export default CommentForm
```

The form does not know what a comment is: it only hands up a string. In `PostPage` the parent decides what to do with it: send it to the server, then load the post again so the new comment shows up where it belongs. The reload counter is a dependency of the loading effect (the new `api.js` import replaces the old one):

```jsx file=src/pages/PostPage.jsx
import CommentForm from '../components/CommentForm.jsx'
import { addComment, getPost, votePost } from '../api.js'

// …in PostPage:
const [reload, setReload] = useState(0)
// …and the effect's dependencies become [id, reload]

// Send the comment, then load the post again so the new comment appears in its place in the tree.
const reply = async (parent, text) => {
  await addComment(id, { parent, text })
  setReload((count) => count + 1)
}

// …above the "Comments" heading:
<CommentForm label="Write a comment" onSubmit={(text) => reply(null, text)} />
```

`parent` is the id of the comment you answer, or `null` for a comment on the post itself. Now writing a post, `src/pages/NewPost.jsx`: a form with a community, a title and a text. After the server accepts it we go to the new post's page:

```jsx file=src/pages/NewPost.jsx
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { createPost } from '../api.js'

const COMMUNITIES = ['gardening', 'baking', 'retro-games', 'stargazing', 'bikes']

const NewPost = () => {
  const navigate = useNavigate()
  const [form, setForm] = useState({ title: '', body: '', community: COMMUNITIES[0] })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const change = (name) => (event) => setForm({ ...form, [name]: event.target.value })

  const submit = async (event) => {
    event.preventDefault()
    if (!form.title.trim()) {
      setError('Give your post a title.')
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
      <h2>New post</h2>
      <select className="fd__input" value={form.community} onChange={change('community')} aria-label="Community">
        {COMMUNITIES.map((name) => (
          <option key={name} value={name}>
            c/{name}
          </option>
        ))}
      </select>
      <input className="fd__input" value={form.title} onChange={change('title')} placeholder="Title" aria-label="Title" />
      <textarea className="fd__input" rows={5} value={form.body} onChange={change('body')} placeholder="Text" aria-label="Text" />
      {error && (
        <p className="fd__error" role="alert">
          {error}
        </p>
      )}
      <div className="fd__row">
        <button type="submit" className="fd__button" disabled={busy}>
          Publish
        </button>
        <Link to="/" className="fd__button fd__button--ghost">
          Cancel
        </Link>
      </div>
    </form>
  )
}

export default NewPost
```

Now that the page exists, wire it into `App.jsx`:

```jsx file=src/App.jsx
import NewPost from './pages/NewPost.jsx'

// …in the header, after </h1>:
<Link to="/new" className="fd__button">
  New post
</Link>

// …inside Routes:
<Route path="/new" element={<NewPost />} />
```

`change('title')` returns the `onChange` function for one field, so the three fields share one handler. `navigate(...)` is how code (not a click on a link) changes the page.

:::check Check
"New post": publish without a title and the message appears. Fill it in and publish: you land on your post, with 0 comments. Go back to the feed: it is the first post in "Newest". Write a comment: it appears under the post and the count goes to 1. The intermediate level is done: commit.
:::

## Advanced level {level=3}

### Replies of any depth: a recursive component

So far the replies are ignored. A reply is just a comment, and it can have replies of its own, so one component can draw them all: **a component that renders itself**. This is **recursion**, the same idea as a function that calls itself, and it ends when a comment has no replies left. `src/components/Comment.jsx`:

```jsx file=src/components/Comment.jsx
import { useState } from 'react'
import { timeAgo } from '../timeAgo.js'
import CommentForm from './CommentForm.jsx'

// A recursive component: a comment shows its replies by rendering Comment again, as deep as the tree goes.
const Comment = ({ comment, onReply }) => {
  const [replying, setReplying] = useState(false)
  const [collapsed, setCollapsed] = useState(false)

  const reply = async (text) => {
    await onReply(comment.id, text)
    setReplying(false)
  }

  return (
    <div className="fd__comment">
      <div className="fd__meta">
        <button type="button" className="fd__link" aria-expanded={!collapsed} aria-label={collapsed ? 'Expand' : 'Collapse'} onClick={() => setCollapsed(!collapsed)}>
          {collapsed ? '[+]' : '[–]'}
        </button>{' '}
        {comment.author} · {timeAgo(comment.createdAt)}
      </div>
      {!collapsed && (
        <>
          <p className="fd__text">{comment.text}</p>
          <div className="fd__actions">
            <button type="button" className="fd__link" onClick={() => setReplying(!replying)}>
              Reply
            </button>
          </div>
          {replying && <CommentForm label="Reply" onSubmit={reply} onCancel={() => setReplying(false)} />}
          {comment.replies.map((child) => (
            <Comment key={child.id} comment={child} onReply={onReply} />
          ))}
        </>
      )}
    </div>
  )
}

export default Comment
```

Every comment has its **own** `replying` and `collapsed` state, because every `<Comment />` is its own instance. That is why you can fold one branch and answer another at the same time. The CSS draws the nesting: `.fd__comment .fd__comment` indents a comment that sits inside another one. In `PostPage` replace the first-level `div`s with the component (`import Comment from '../components/Comment.jsx'`):

```jsx file=src/pages/PostPage.jsx
{post.comments.map((comment) => (
  <Comment key={comment.id} comment={comment} onReply={reply} />
))}
```

`reply` was already written to take `(parent, text)`, so the same function serves the top-level form and every nested reply form.

:::check Check
Open a post with several comments: the replies sit inside their parents, indented with a line, some three or four levels deep. Press `[–]` on a comment: it and all its replies fold; `[+]` opens them. Press "Reply" on a deep reply, write something and send: it appears right under the comment you answered, not at the bottom. The count in the heading went up by one.
:::

:::mistake Common mistake
A recursive component without an end. Here the end is `comment.replies.map(...)` on an empty list: no children, no more rendering. If your data could loop back on itself (a comment that is its own ancestor), the page would never finish drawing.
:::

### Infinite scroll

A [[custom hook]] is a function of your own whose name starts with `use` and that uses other hooks. `useRef`, used in the second one below, gives a box that keeps a value between renders without drawing anything again.

The feed has 8 pages. Instead of page buttons, we load the next page when the end of the list scrolls into view. Two pieces: a hook that loads pages, and a hook that notices the end. First `src/useFeed.js`. It does what the effect in `Feed` did, but for a **page number** that grows, and it appends:

```jsx file=src/useFeed.js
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
```

Page 1 *replaces* the list, the other pages are *added* to it. `useCallback` keeps the same function between renders, which the next hook needs. `retry` changes `attempt`, a dependency, so the effect runs again after an error. The second hook, `src/useSentinel.js`, watches an element with the browser's `IntersectionObserver`, which tells you when something enters the screen:

```js file=src/useSentinel.js
import { useEffect, useRef } from 'react'

// Calls `onVisible` whenever the element that gets the returned ref scrolls into view (or near it).
export const useSentinel = (onVisible, enabled) => {
  const ref = useRef(null)

  useEffect(() => {
    if (!enabled || !ref.current) return
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && onVisible(), { rootMargin: '200px' })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [enabled, onVisible])

  return ref
}
```

The returned [[ref]] goes on an empty `<div>` at the end of the list, the **sentinel**. `rootMargin: '200px'` starts loading 200 pixels before it is visible, so the next page is usually there before you get to it. `enabled` is `false` while loading or at the end, so there is no double loading. The cleanup disconnects the observer: without it every render would leave one watching.

Now `Feed` becomes two components. A new sort must start again at page 1 with an empty list, and the simplest way to reset a component's state is to give it a different **`key`**: a new key is a new component. In `src/pages/Feed.jsx`:

```jsx file=src/pages/Feed.jsx
import { useState } from 'react'
import PostCard from '../components/PostCard.jsx'
import { votePost } from '../api.js'
import { useFeed } from '../useFeed.js'
import { useSentinel } from '../useSentinel.js'
import { applyVote } from '../votes.js'

// The list for one sort order. The page gives it a `key`, so a new sort starts a fresh list at page 1.
const FeedList = ({ sort }) => {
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
      setVoteError('The vote did not go through, so we put it back.')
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
      {loading && <p className="fd__muted">Loading…</p>}
      {error && (
        <p className="fd__error" role="alert">
          {error}{' '}
          <button type="button" className="fd__link" onClick={retry}>
            Try again
          </button>
        </p>
      )}
      {hasMore && <div ref={sentinel} aria-hidden="true" />}
      {!hasMore && !loading && !error && <p className="fd__muted">That is all, there are no more posts.</p>}
    </>
  )
}

const Feed = () => {
  const [sort, setSort] = useState('new')

  return (
    <>
      <div className="fd__tabs">
        {['new', 'top'].map((key) => (
          <button key={key} type="button" className="fd__tab" aria-pressed={sort === key} onClick={() => setSort(key)}>
            {key === 'new' ? 'Newest' : 'Top'}
          </button>
        ))}
      </div>
      <FeedList key={sort} sort={sort} />
    </>
  )
}

export default Feed
```

:::check Check
Scroll the feed down: when you near the end, "Loading…" flashes and ten more posts appear, again and again, until the message "That is all, there are no more posts." appears after 80 posts. Switch to "Top" while far down: the list starts again at the top of the new order. Vote on a post from page 3: it works as before. Turn `failRate` on for a moment (`fakeApi.config({ failRate: 0.5 })`): a page that fails shows the error with "Try again", and pressing it loads the page. The lesson is done: commit.
:::

:::mistake Common mistake
Loading the next page again while the previous one is still loading: you get duplicate posts and React complains about duplicate `key`s. That is why `enabled` in the sentinel is `hasMore && !loading && !error`.
:::

:::try Try it
Add a vote on comments (a `vote` field and a PATCH route would be the server's part; `applyVote` already works on any `{ myVote, score }`), or a "Hot" sort that mixes score and age. Communities (`c/baking`) could be filters in the address (`#/c/baking`) with a `useParams` in the feed. A login, so that posts have real authors, would need a real server.
:::

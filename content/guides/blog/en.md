# What we build

A small blog with everything a blog needs: a **list of posts**, a page for each post, and a way to **write, edit and delete** them. The posts are written in **Markdown** (a way of writing `**bold**`, lists and headings as plain text), and the app turns it
into real headings and lists, with a live preview while you type. On top: tags, a search box, comments and a proper title in the browser tab for every page.

Here the data is something you **create**, not only read. The pretend server of the course keeps *your own collections*: `GET`, `POST`, `PATCH` and `DELETE` on `/api/posts`
work, and what you save survives a refresh. The calls look exactly like a real back end's, so the app would not change much when a real one comes (the last box of the lesson says what would).

:::levels
- A list of posts and a page for each, with routing. | about 2 hours
- Write a new post, edit and delete one, and show the Markdown as real headings and lists. | about 3 hours
- Tags, search, comments and a title for each page. | about 2 hours
:::

**Helpful to know beforehand** (recommended, not required): state and props, forms, `useEffect`, loading data with `useFetch` and React Router.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 26-blog/start https://github.com/mazsola739/rika-mentoring.git blog
cd blog
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `blog` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows the title "Workshop Notes". `src/App.css` is ready (classes `blog`, `blog__card`, `blog__tag`, `blog__editor`, …). `src/seed.js` gives the pretend server four posts and two comments to start with (write in
Markdown, tags as an array); `fakeApi.js` (the pretend server) and `useFetch.js` (a hook that loads data) are ready-made. `react-router-dom` is in `package.json`.
:::

### The pages

A blog has three kinds of page now, and later a fourth. Each has its own address. A **router** (`react-router-dom`) shows the right page for each one; with hash routing the address is the part after `#`:

| Address | Page |
|---|---|
| `/` | the list of posts |
| `/post/:id` | one post |
| `/new` and `/edit/:id` | the writing form (intermediate level) |

Set the router up in `src/App.jsx` with the two pages of this level (the `Home` and `PostPage` components come next). The `import './seed.js'` line is only there to run the file once: it tells the pretend server the four starting posts.

```jsx file=src/App.jsx
import { HashRouter, Link, NavLink, Route, Routes } from 'react-router-dom'
import './App.css'
import Home from './pages/Home.jsx'
import PostPage from './pages/PostPage.jsx'
import './seed.js'

function App() {
  return (
    <HashRouter>
      <main className="blog">
        <h1 className="blog__title">
          <Link to="/">Workshop Notes</Link>
        </h1>
        <nav className="blog__nav">
          <NavLink to="/" end>Posts</NavLink>
        </nav>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/post/:id" element={<PostPage />} />
        </Routes>
      </main>
    </HashRouter>
  )
}

export default App
```

### The list

`src/pages/Home.jsx` loads `/api/posts` with `useFetch` and shows a card for each, newest first (the date is an ISO text like `2026-02-03T18:30:00.000Z`, which sorts correctly as plain text, so `localeCompare` is enough). `useFetch` is a **hook** (a function whose name starts with `use`): it gives back `data`, `loading`, `error` and `reload`, so we can show a loading line and an error line:

```jsx file=src/pages/Home.jsx
import { Link } from 'react-router-dom'
import { useFetch } from '../useFetch.js'

function Home() {
  const { data, loading, error, reload } = useFetch('/api/posts')
  const posts = [...(data ?? [])].sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  return (
    <>
      {loading && <p className="blog__status">Loading…</p>}
      {error && (
        <p className="blog__error">
          {error} <button type="button" className="blog__button blog__button--ghost" onClick={reload}>Retry</button>
        </p>
      )}
      <ul className="blog__list">
        {posts.map((post) => (
          <li key={post.id} className="blog__card">
            <h2><Link to={`/post/${post.id}`}>{post.title}</Link></h2>
            <p className="blog__meta">
              <time dateTime={post.createdAt}>{new Date(post.createdAt).toLocaleDateString()}</time>
            </p>
          </li>
        ))}
      </ul>
    </>
  )
}

export default Home
```

The copy `[...(data ?? [])]` matters: `sort` changes the array it is called on, and `data` belongs to the hook's state. `<time dateTime>` gives the date a machine-readable form too, which search engines and screen readers like.

### One post

`src/pages/PostPage.jsx` reads the `:id` from the address (`useParams`) and loads that one post. A missing id is a `404` from the server, which `useFetch` turns into `error`. For now the text is shown as paragraphs, split at each empty line (the Markdown comes at the next level):

```jsx file=src/pages/PostPage.jsx
import { Link, useParams } from 'react-router-dom'
import { useFetch } from '../useFetch.js'

function PostPage() {
  const { id } = useParams()
  const { data: post, loading, error } = useFetch(`/api/posts/${id}`)

  return (
    <>
      <Link to="/">← Back to the posts</Link>
      {loading && <p className="blog__status">Loading…</p>}
      {error && <p className="blog__error">This post was not found.</p>}
      {post && (
        <article className="blog__article">
          <h2>{post.title}</h2>
          <p className="blog__meta">
            <time dateTime={post.createdAt}>{new Date(post.createdAt).toLocaleDateString()}</time>
          </p>
          {post.body.split('\n\n').map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </article>
      )}
    </>
  )
}

export default PostPage
```

:::check Check
Four cards, newest first ("Notes on a first deployment" at the top). Click one: its page opens, with the title, the date and the text (with the `#`, `-` and `**` characters still visible: that is the Markdown, which we deal with soon). Browser Back returns to the
list. Open `#/post/999`: "This post was not found." Commit the beginner level.
:::

## Intermediate level {level=2}

### Sending changes to the server

Until now every call was a read (`GET`, which `useFetch` does). A change needs a method and a body: `POST` to create, `PATCH` to change some fields, `DELETE` to remove. One small helper, `src/api.js`, sends JSON and turns a failure into a thrown error,
so each caller can `try`/`catch`:

```js file=src/api.js
import { fakeFetch } from './fakeApi.js'

// Sends a change (POST, PATCH, DELETE) as JSON. Resolves with the answer, or throws with the server's message.
export async function send(method, url, body) {
  const res = await fakeFetch(url, { method, body: body === undefined ? undefined : JSON.stringify(body) })
  const data = await res.json()
  if (!res.ok) throw new Error(data.message)
  return data
}
```

`fakeFetch` works like the browser's `fetch`, which sends a request and gives back the answer: the second argument is `{ method, body }`, and the body must be **text**, so the object goes through `JSON.stringify`. The answer to a `POST` is the created post (with the `id` and `createdAt` the server made).

### Writing and editing: one form

New post and edit post are the same form, except that one starts empty and the other starts with the saved values. So one component, `src/components/PostForm.jsx`, with a prop `initial` (`null` for a new post). A **prop** is a value the parent passes to a component. `useState` creates **state**, data the component remembers and redraws from; here the starting values come from `initial`:

```jsx file=src/components/PostForm.jsx mark=7-9,23
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { send } from '../api.js'

function PostForm({ initial }) {
  const navigate = useNavigate()
  const [title, setTitle] = useState(initial?.title ?? '')
  const [tags, setTags] = useState(initial?.tags?.join(', ') ?? '')
  const [body, setBody] = useState(initial?.body ?? '')
  const [saving, setSaving] = useState(false)
  const [problem, setProblem] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    if (title.trim() === '' || body.trim() === '') return setProblem('The title and the text are required.')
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
      setProblem(`Saving failed: ${error.message}`)
      setSaving(false)
    }
  }

  return (
    <form className="blog__form" onSubmit={submit}>
      <h2>{initial ? 'Edit post' : 'New post'}</h2>
      <label className="blog__field">
        Title
        <input className="blog__input" value={title} onChange={(event) => setTitle(event.target.value)} />
      </label>
      <label className="blog__field">
        Tags (separated by commas)
        <input className="blog__input" value={tags} onChange={(event) => setTags(event.target.value)} />
      </label>
      <label className="blog__field">
        Text (Markdown)
        <textarea className="blog__input" rows={14} value={body} onChange={(event) => setBody(event.target.value)} />
      </label>
      {problem && <p className="blog__error">{problem}</p>}
      <div className="blog__actions">
        <button type="submit" className="blog__button" disabled={saving}>
          {saving ? 'Saving…' : 'Save'}
        </button>
        <Link className="blog__button blog__button--ghost" to={initial ? `/post/${initial.id}` : '/'}>
          Cancel
        </Link>
      </div>
    </form>
  )
}

export default PostForm
```

The tags are typed as one text with commas ("react, notes") and stored as an [[array]]: `split(',')` cuts, `trim` and `toLowerCase` tidy each piece, and `filter(Boolean)` drops the empty ones. After a successful save, `navigate` goes to the post's page. `saving` disables the button while the
(slow) server answers, so a double click cannot create two posts. The form's JSX is three labelled fields (title, tags, a tall textarea), the error message, and the Save button with a Cancel link.

The page that decides between "new" and "edit" is `src/pages/Editor.jsx`. For editing, the post has to be loaded **before** the form appears, because `useState(initial?.title)` only reads its starting value once. So the form is shown only when the data is ready, and `key` makes React start a fresh form
if the address changes to another post:

```jsx file=src/pages/Editor.jsx
import { useParams } from 'react-router-dom'
import PostForm from '../components/PostForm.jsx'
import { useFetch } from '../useFetch.js'

// /new shows an empty form; /edit/:id first loads the post, then shows the form filled in.
function Editor() {
  const { id } = useParams()
  const { data: post, loading, error } = useFetch(id ? `/api/posts/${id}` : null)

  if (loading) return <p className="blog__status">Loading…</p>
  if (error) return <p className="blog__error">This post was not found.</p>
  return <PostForm key={id ?? 'new'} initial={post} />
}

export default Editor
```

(`useFetch(null)` loads nothing, so for `/new` it is not loading, and `post` is `null`.) Add the two routes in `App.jsx`, `/new` and `/edit/:id`, both with `<Editor />`, and a nav link `<NavLink to="/new">New post</NavLink>`.

```jsx file=src/App.jsx
// …at the top, next to the other imports:
import Editor from './pages/Editor.jsx'

// …inside <nav>:
<NavLink to="/" end>Posts</NavLink>
<NavLink to="/new">New post</NavLink>

// …inside <Routes>, next to the other routes:
<Route path="/new" element={<Editor />} />
<Route path="/edit/:id" element={<Editor />} />
```

### Delete, and the buttons on a post

In `PostPage`, under the text: an Edit link (to `/edit/${id}`) and a Delete button. Deleting cannot be undone, so it asks first, with the browser's `window.confirm`, then sends the `DELETE` and goes back to the list. This is the whole `PostPage.jsx` at this point (`useState` and `useNavigate` are new imports, `navigate`, `problem` and `remove` go in the component, the buttons at the bottom of the article):

```jsx file=src/pages/PostPage.jsx
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { send } from '../api.js'
import { useFetch } from '../useFetch.js'

function PostPage() {
  const { id } = useParams()
  const { data: post, loading, error } = useFetch(`/api/posts/${id}`)
  const navigate = useNavigate()
  const [problem, setProblem] = useState('')

  const remove = async () => {
    if (!window.confirm('Delete this post?')) return
    try {
      await send('DELETE', `/api/posts/${id}`)
      navigate('/')
    } catch (failure) {
      setProblem(failure.message)
    }
  }

  return (
    <>
      <Link to="/">← Back to the posts</Link>
      {loading && <p className="blog__status">Loading…</p>}
      {error && <p className="blog__error">This post could not be found.</p>}
      {post && (
        <article className="blog__article">
          <h2>{post.title}</h2>
          <p className="blog__meta">
            <time dateTime={post.createdAt}>{new Date(post.createdAt).toLocaleDateString()}</time>
          </p>
          {post.body.split('\n\n').map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
          <div className="blog__actions">
            <Link className="blog__button blog__button--ghost" to={`/edit/${id}`}>Edit</Link>
            <button type="button" className="blog__button blog__button--ghost" onClick={remove}>Delete</button>
          </div>
          {problem && <p className="blog__error">{problem}</p>}
        </article>
      )}
    </>
  )
}

export default PostPage
```

:::check Check
"New post": fill in a title, tags and a text, Save: you land on the new post's page, and it is first in the list. Edit it: the form is filled in; change the title, save: the page shows the change. Delete: after the confirmation you are back at the list, and the post is
gone. Reload the page: your changes are still there (the pretend server keeps them in the browser). Try to save with an empty title: the message appears.
:::

### Markdown

Markdown is plain text with small marks: `# Heading`, `**bold**`, `*italic*`, `` `code` ``, `- list item`, `[link](address)`, and code in a fenced block. We write a small reader ourselves (real projects use a library, but writing one is the best way to see what Markdown *is*): it does two steps.

**Step 1: blocks.** Read the text line by line and cut it into blocks: headings, lists, code, paragraphs. `src/markdown.js`. The small `is…` functions recognise what kind of line we are on. A code block starts and ends with a fence (a line beginning with three backticks) and everything between is kept as it is; a list takes the neighbouring lines of the same kind and cuts off their `-` or `1.` marks:

```js file=src/markdown.js
const isFence = (line) => line.startsWith('```')
const isHeading = (line) => /^#{1,3}\s+/.test(line)
const isBullet = (line) => /^[-*]\s+/.test(line)
const isNumbered = (line) => /^\d+\.\s+/.test(line)
const startsBlock = (line) => isFence(line) || isHeading(line) || isBullet(line) || isNumbered(line)

// Turns Markdown text into a list of blocks:
// { type: 'h1'|'h2'|'h3'|'p'|'code', text } or { type: 'ul'|'ol', items: [text, ...] }
export function parseBlocks(source) {
  const lines = source.replace(/\r/g, '').split('\n')
  const blocks = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    if (line.trim() === '') {
      i++
    } else if (isFence(line)) {
      const code = []
      i++
      while (i < lines.length && !isFence(lines[i])) code.push(lines[i++])
      i++ // the closing fence
      blocks.push({ type: 'code', text: code.join('\n') })
    } else if (isHeading(line)) {
      const [, hashes, text] = /^(#{1,3})\s+(.*)$/.exec(line)
      blocks.push({ type: `h${hashes.length}`, text })
      i++
    } else if (isBullet(line) || isNumbered(line)) {
      const type = isBullet(line) ? 'ul' : 'ol'
      const same = type === 'ul' ? isBullet : isNumbered
      const items = []
      while (i < lines.length && same(lines[i])) items.push(lines[i++].replace(/^([-*]|\d+\.)\s+/, ''))
      blocks.push({ type, items })
    } else {
      // a paragraph runs until an empty line (or the start of another block)
      const paragraph = []
      while (i < lines.length && lines[i].trim() !== '' && !startsBlock(lines[i])) paragraph.push(lines[i++])
      blocks.push({ type: 'p', text: paragraph.join(' ') })
    }
  }
  return blocks
}
```

The loop has a **position** `i` that moves down the lines; each branch *consumes* the lines of one block and moves `i` past them. The one rule to keep: every branch must move `i` forward, otherwise the loop never ends.

**Step 2: inline marks.** Inside a block, `**bold**`, `*italic*`, `` `code` `` and links are found with a [[regular expression]]. `split` with a pattern that has a group in parentheses keeps the matched parts in the result, at the *odd* positions, so the text alternates
"plain, match, plain, match…". `src/components/Markdown.jsx` turns the blocks into React elements, never into an HTML string, so a post cannot inject a script:

```jsx file=src/components/Markdown.jsx
import { parseBlocks } from '../markdown.js'

// **bold**, *italic*, `code` and [text](address): the matches end up at the odd positions of the split.
const INLINE = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/

// Only normal addresses become links: never `javascript:` and the like.
const isSafe = (address) => /^(https?:\/\/|\/|#)/.test(address)

function Inline({ text }) {
  return text.split(INLINE).map((part, i) => {
    if (i % 2 === 0) return part
    if (part.startsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>
    if (part.startsWith('*')) return <em key={i}>{part.slice(1, -1)}</em>
    if (part.startsWith('`')) return <code key={i}>{part.slice(1, -1)}</code>
    const [, label, address] = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part)
    return isSafe(address) ? <a key={i} href={address} target="_blank" rel="noreferrer">{label}</a> : label
  })
}

// A post's heading is the page's h2, so the Markdown headings start at h3.
const HEADINGS = { h1: 'h3', h2: 'h4', h3: 'h5' }

function Markdown({ source }) {
  return (
    <div className="blog__content">
      {parseBlocks(source).map((block, i) => {
        if (block.type === 'code') return <pre key={i}><code>{block.text}</code></pre>
        if (block.type === 'ul' || block.type === 'ol') {
          const List = block.type
          return (
            <List key={i}>
              {block.items.map((item, j) => <li key={j}><Inline text={item} /></li>)}
            </List>
          )
        }
        const Tag = HEADINGS[block.type] ?? 'p'
        return <Tag key={i}><Inline text={block.text} /></Tag>
      })}
    </div>
  )
}

export default Markdown
```

Now use it. In `PostPage` replace the `split('\n\n')` paragraphs with `<Markdown source={post.body} />`. And in the form, a **live preview** next to the fields, which is just the same component fed with the text that is being typed:

```jsx file=src/components/PostForm.jsx
// at the top of the file:
import Markdown from './Markdown.jsx'

// …inside the component:
return (
  <div className="blog__editor">
    <form className="blog__form" onSubmit={submit}>
      <h2>{initial ? 'Edit post' : 'New post'}</h2>
      <label className="blog__field">
        Title
        <input className="blog__input" value={title} onChange={(event) => setTitle(event.target.value)} />
      </label>
      <label className="blog__field">
        Tags (separated by commas)
        <input className="blog__input" value={tags} onChange={(event) => setTags(event.target.value)} />
      </label>
      <label className="blog__field">
        Text (Markdown)
        <textarea className="blog__input" rows={14} value={body} onChange={(event) => setBody(event.target.value)} />
      </label>
      {problem && <p className="blog__error">{problem}</p>}
      <div className="blog__actions">
        <button type="submit" className="blog__button" disabled={saving}>
          {saving ? 'Saving…' : 'Save'}
        </button>
        <Link className="blog__button blog__button--ghost" to={initial ? `/post/${initial.id}` : '/'}>
          Cancel
        </Link>
      </div>
    </form>
    <section className="blog__preview" aria-label="Preview">
      <h2>{title || 'Preview'}</h2>
      {body.trim() ? <Markdown source={body} /> : <p className="blog__status">Write something on the left…</p>}
    </section>
  </div>
)
```

The `<form>` and this section go together in a `<div className="blog__editor">` (two columns on a wide screen, one column on a phone: the CSS is ready). Import the component at the top of `PostForm.jsx` (and of `PostPage.jsx`, where the path is `../components/Markdown.jsx`), then the whole `return` of the form looks like this:

:::check Check
The first post's text now shows a real bulleted list, and "Say hello in the comments!" as a paragraph; "Why I keep state small" shows headings, a numbered list, a dark code block, and a working link. In the editor type `# Hi` and then `**bold** and *italic*` on a new line: the
preview follows every keystroke. Commit the intermediate level.
:::

:::mistake Common mistake
Typing in the preview text freezes the tab. Almost always an endless loop in `parseBlocks`: a branch that did not move `i`. A good habit: whenever you write a loop like this, ask "what does this branch consume?" before writing its condition. Also remember that a blank line *between* paragraphs is what
separates them; two lines straight under each other become one paragraph.
:::

## Advanced level {level=3}

### Tags and search

Each post has `tags` (an array). On the post and on the list, the tags are links to the list filtered by that tag: `/?tag=react`. Filters belong in the address: the router's `useSearchParams` reads and writes the part after `?`, so a filtered list can be bookmarked and the Back button works. A small component,
`src/components/TagList.jsx`:

```jsx file=src/components/TagList.jsx
import { Link } from 'react-router-dom'

// Each tag links to the list filtered by that tag.
function TagList({ tags }) {
  if (!tags?.length) return null
  return (
    <ul className="blog__tags">
      {tags.map((tag) => (
        <li key={tag}>
          <Link className="blog__tag" to={`/?tag=${encodeURIComponent(tag)}`}>{tag}</Link>
        </li>
      ))}
    </ul>
  )
}

export default TagList
```

Put `<TagList tags={post.tags} />` on each card (under the date) and on the post page (also under the date), and import it in both files (the whole of both files is shown below). In `Home`, the search text and the tag come from the address; the **search is done by the server** (`/api/posts?q=...` looks in every field of a post), while the tag filter is a plain `filter` over what came back. The whole `Home.jsx`:

```jsx file=src/pages/Home.jsx
import { Link, useSearchParams } from 'react-router-dom'
import TagList from '../components/TagList.jsx'
import { useFetch } from '../useFetch.js'

function Home() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const tag = params.get('tag') ?? ''
  const { data, loading, error, reload } = useFetch(`/api/posts?q=${encodeURIComponent(q)}`)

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
      <input className="blog__input" type="search" value={q} placeholder="Search the posts…" aria-label="Search"
        onChange={(event) => setParam('q', event.target.value)} />
      {tag && <p className="blog__meta">Tag: {tag} <button type="button" onClick={() => setParam('tag', '')}>Clear filter</button></p>}
      {loading && <p className="blog__status">Loading…</p>}
      {error && (
        <p className="blog__error">
          {error} <button type="button" className="blog__button blog__button--ghost" onClick={reload}>Retry</button>
        </p>
      )}
      {data && posts.length === 0 && <p className="blog__status">No results.</p>}
      <ul className="blog__list">
        {posts.map((post) => (
          <li key={post.id} className="blog__card">
            <h2><Link to={`/post/${post.id}`}>{post.title}</Link></h2>
            <p className="blog__meta">
              <time dateTime={post.createdAt}>{new Date(post.createdAt).toLocaleDateString()}</time>
            </p>
            <TagList tags={post.tags} />
          </li>
        ))}
      </ul>
    </>
  )
}

export default Home
```

`replace: true` makes typing replace the address instead of adding a history entry per letter. Each key press asks the server again; the `ignore` flag in `useFetch` keeps a slow old answer from overwriting a newer one. (Waiting until the typing pauses before asking, called *debouncing*, would cut the number of requests.) Also add "Nothing found." when
`data` has arrived but `posts` is empty.

### Comments

A comment is a record in its own collection, `/api/comments`: `{ postId, author, text }` (the server adds `id` and `createdAt`). The pretend server only knows "all comments", so `Comments` loads them all and **keeps the ones of this post**. A real back end would filter on the server (`/api/comments?postId=3`), which is what
you would change first. `src/components/Comments.jsx`:

```jsx file=src/components/Comments.jsx mark=12,18-21
import { useState } from 'react'
import { send } from '../api.js'
import { useFetch } from '../useFetch.js'

function Comments({ postId }) {
  const { data, loading, reload } = useFetch('/api/comments')
  const [author, setAuthor] = useState('')
  const [text, setText] = useState('')
  const [problem, setProblem] = useState('')

  // The pretend server has one list of all comments: keep the ones of this post, oldest first.
  const comments = (data ?? []).filter((comment) => comment.postId === postId).sort((a, b) => a.createdAt.localeCompare(b.createdAt))

  const submit = async (event) => {
    event.preventDefault()
    if (author.trim() === '' || text.trim() === '') return setProblem('Enter your name and a comment.')
    try {
      await send('POST', '/api/comments', { postId, author: author.trim(), text: text.trim() })
      setText('')
      setProblem('')
      reload()
    } catch (error) {
      setProblem(error.message)
    }
  }

  return (
    <section className="blog__form">
      <h3>{comments.length === 1 ? '1 comment' : `${comments.length} comments`}</h3>
      {loading && !data && <p className="blog__status">Loading…</p>}
      {data && comments.length === 0 && <p className="blog__status">No comments yet.</p>}
      <ul className="blog__comments">
        {comments.map((comment) => (
          <li key={comment.id} className="blog__comment">
            <strong>{comment.author}</strong>{' '}
            <span className="blog__meta">{new Date(comment.createdAt).toLocaleDateString()}</span>
            <p>{comment.text}</p>
          </li>
        ))}
      </ul>
      <form className="blog__form" onSubmit={submit}>
        <label className="blog__field">
          Your name
          <input className="blog__input" value={author} onChange={(event) => setAuthor(event.target.value)} />
        </label>
        <label className="blog__field">
          Comment
          <textarea className="blog__input" rows={3} value={text} onChange={(event) => setText(event.target.value)} />
        </label>
        {problem && <p className="blog__error">{problem}</p>}
        <div className="blog__actions">
          <button type="submit" className="blog__button">Send</button>
        </div>
      </form>
    </section>
  )
}

export default Comments
```

After a successful `POST` the form's text is cleared and `reload()` asks for the list again, so the new comment appears. The JSX under `submit` is a heading with the count, the list and a small form. Show `<Comments postId={id} />` under the article on the post page; two elements side by side need a wrapper, the empty `<>…</>`. The whole `PostPage.jsx` with `TagList`, `Markdown` and the comments:

```jsx file=src/pages/PostPage.jsx
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { send } from '../api.js'
import Comments from '../components/Comments.jsx'
import Markdown from '../components/Markdown.jsx'
import TagList from '../components/TagList.jsx'
import { useFetch } from '../useFetch.js'

function PostPage() {
  const { id } = useParams()
  const { data: post, loading, error } = useFetch(`/api/posts/${id}`)
  const navigate = useNavigate()
  const [problem, setProblem] = useState('')

  const remove = async () => {
    if (!window.confirm('Delete this post?')) return
    try {
      await send('DELETE', `/api/posts/${id}`)
      navigate('/')
    } catch (failure) {
      setProblem(failure.message)
    }
  }

  return (
    <>
      <Link to="/">← Back to the posts</Link>
      {loading && <p className="blog__status">Loading…</p>}
      {error && <p className="blog__error">This post could not be found.</p>}
      {post && (
        <>
          <article className="blog__article">
            <h2>{post.title}</h2>
            <p className="blog__meta">
              <time dateTime={post.createdAt}>{new Date(post.createdAt).toLocaleDateString()}</time>
            </p>
            <TagList tags={post.tags} />
            <Markdown source={post.body} />
            <div className="blog__actions">
              <Link className="blog__button blog__button--ghost" to={`/edit/${id}`}>Edit</Link>
              <button type="button" className="blog__button blog__button--ghost" onClick={remove}>Delete</button>
            </div>
            {problem && <p className="blog__error">{problem}</p>}
          </article>
          <Comments postId={id} />
        </>
      )}
    </>
  )
}

export default PostPage
```

### A title for every page

The browser tab says the same thing on every page, unless you change it, and the title is what shows in bookmarks, history and search results. A custom [[hook]] sets it while a page is shown and **puts the old one back** when the page goes away, which is what the cleanup function of an effect is for. (An effect, `useEffect`, is code that runs after the component is drawn; the function it returns, the cleanup, runs before the next run and when the component goes away.) `src/usePageTitle.js`:

```js file=src/usePageTitle.js
import { useEffect } from 'react'

// Sets the browser tab's title while the component is on the screen, then puts the old one back.
export function usePageTitle(title) {
  useEffect(() => {
    if (!title) return
    const before = document.title
    document.title = title
    return () => {
      document.title = before
    }
  }, [title])
}
```

Use it in the post page (`post` is not loaded yet in the first render, hence the `post ?` check), and with a plain `usePageTitle('Workshop Notes')` in the list and the editor. In `Editor.jsx` put the call **above** the `if` lines, because a hook has to be called the same way on every render, never after an early `return`:

```jsx file=src/pages/PostPage.jsx
// at the top of the file:
import { usePageTitle } from '../usePageTitle.js'

// …inside the component:
usePageTitle(post ? `${post.title} · Workshop Notes` : 'Workshop Notes')
```

:::check Check
Click the "react" tag on a post: the list shows only the posts with it, the address reads `#/?tag=react`, and "Clear the filter" brings everything back. Search for "bread": only "A walk through the markets" remains. Open a post: the tab title is the post's title. Add a comment: it appears below.
Reload: it is still there. Delete a post that has comments: it goes, and its comments stay hidden (they belong to a post that is no longer there, which is exactly the kind of leftover a real back end must clean up).
:::

:::try Try it
**A real back end, and login.** Everything the app asks the server is in two places: `useFetch` (reading) and `send` (writing). Replace `fakeFetch` with `fetch` and the addresses with a real API's, and the pages do not change. What a real back end adds is **who**: a login so that only the author can edit or delete a post, a
`userId` on every post and comment that the **server** checks (never trust the browser to say who it is), and a database instead of `localStorage`. The comment filter would move to the server (`?postId=`), and search to the database. Another good next step: make the Markdown reader understand images and blockquotes.
:::

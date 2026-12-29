# Mit építünk?

Egy folyam, amilyet a közösségi oldalakon látsz: posztok **fel- és leszavazással**, ami azonnal reagál, rendezés legújabb vagy legnépszerűbb szerint, minden poszthoz külön oldal **szálakba rendezett hozzászólásokkal** (egy hozzászólásnak lehetnek válaszai, azoknak is, olyan mélyen, ameddig az emberek elmennek), űrlap új posztokhoz, és egy lista, ami görgetés közben tölt tovább. Az új ötletek: egy **rekurzív komponens** (a hozzászólás, ami a saját válaszait is kirajzolja), az **optimista frissítés** (előbb a képernyőt változtatjuk, aztán kérdezzük a szervert, és visszavonjuk, ha nemet mond) és a **végtelen görgetés** egy `IntersectionObserver`-rel.

A „szerver” a kurzus színjáték szervere (`src/fakeApi.js`): 80 kitalált poszt hozzászólásfákkal, a böngésződben generálva, és a szavazataidat, posztjaidat és hozzászólásaidat a `localStorage`-ben megjegyzi.

:::levels
- Posztok listája a szerverről, fel- és leszavazással. | kb. 1,5 óra
- Rendezés, egy oldal minden poszthoz hozzászólásokkal, posztok és hozzászólások írása. | kb. 2,5 óra
- Tetszőleges mélységű válaszok és végtelen görgetés. | kb. 2,5 óra
:::

**Jó, ha ismered** (ajánlott, de nem feltétel): lekérdezés `useEffect`-tel, útválasztás és saját hookok.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 46-feed/start https://github.com/mazsola739/rika-mentoring.git feed
cd feed
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `feed` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldalon a „Community feed” cím látszik. A `src/App.css` kész (osztálynevek: `fd`, `fd__post`, `fd__vote`, `fd__comment`, …). A `src/fakeApi.js` a színjáték szerver (a címei a fájl tetején vannak felsorolva; ez a lecke az `/api/feed`-et használja), a `src/timeAgo.js` pedig egy dátumból „3 hours ago”-t csinál. A `react-router-dom` telepítve van. A minta posztok angolul vannak.
:::

### Beszélgetés a szerverrel

A kódban a függvényeket [[arrow function|nyílfüggvényként]] írjuk: a `const Name = () => { … }` ugyanazt csinálja, mint a `function Name() { … }`, és ha a törzs egyetlen kifejezés, azt `return` nélkül adja vissza.

A színjáték szerver úgy válaszol, mint egy valódi, ezért egyszer becsomagoljuk, és minden kérdésnek nevet adunk. Egy sikertelen válasz (az `ok` értéke `false`) dobott hibává válik, ami a szerver saját üzenetét hordozza. Készítsd el a `src/api.js` fájlt:

```js file=src/api.js
import { fakeFetch } from './fakeApi.js'

// Mint a fetch, de a sikertelen válasz dobott hiba lesz, ami a szerver üzenetét hordozza.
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

Az app többi része csak a `getPosts`-ot, `votePost`-ot és társaikat ismeri. Ha valódi szerverre váltasz, csak ez a fájl változik. A `getPosts` egy posztja így néz ki: `{ id, title, body, author, community, createdAt, score, myVote, commentCount }`, ahol a `myVote` `1`, `-1` vagy `0` (amit *te* szavaztál).

### Egy poszt kártyája

Két komponens. Először a szavazógombok, mert a posztoldalnak is kellenek. `src/components/VoteBox.jsx`:

```jsx file=src/components/VoteBox.jsx
const VoteBox = ({ post, onVote }) => (
  <div className="fd__votes">
    <button type="button" className={post.myVote === 1 ? 'fd__vote is-up' : 'fd__vote'} aria-pressed={post.myVote === 1} aria-label="Szavazat fel" onClick={() => onVote(post, 1)}>
      ▲
    </button>
    <span className="fd__score" aria-live="polite">
      {post.score}
    </span>
    <button type="button" className={post.myVote === -1 ? 'fd__vote is-down' : 'fd__vote'} aria-pressed={post.myVote === -1} aria-label="Szavazat le" onClick={() => onVote(post, -1)}>
      ▼
    </button>
  </div>
)

export default VoteBox
```

Az `aria-pressed` megmondja a képernyőolvasónak, melyik gomb van bekapcsolva, az `aria-live="polite"` pedig kimondatja vele a pontszámot, ha változik. A komponens megmutatja a szavazatot, de nem dönt semmiről: meghívja az `onVote(post, value)`-t, és a szülőre bízza. Aztán a `src/components/PostCard.jsx`:

A `PostCard`-ban a `post` és az `onVote` [[props]]: a bemenetek, amiket a komponens a szülőtől kap.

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
      <span className="fd__link">{post.commentCount} hozzászólás</span>
    </div>
  </li>
)

export default PostCard
```

### A folyam betöltése

Az `App.jsx`-ben egy első, egyszerű `Feed`: az oldal megnyitásakor elkéri az 1. oldalt, és megmutatja a három állapotot, ami minden szerverhívásnak van: betöltés, hiba, kész. A `useState` megőriz egy értéket, és ha változik, újrarajzolja a komponenst; a `useEffect` a képernyő kirajzolása után futtat kódot (`[]` mellett csak egyszer). Az `ignore` jelző védelem: ha a komponens a válasz előtt megszűnik, a választ eldobjuk.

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

  if (status === 'loading') return <p className="fd__muted">Betöltés…</p>
  if (status === 'error') return <p className="fd__error">A folyamot nem sikerült betölteni.</p>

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
      <h1 className="fd__title">Közösségi folyam</h1>
      <Feed />
    </main>
  )
}

export default App
```

:::check Ellenőrzés
Egy pillanatig „Betöltés…”, aztán tíz poszt, legújabb elöl, mindegyiken pontszám, szerző és „3 hours ago”. A szavazógombok még nem csinálnak semmit.
:::

### Szavazás, azonnal

Amikor megnyomod a ▲ gombot, a számnak **azonnal** változnia kell: ha megvárnánk a szervert, a folyam lomhának tűnne. Ez az **optimista frissítés**: előbb a képernyőt változtatjuk, aztán elküldjük a kérést, és ha a szerver elutasítja, visszaállítunk mindent. Maga a változtatás egy kis tiszta függvény. Készítsd el a `src/votes.js` fájlt:

```js file=src/votes.js
// A szavazat -1, 0 vagy 1. Ugyanúgy másodszor szavazva visszavonjuk a szavazatot.
export const applyVote = (post, value) => {
  const myVote = post.myVote === value ? 0 : value
  return { ...post, myVote, score: post.score - post.myVote + myVote }
}
```

Az új pontszám kiveszi a régi szavazatot és hozzáadja az újat (`score - post.myVote + myVote`), így a ▲-ról egyenesen ▼-ra váltás kettővel mozdítja a pontszámot. Használd a `Feed`-ben:

```jsx file=src/App.jsx
import { getPosts, votePost } from './api.js'
import { applyVote } from './votes.js'

// …a Feed-ben:
const [voteError, setVoteError] = useState('')

// Optimista frissítés: a képernyő azonnal változik, és visszaáll, ha a szerver nemet mond.
const vote = async (post, value) => {
  const next = applyVote(post, value)
  setVoteError('')
  setPosts((list) => list.map((item) => (item.id === post.id ? next : item)))
  try {
    await votePost(post.id, next.myVote)
  } catch {
    setPosts((list) => list.map((item) => (item.id === post.id ? post : item)))
    setVoteError('A szavazat nem ment át, ezért visszaállítottuk.')
  }
}

// …a Feed végén a return erre cserélődik (két elem egymás mellé csak egy <> … </> burokban kerülhet):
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

A `setPosts((list) => …)` a függvényes forma: a legfrissebb listán dolgozik akkor is, ha két szavazat közel esik egymáshoz. A visszaállás megnézéséhez írd be egy percre a `main.jsx`-be: `fakeApi.config({ failRate: 0.3 })` (importáld a `fakeApi`-t a `./fakeApi.js`-ből).

:::check Ellenőrzés
Nyomd meg a ▲-t: a nyíl narancssárga lesz, és a pontszám azonnal nő. Nyomd meg újra: vissza az elejére. Nyomd meg a ▼-t a ▲ után: a pontszám kettővel esik. Töltsd újra az oldalt: a szavazataid megvannak (a színjáték szerver elmentette őket). A `failRate`-tel néhány szavazat visszapattan a piros üzenettel. A kezdő szint kész: commitolj (és vedd ki a `failRate` sort).
:::

:::mistake Gyakori hiba
Megvárni a szervert, mielőtt a képernyőt változtatnánk: a felhasználó megnyomja, fél másodpercig semmi sem történik, ezért újra megnyomja, ami visszavonja a szavazatot. Az optimista frissítés csak akkor biztonságos, ha kudarcnál **vissza is vonod**.
:::

## Közép szint {level=2}

### Rendezés

Hogy melyik poszt kerül előre, az a szerver dolga (ő ismeri mind a 80-at), ezért a rendezés bekerül a kérésbe: `getPosts('top', 1)`. A `Feed`-ben a rendezés állapot, és az effekt függősége, így egy másik rendezés választása új listát tölt be:

```jsx file=src/App.jsx
// …a Feed-ben:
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

A rendezéshez tartozó új `useEffect` a régi helyére kerül. A betöltés és a hiba üzenete most a fülek **alatt** áll, hogy a fülek látszódjanak. Cseréld a `Feed` két korai `return`jét és a végén lévő `return`-t erre:

```jsx file=src/App.jsx
return (
  <>
    <div className="fd__tabs">
      {['new', 'top'].map((key) => (
        <button key={key} type="button" className="fd__tab" aria-pressed={sort === key} onClick={() => setSort(key)}>
          {key === 'new' ? 'Legújabb' : 'Legnépszerűbb'}
        </button>
      ))}
    </div>
    {voteError && <p className="fd__error" role="alert">{voteError}</p>}
    {status === 'loading' && <p className="fd__muted">Betöltés…</p>}
    {status === 'error' && <p className="fd__error">A folyamot nem sikerült betölteni.</p>}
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

:::check Ellenőrzés
A „Legnépszerűbb” a legnagyobb pontszámúakat mutatja elöl, a „Legújabb” a legfrissebbeket. Válts gyorsan ide-oda: a lista mindig a megnyomott fülhöz tartozik, az `ignore` jóvoltából. Szavazz egy poszton a „Legnépszerűbb”-ben, aztán válts a „Legújabb”-ra: a pontszám ott is ugyanaz.
:::

### Oldalak: a folyam és egy poszt

Egy posztnak saját oldal kell, ezért felveszünk egy **útválasztót** (router): címenként egy komponenst mutat (a `HashRouter` a `#` után írja a címet), a `Link` újratöltés nélkül vált címet, a `useParams` pedig kiolvassa az `:id` részt. Az `App.jsx`-ben a `Feed` átköltözik a `src/pages/Feed.jsx` fájlba (az importjaival együtt), az `App` pedig az útválasztó lesz.

A teljes `src/pages/Feed.jsx` (figyelj az importok `../` útvonalaira):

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

  // Optimista frissítés: a képernyő azonnal változik, és visszaáll, ha a szerver nemet mond.
  const vote = async (post, value) => {
    const next = applyVote(post, value)
    setVoteError('')
    setPosts((list) => list.map((item) => (item.id === post.id ? next : item)))
    try {
      await votePost(post.id, next.myVote)
    } catch {
      setPosts((list) => list.map((item) => (item.id === post.id ? post : item)))
      setVoteError('A szavazat nem ment át, ezért visszaállítottuk.')
    }
  }

  return (
    <>
      <div className="fd__tabs">
        {['new', 'top'].map((key) => (
          <button key={key} type="button" className="fd__tab" aria-pressed={sort === key} onClick={() => setSort(key)}>
            {key === 'new' ? 'Legújabb' : 'Legnépszerűbb'}
          </button>
        ))}
      </div>
      {voteError && <p className="fd__error" role="alert">{voteError}</p>}
      {status === 'loading' && <p className="fd__muted">Betöltés…</p>}
      {status === 'error' && <p className="fd__error">A folyamot nem sikerült betölteni.</p>}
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

És az új `src/App.jsx`:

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
            <Link to="/">Közösségi folyam</Link>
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

A `PostCard`-ban importáld a `Link`-et a `react-router-dom`-ból, és tedd hivatkozássá a címet (az `<h2>`-n belül) és a hozzászólások számát: egy `Link`, aminek a `to`-ja a `/post/` szöveg és utána a poszt azonosítója.

```jsx file=src/components/PostCard.jsx
import { Link } from 'react-router-dom'

// …a cím és a hozzászólások száma helyére:
<h2 className="fd__post-title">
  <Link to={`/post/${post.id}`}>{post.title}</Link>
</h2>
<Link to={`/post/${post.id}`} className="fd__link">
  {post.commentCount} hozzászólás
</Link>
```

Most a `src/pages/PostPage.jsx`. Betölt egy posztot (ami a `comments`-ével érkezik), ugyanazzal a `VoteBox`-szal mutatja, és listázza a legfelső szintű hozzászólásokat. Egy hozzászólás `{ id, author, text, createdAt, replies }`; egyelőre csak az első szintet mutatjuk, a válaszokat későbbre hagyjuk:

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
    const next = applyVote(current, value) // a másolat megtartja a hozzászólásokat, és a pontszámot változtatja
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
        Nincs ilyen poszt. <Link to="/">Vissza a folyamhoz</Link>
      </p>
    )
  }
  if (!post) return <p className="fd__muted">Betöltés…</p>

  return (
    <>
      <Link to="/">← Vissza a folyamhoz</Link>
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
      <h3>Hozzászólások ({post.commentCount})</h3>
      {post.comments.length === 0 && <p className="fd__muted">Még nincs hozzászólás. Légy te az első!</p>}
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

:::check Ellenőrzés
Kattints egy poszt címére: megnyílik a posztoldal alatta a hozzászólásokkal. Szavazz ott, menj vissza: a folyamban ugyanaz a pontszám (a színjáték szerver megjegyezte, a folyam pedig újra elkéri, amikor megnyílik). A fejlécben a hozzászólások száma a válaszokat is tartalmazza, pedig csak az első szintű hozzászólások vannak listázva: ezt a haladó szinten javítjuk. Egy rossz cím (`#/post/zzz`) megmutatja az üzenetet.
:::

### Posztok és hozzászólások írása

A hozzászólás-űrlapot háromszor használjuk (egy felső szintű hozzászólás, egy válasz, később is), ezért külön komponens. A szövegét átadja annak az `onSubmit` függvénynek, amit kap, és megmutatja a hibát, ha van. `src/components/CommentForm.jsx`:

```jsx file=src/components/CommentForm.jsx
import { useState } from 'react'

// Egy kis űrlap, ami a szövegét az `onSubmit`-nak (egy aszinkron függvénynek) küldi, és megmutatja, mi romlott el.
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
          Küldés
        </button>
        {onCancel && (
          <button type="button" className="fd__button fd__button--ghost" onClick={onCancel}>
            Mégse
          </button>
        )}
      </div>
    </form>
  )
}

export default CommentForm
```

Az űrlap nem tudja, mi a hozzászólás: csak egy szöveget ad fel. A `PostPage`-ben a szülő dönti el, mit kezdjen vele: elküldi a szervernek, aztán újra betölti a posztot, hogy az új hozzászólás a helyén jelenjen meg. Az újratöltés-számláló a betöltő effekt függősége (az új `api.js` import a régi helyére kerül):

```jsx file=src/pages/PostPage.jsx
import CommentForm from '../components/CommentForm.jsx'
import { addComment, getPost, votePost } from '../api.js'

// …a PostPage-ben:
const [reload, setReload] = useState(0)
// …és az effekt függőségei [id, reload] lesznek

// Elküldjük a hozzászólást, aztán újra betöltjük a posztot, hogy az új hozzászólás a helyén jelenjen meg a fában.
const reply = async (parent, text) => {
  await addComment(id, { parent, text })
  setReload((count) => count + 1)
}

// …a „Hozzászólások” cím fölött:
<CommentForm label="Írj hozzászólást" onSubmit={(text) => reply(null, text)} />
```

A `parent` annak a hozzászólásnak az azonosítója, amelyre válaszolsz, vagy `null` egy magára a posztra írt hozzászólásnál. Most egy poszt írása, `src/pages/NewPost.jsx`: egy űrlap közösséggel, címmel és szöveggel. Miután a szerver elfogadta, az új poszt oldalára megyünk:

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
      setError('Adj címet a poszthoz.')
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
      <h2>Új poszt</h2>
      <select className="fd__input" value={form.community} onChange={change('community')} aria-label="Közösség">
        {COMMUNITIES.map((name) => (
          <option key={name} value={name}>
            c/{name}
          </option>
        ))}
      </select>
      <input className="fd__input" value={form.title} onChange={change('title')} placeholder="Cím" aria-label="Cím" />
      <textarea className="fd__input" rows={5} value={form.body} onChange={change('body')} placeholder="Szöveg" aria-label="Szöveg" />
      {error && (
        <p className="fd__error" role="alert">
          {error}
        </p>
      )}
      <div className="fd__row">
        <button type="submit" className="fd__button" disabled={busy}>
          Közzététel
        </button>
        <Link to="/" className="fd__button fd__button--ghost">
          Mégse
        </Link>
      </div>
    </form>
  )
}

export default NewPost
```

Most, hogy az oldal megvan, kösd be az `App.jsx`-ben:

```jsx file=src/App.jsx
import NewPost from './pages/NewPost.jsx'

// …a fejlécben, a </h1> után:
<Link to="/new" className="fd__button">
  Új poszt
</Link>

// …a Routes-ban:
<Route path="/new" element={<NewPost />} />
```

A `change('title')` az egy mező `onChange` függvényét adja vissza, így a három mező egy kezelőn osztozik. A `navigate(...)` az a mód, ahogy a kód (nem egy hivatkozásra kattintás) oldalt vált.

:::check Ellenőrzés
„Új poszt”: közzététel cím nélkül, és megjelenik az üzenet. Töltsd ki és tedd közzé: a saját posztodra érkezel, 0 hozzászólással. Menj vissza a folyamba: ez az első poszt a „Legújabb”-ban. Írj egy hozzászólást: megjelenik a poszt alatt, és a szám 1 lesz. A közép szint kész: commitolj.
:::

## Haladó szint {level=3}

### Tetszőleges mélységű válaszok: rekurzív komponens

Eddig a válaszokat figyelmen kívül hagytuk. Egy válasz is csak egy hozzászólás, aminek lehetnek saját válaszai, így egy komponens mindet ki tudja rajzolni: **egy komponens, ami önmagát rajzolja ki**. Ez a **rekurzió**, ugyanaz az ötlet, mint egy függvény, ami önmagát hívja, és akkor ér véget, amikor egy hozzászólásnak már nincs több válasza. `src/components/Comment.jsx`:

```jsx file=src/components/Comment.jsx
import { useState } from 'react'
import { timeAgo } from '../timeAgo.js'
import CommentForm from './CommentForm.jsx'

// Rekurzív komponens: a hozzászólás úgy mutatja a válaszait, hogy újra kirajzolja a Comment-et, olyan mélyen, amilyen mély a fa.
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
        <button type="button" className="fd__link" aria-expanded={!collapsed} aria-label={collapsed ? 'Kibontás' : 'Összecsukás'} onClick={() => setCollapsed(!collapsed)}>
          {collapsed ? '[+]' : '[–]'}
        </button>{' '}
        {comment.author} · {timeAgo(comment.createdAt)}
      </div>
      {!collapsed && (
        <>
          <p className="fd__text">{comment.text}</p>
          <div className="fd__actions">
            <button type="button" className="fd__link" onClick={() => setReplying(!replying)}>
              Válasz
            </button>
          </div>
          {replying && <CommentForm label="Válasz" onSubmit={reply} onCancel={() => setReplying(false)} />}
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

Minden hozzászólásnak **saját** `replying` és `collapsed` állapota van, mert minden `<Comment />` külön példány. Ezért tudsz egyszerre összecsukni egy ágat és válaszolni egy másikra. A CSS rajzolja a beágyazást: a `.fd__comment .fd__comment` behúzza a másikon belül lévő hozzászólást. A `PostPage`-ben cseréld az első szintű `div`-eket a komponensre (`import Comment from '../components/Comment.jsx'`):

```jsx file=src/pages/PostPage.jsx
{post.comments.map((comment) => (
  <Comment key={comment.id} comment={comment} onReply={reply} />
))}
```

A `reply` már eleve `(parent, text)` paramétereket vár, így ugyanaz a függvény szolgálja a felső szintű űrlapot és minden beágyazott válasz-űrlapot.

:::check Ellenőrzés
Nyiss meg egy több hozzászólásos posztot: a válaszok a szüleiken belül ülnek, vonallal behúzva, némelyik három-négy szinttel lejjebb. Nyomd meg a `[–]` gombot egy hozzászóláson: az és az összes válasza összecsukódik; a `[+]` kinyitja. Nyomd meg a „Válasz” gombot egy mély válaszon, írj valamit és küldd el: közvetlenül az alatt a hozzászólás alatt jelenik meg, amire válaszoltál, nem az alján. A fejlécben a szám eggyel nőtt.
:::

:::mistake Gyakori hiba
Vég nélküli rekurzív komponens. Itt a vég a `comment.replies.map(...)` egy üres listán: nincs gyerek, nincs több kirajzolás. Ha az adatod visszahurkolódhatna önmagába (egy hozzászólás a saját őse), az oldal sosem fejezné be a rajzolást.
:::

### Végtelen görgetés

A [[custom hook]] egy saját függvény, aminek a neve `use`-zal kezdődik, és más hookokat használ. A lenti másodikban használt `useRef` egy doboz, ami a renderelések között őriz egy értéket, és nem rajzol újra semmit.

A folyamnak 8 oldala van. Oldalgombok helyett a következő oldalt akkor töltjük be, amikor a lista vége görgetéskor a látótérbe ér. Két darab kell hozzá: egy hook, ami az oldalakat tölti, és egy hook, ami észreveszi a végét. Először a `src/useFeed.js`. Azt csinálja, amit a `Feed` effektje, de egy növekvő **oldalszámra**, és hozzáfűz:

```jsx file=src/useFeed.js
import { useCallback, useEffect, useState } from 'react'
import { getPosts } from './api.js'

// A folyamot oldalanként tölti. A `loadMore` a következő oldalt kéri; az oldalak a `posts`-ban halmozódnak.
export const useFeed = (sort) => {
  const [feed, setFeed] = useState({ posts: [], totalPages: 1 })
  const [wanted, setWanted] = useState(1) // az az oldal, amit betöltve szeretnénk látni
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let ignore = false // akkor igaz, ha a rendezés megváltozott (vagy elhagytuk az oldalt), mielőtt a válasz megjött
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
  // Egy megváltozott posztot (mondjuk új pontszámmal) visszatesz a listába.
  const replacePost = useCallback((post) => setFeed((old) => ({ ...old, posts: old.posts.map((item) => (item.id === post.id ? post : item)) })), [])

  return { posts: feed.posts, loading, error, hasMore: wanted < feed.totalPages, loadMore, retry, replacePost }
}
```

Az 1. oldal *lecseréli* a listát, a többi oldal *hozzáadódik*. A `useCallback` ugyanazt a függvényt tartja meg a renderek között, amire a következő hooknak szüksége van. A `retry` az `attempt`-et változtatja, ami függőség, így az effekt hiba után újra lefut. A második hook, a `src/useSentinel.js`, a böngésző `IntersectionObserver`-ével figyel egy elemet, ami megmondja, mikor kerül valami a képernyőre:

```js file=src/useSentinel.js
import { useEffect, useRef } from 'react'

// Meghívja az `onVisible`-t, valahányszor a visszaadott ref-et kapó elem a látótérbe (vagy a közelébe) görget.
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

A visszaadott [[ref]] egy üres `<div>`-re kerül a lista végén, ez az **őrszem**. A `rootMargin: '200px'` 200 képponttal azelőtt kezd tölteni, hogy látható lenne, így a következő oldal általában ott van, mielőtt odaérsz. Az `enabled` `false`, amíg tölt vagy a végén vagyunk, így nincs dupla betöltés. A takarítás lecsatlakoztatja a megfigyelőt: enélkül minden rajzolás egy újabbat hagyna figyelni.

Most a `Feed` két komponens lesz. Egy új rendezésnek újra az 1. oldalról és üres listával kell indulnia, és egy komponens állapotának legegyszerűbb visszaállítása egy másik **`key`** megadása: új kulcs, új komponens. A `src/pages/Feed.jsx`-ben:

```jsx file=src/pages/Feed.jsx
import { useState } from 'react'
import PostCard from '../components/PostCard.jsx'
import { votePost } from '../api.js'
import { useFeed } from '../useFeed.js'
import { useSentinel } from '../useSentinel.js'
import { applyVote } from '../votes.js'

// Egy rendezés listája. Az oldal `key`-t ad neki, így egy új rendezés friss listával indul az 1. oldalon.
const FeedList = ({ sort }) => {
  const { posts, loading, error, hasMore, loadMore, retry, replacePost } = useFeed(sort)
  const [voteError, setVoteError] = useState('')
  const sentinel = useSentinel(loadMore, hasMore && !loading && !error)

  // Optimista frissítés: a képernyő azonnal változik, és visszaáll, ha a szerver nemet mond.
  const vote = async (post, value) => {
    const next = applyVote(post, value)
    setVoteError('')
    replacePost(next)
    try {
      await votePost(post.id, next.myVote)
    } catch {
      replacePost(post)
      setVoteError('A szavazat nem ment át, ezért visszaállítottuk.')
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
      {loading && <p className="fd__muted">Betöltés…</p>}
      {error && (
        <p className="fd__error" role="alert">
          {error}{' '}
          <button type="button" className="fd__link" onClick={retry}>
            Újra
          </button>
        </p>
      )}
      {hasMore && <div ref={sentinel} aria-hidden="true" />}
      {!hasMore && !loading && !error && <p className="fd__muted">Ennyi volt, nincs több poszt.</p>}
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
            {key === 'new' ? 'Legújabb' : 'Legnépszerűbb'}
          </button>
        ))}
      </div>
      <FeedList key={sort} sort={sort} />
    </>
  )
}

export default Feed
```

:::check Ellenőrzés
Görgesd lefelé a folyamot: amikor a vége közelébe érsz, felvillan a „Betöltés…”, és újabb tíz poszt jelenik meg, újra és újra, amíg 80 poszt után meg nem jelenik az „Ennyi volt, nincs több poszt.” üzenet. Válts a „Legnépszerűbb”-re, miközben messze lent vagy: a lista az új sorrend tetejéről kezdődik. Szavazz egy 3. oldalról való poszton: úgy működik, mint eddig. Kapcsold be egy percre a `failRate`-et (`fakeApi.config({ failRate: 0.5 })`): egy oldal, ami nem sikerül, megmutatja a hibát az „Újra” gombbal, és a megnyomása betölti az oldalt. A lecke kész: commitolj.
:::

:::mistake Gyakori hiba
A következő oldal újbóli betöltése, amíg az előző még töltődik: duplikált posztokat kapsz, és a React ismétlődő `key`-re panaszkodik. Ezért az őrszemben az `enabled` értéke `hasMore && !loading && !error`.
:::

:::try Próbáld ki
Adj szavazást a hozzászólásokhoz (egy `vote` mező és egy PATCH útvonal a szerver dolga lenne; az `applyVote` már működik bármilyen `{ myVote, score }`-ra), vagy egy „Felkapott” rendezést, ami keveri a pontszámot és a korát. A közösségek (`c/baking`) szűrők lehetnének a címben (`#/c/baking`), a folyamban egy `useParams`-szal. A belépéshez, hogy a posztoknak valódi szerzőik legyenek, igazi szerver kellene.
:::

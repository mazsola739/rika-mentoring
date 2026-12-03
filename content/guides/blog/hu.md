# Mit építünk?

Egy kis blog mindennel, ami egy bloghoz kell: egy **bejegyzéslista**, minden bejegyzésnek saját oldala, és lehetőség a bejegyzések **megírására, szerkesztésére és törlésére**. A bejegyzések **Markdownban** íródnak (egy mód, hogy a `**félkövér**`, a listák és a címsorok sima szövegként
legyenek leírva), az app pedig valódi címsorokká és listákká alakítja, gépelés közben élő előnézettel. Ráadásként: címkék, keresőmező, hozzászólások és minden oldalhoz megfelelő cím a böngészőfülön.

Ez az első lecke, ahol az adat olyasmi, amit te **létrehozol**, nem csak olvasol. A kurzus kamu szervere (ami filmeket és karaktereket szolgált ki) *saját gyűjteményeket* is tart: a `/api/posts`-on a `GET`, `POST`, `PATCH` és `DELETE` működik, és amit elmentesz, az túléli a frissítést. A hívások pont úgy néznek ki, mint egy igazi back endé, így az app
nem sokat változna, ha egy igazi jönne (a lecke utolsó doboza elmondja, mi változna).

:::levels
- Bejegyzések listája és egy oldal mindegyikhez, routinggal. | kb. 2 óra
- Új bejegyzés írása, egy meglévő szerkesztése és törlése, és a Markdown megjelenítése valódi címsorokként és listákként. | kb. 3 óra
- Címkék, keresés, hozzászólások és cím minden oldalhoz. | kb. 2 óra
:::

**Mielőtt nekikezdesz, kell hozzá:** az 1–13. lecke, a 14. lecke (`useFetch`) és a 20. lecke (React Router).

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Told fel a feladatot, mint eddig (a teljes menet az 1. lecke 0. lépésében van):

```shell
cd rika-mentoring
git pull
cd ..
cp -r rika-mentoring/lessons/26-blog/exercise blog
cd blog
npm install
npm run dev
```

Egy második terminálban mentsd el a kiindulópontot (`git init -b main`, `git add .`, `git commit -m "Starting point"`).

:::check Ellenőrzés
Az oldal a "Workshop Notes" címet mutatja. A `src/App.css` kész (osztályok: `blog`, `blog__card`, `blog__tag`, `blog__editor`, …). A `src/seed.js` négy bejegyzést és két hozzászólást ad a kamu szervernek az induláshoz (Markdownban írva, a címkék tömbként); a `fakeApi.js` és a `useFetch.js`
a 14. leckéből valók. A `react-router-dom` a `package.json`-ban van.
:::

### Az oldalak

Egy blognak most háromféle oldala van, később negyedik is. Mindegyiknek saját címe (hash routing, mint a 20. leckében):

| Cím | Oldal |
|---|---|
| `/` | a bejegyzések listája |
| `/post/:id` | egy bejegyzés |
| `/new` és `/edit/:id` | az író űrlap (középső szint) |

Állítsd be a routert a `src/App.jsx`-ben e szint két oldalával (a `Home` és a `PostPage` komponens mindjárt jön). Az `import './seed.js'` sor csak azért van ott, hogy a fájl egyszer lefusson: ez mondja meg a kamu szervernek a négy kezdő bejegyzést.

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
          <NavLink to="/" end>Bejegyzések</NavLink>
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

### A lista

A `src/pages/Home.jsx` a `useFetch`-csel betölti a `/api/posts`-ot, és mindegyikhez mutat egy kártyát, a legújabbal kezdve (a dátum egy ISO szöveg, például `2026-02-03T18:30:00.000Z`, ami sima szövegként is helyesen rendeződik, ezért a `localeCompare` elég). A betöltés és a hiba
állapotai a 14. leckéből valók:

```jsx file=src/pages/Home.jsx
import { Link } from 'react-router-dom'
import { useFetch } from '../useFetch.js'

function Home() {
  const { data, loading, error, reload } = useFetch('/api/posts')
  const posts = [...(data ?? [])].sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  return (
    <>
      {loading && <p className="blog__status">Betöltés…</p>}
      {error && (
        <p className="blog__error">
          {error} <button type="button" className="blog__button blog__button--ghost" onClick={reload}>Újra</button>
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

A másolat, a `[...(data ?? [])]`, számít: a `sort` megváltoztatja azt a tömböt, amin hívják, a `data` pedig a hook állapotához tartozik. A `<time dateTime>` a dátumnak gépek által olvasható formát is ad, amit a keresők és a képernyőolvasók szeretnek.

### Egy bejegyzés

A `src/pages/PostPage.jsx` kiolvassa az `:id`-t a címből (`useParams`), és betölti azt az egy bejegyzést. Egy nem létező azonosító `404` a szervertől, amit a `useFetch` `error`-rá alakít. Egyelőre a szöveg bekezdésekként látszik, minden üres soron elvágva (a Markdown a következő szinten jön):

```jsx file=src/pages/PostPage.jsx
import { Link, useParams } from 'react-router-dom'
import { useFetch } from '../useFetch.js'

function PostPage() {
  const { id } = useParams()
  const { data: post, loading, error } = useFetch(`/api/posts/${id}`)

  return (
    <>
      <Link to="/">← Vissza a bejegyzésekhez</Link>
      {loading && <p className="blog__status">Betöltés…</p>}
      {error && <p className="blog__error">Ez a bejegyzés nem található.</p>}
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

:::check Ellenőrzés
Négy kártya, a legújabb elöl ("Notes on a first deployment" legfelül). Kattints egyre: megnyílik az oldala a címmel, a dátummal és a szöveggel (a `#`, `-` és `**` jelekkel még láthatóan: ez a Markdown, amivel hamarosan foglalkozunk). A böngésző Vissza gombja visszavisz a
listához. Nyisd meg a `#/post/999`-et: "Ez a bejegyzés nem található." Commitold a kezdő szintet.
:::

## Középső szint {level=2}

### Változtatások küldése a szervernek

Eddig minden hívás olvasás volt (`GET`, amit a `useFetch` csinál). Egy változtatáshoz metódus és törzs kell: `POST` létrehozni, `PATCH` néhány mezőt módosítani, `DELETE` törölni. Egy kis segéd, a `src/api.js`, JSON-t küld, és a hibát eldobott hibává alakítja,
így minden hívó `try`/`catch`-elhet:

```js file=src/api.js
import { fakeFetch } from './fakeApi.js'

// Változtatást (POST, PATCH, DELETE) küld JSON-ként. A válasszal teljesül, vagy a szerver üzenetével hibát dob.
export async function send(method, url, body) {
  const res = await fakeFetch(url, { method, body: body === undefined ? undefined : JSON.stringify(body) })
  const data = await res.json()
  if (!res.ok) throw new Error(data.message)
  return data
}
```

Ez megint a `fetch`: a második argumentum `{ method, body }`, a törzsnek pedig **szövegnek** kell lennie, ezért az objektum átmegy a `JSON.stringify`-on. A `POST` válasza a létrehozott bejegyzés (az `id`-val és a `createdAt`-tel, amit a szerver csinált).

### Írás és szerkesztés: egy űrlap

Az új bejegyzés és a szerkesztés ugyanaz az űrlap, csak az egyik üresen indul, a másik a mentett értékekkel. Tehát egy komponens, `src/components/PostForm.jsx`, egy `initial` propszal (`null` egy új bejegyzésnél). A `useState` hívások a kezdőértéküket az `initial`-ból veszik:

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
    if (title.trim() === '' || body.trim() === '') return setProblem('A cím és a szöveg kötelező.')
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
      setProblem(`A mentés nem sikerült: ${error.message}`)
      setSaving(false)
    }
  }
  // …lent a JSX
}
```

A címkéket egy szövegként gépeljük vesszőkkel ("react, notes"), és [[array]]-ként tároljuk: a `split(',')` vág, a `trim` és a `toLowerCase` rendbe teszi az egyes darabokat, a `filter(Boolean)` pedig eldobja az üreseket. Sikeres mentés után a `navigate` a bejegyzés oldalára visz. A `saving` letiltja a gombot, amíg a
(lassú) szerver válaszol, így egy dupla kattintás nem csinál két bejegyzést. Az űrlap JSX-e három feliratozott mező (cím, címkék, egy magas szövegmező), a hibaüzenet, valamint a Mentés és a Mégse gomb; a kész fájl a megoldásban van.

Az az oldal, ami dönt az "új" és a "szerkesztés" között, a `src/pages/Editor.jsx`. Szerkesztéskor a bejegyzést **az űrlap megjelenése előtt** be kell tölteni, mert a `useState(initial?.title)` a kezdőértékét csak egyszer olvassa. Így az űrlap csak akkor jelenik meg, ha az adat kész, a `key` pedig friss űrlapot indít,
ha a cím másik bejegyzésre változik:

```jsx file=src/pages/Editor.jsx
import { useParams } from 'react-router-dom'
import PostForm from '../components/PostForm.jsx'
import { useFetch } from '../useFetch.js'

// A /new üres űrlapot mutat; az /edit/:id előbb betölti a bejegyzést, aztán kitöltve mutatja az űrlapot.
function Editor() {
  const { id } = useParams()
  const { data: post, loading, error } = useFetch(id ? `/api/posts/${id}` : null)

  if (loading) return <p className="blog__status">Betöltés…</p>
  if (error) return <p className="blog__error">Ez a bejegyzés nem található.</p>
  return <PostForm key={id ?? 'new'} initial={post} />
}

export default Editor
```

(A `useFetch(null)` nem tölt be semmit, így a `/new`-nál nem tölt, és a `post` `null`.) Vedd fel a két útvonalat az `App.jsx`-ben, a `/new`-t és az `/edit/:id`-t, mindkettő `<Editor />`-ral, és egy menülinket: `<NavLink to="/new">Új bejegyzés</NavLink>`.

### Törlés, és a gombok egy bejegyzésen

A `PostPage`-ben, a szöveg alatt: egy Szerkesztés link (az `/edit/${id}`-ra) és egy Törlés gomb. A törlés nem vonható vissza, ezért előbb rákérdez a böngésző `window.confirm`-jével, aztán elküldi a `DELETE`-et, és visszamegy a listához:

```jsx file=src/pages/PostPage.jsx
const navigate = useNavigate()
const [problem, setProblem] = useState('')

const remove = async () => {
  if (!window.confirm('Biztosan törlöd ezt a bejegyzést?')) return
  try {
    await send('DELETE', `/api/posts/${id}`)
    navigate('/')
  } catch (failure) {
    setProblem(failure.message)
  }
}

// …a cikkben:
<div className="blog__actions">
  <Link className="blog__button blog__button--ghost" to={`/edit/${id}`}>Szerkesztés</Link>
  <button type="button" className="blog__button blog__button--ghost" onClick={remove}>Törlés</button>
</div>
{problem && <p className="blog__error">{problem}</p>}
```

:::check Ellenőrzés
"Új bejegyzés": töltsd ki a címet, a címkéket és a szöveget, Mentés: az új bejegyzés oldalán landolsz, és az első a listában. Szerkeszd: az űrlap ki van töltve; változtasd a címet, mentsd: az oldal mutatja a változást. Törlés: a megerősítés után a listán vagy, és a bejegyzés
eltűnt. Frissítsd az oldalt: a változtatásaid megvannak (a kamu szerver a böngészőben tartja őket). Próbálj üres címmel menteni: megjelenik az üzenet.
:::

### Markdown

A Markdown sima szöveg apró jelekkel: `# Címsor`, `**félkövér**`, `*dőlt*`, `` `kód` ``, `- listaelem`, `[link](cím)`, és a kód egy kerítéses blokkban. Egy kis olvasót mi magunk írunk (igazi projektekben könyvtárat használnak, de megírni a legjobb mód, hogy lásd, mi *a* Markdown): két lépésben dolgozik.

**1. lépés: blokkok.** Olvasd a szöveget soronként, és vágd blokkokra: címsorok, listák, kód, bekezdések. `src/markdown.js` (itt csak a címsor és a bekezdés szabálya látszik; a kész fájl a felsorolásokat, a számozott listákat és a kódkerítéseket is olvassa):

```js file=src/markdown.js
const isHeading = (line) => /^#{1,3}\s+/.test(line)

// Markdown szöveget blokkok listájává alakít, pl. { type: 'h2', text } vagy { type: 'p', text }.
export function parseBlocks(source) {
  const lines = source.replace(/\r/g, '').split('\n')
  const blocks = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    if (line.trim() === '') {
      i++
    } else if (isHeading(line)) {
      const [, hashes, text] = /^(#{1,3})\s+(.*)$/.exec(line)
      blocks.push({ type: `h${hashes.length}`, text })
      i++
    } else {
      // egy bekezdés az első üres sorig tart (vagy egy másik blokk kezdetéig)
      const paragraph = []
      while (i < lines.length && lines[i].trim() !== '' && !isHeading(lines[i])) paragraph.push(lines[i++])
      blocks.push({ type: 'p', text: paragraph.join(' ') })
    }
  }
  return blocks
}
```

A ciklusnak van egy **pozíciója**, az `i`, ami lefelé halad a sorokon; minden ág egy blokk sorait *fogyasztja el*, és az `i`-t túlviszi rajtuk. Egy szabályt kell betartani: minden ágnak előre kell mozgatnia az `i`-t, különben a ciklus sosem ér véget.

**2. lépés: soron belüli jelek.** Egy blokkon belül a `**félkövér**`, a `*dőlt*`, a `` `kód` `` és a linkek egy [[regular expression]]-nel találhatók meg. A `split` egy zárójeles csoportot tartalmazó mintával megtartja az illeszkedő részeket az eredményben, a *páratlan* helyeken, így a szöveg
váltakozik: "sima, találat, sima, találat…". A `src/components/Markdown.jsx` a blokkokat React elemekké alakítja, sosem HTML szöveggé, így egy bejegyzés nem tud szkriptet beinjektálni:

```jsx file=src/components/Markdown.jsx
import { parseBlocks } from '../markdown.js'

// **félkövér**, *dőlt*, `kód` és [szöveg](cím): a találatok a split páratlan helyeire kerülnek.
const INLINE = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/

// Csak normál címekből lesz link: sosem `javascript:` és hasonlók.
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

// Egy bejegyzés címe az oldal h2-je, ezért a Markdown címsorok h3-mal kezdődnek.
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

Most használd. A `PostPage`-ben a `split('\n\n')` bekezdéseket cseréld `<Markdown source={post.body} />`-ra. Az űrlapban pedig egy **élő előnézet** a mezők mellett, ami ugyanaz a komponens, amit az éppen gépelt szöveggel etetünk:

```jsx file=src/components/PostForm.jsx
<section className="blog__preview" aria-label="Előnézet">
  <h2>{title || 'Előnézet'}</h2>
  {body.trim() ? <Markdown source={body} /> : <p className="blog__status">Írj valamit a bal oldalon…</p>}
</section>
```

A `<form>`-ot és ezt a részt tedd együtt egy `<div className="blog__editor">`-ba (széles képernyőn két oszlop, telefonon egy: a CSS kész).

:::check Ellenőrzés
Az első bejegyzés szövege most valódi pontozott listát mutat, a "Say hello in the comments!" pedig bekezdésként; a "Why I keep state small" címsorokat, számozott listát, sötét kódblokkot és működő linket mutat. A szerkesztőben írd be: `# Hi`, majd egy új sorba
`**bold** and *italic*`: az előnézet követi minden leütést. Commitold a középső szintet.
:::

:::mistake Gyakori hiba
Az előnézeti szöveg gépelése lefagyasztja a fület. Szinte mindig egy végtelen ciklus a `parseBlocks`-ban: egy ág, ami nem mozgatta az `i`-t. Jó szokás: mielőtt egy ilyen ciklus feltételét megírod, kérdezd meg, "mit fogyaszt ez az ág?". És ne feledd, hogy a bekezdéseket egy *köztük lévő* üres sor választja
szét; két közvetlenül egymás alatti sor egy bekezdés lesz.
:::

## Haladó szint {level=3}

### Címkék és keresés

Minden bejegyzésnek vannak `tags`-ei (egy tömb). A bejegyzésen és a listán a címkék linkek a címke szerint szűrt listára: `/?tag=react`. A szűrők a címbe valók (lásd a 23. leckét): a `useSearchParams` olvassa és írja őket, így egy szűrt lista könyvjelzőzhető, és a Vissza gomb működik. Egy kis komponens,
`src/components/TagList.jsx`:

```jsx file=src/components/TagList.jsx
import { Link } from 'react-router-dom'

// Minden címke a rá szűrt listára linkel.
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

Tedd a `<TagList tags={post.tags} />`-t minden kártyára és a bejegyzés oldalára. A `Home`-ban a keresett szöveg és a címke a címből jön; a **keresést a szerver végzi** (a `/api/posts?q=...` a bejegyzés minden mezőjében keres), a címkeszűrő pedig egy sima `filter` azon, ami visszajött:

```jsx file=src/pages/Home.jsx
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

// A legújabb elöl, és csak a választott címkéjű bejegyzések.
const posts = (data ?? [])
  .filter((post) => !tag || post.tags?.includes(tag))
  .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

// …a lista fölött:
<input className="blog__input" type="search" value={q} placeholder="Keress a bejegyzésekben…" aria-label="Keresés"
  onChange={(event) => setParam('q', event.target.value)} />
{tag && <p className="blog__meta">Címke: {tag} <button type="button" onClick={() => setParam('tag', '')}>Szűrő törlése</button></p>}
```

A `replace: true` miatt a gépelés lecseréli a címet ahelyett, hogy betűnként új előzményt adna. Minden leütés újra kérdez a szervertől; a `useFetch` `ignore` jelzője megakadályozza, hogy egy lassú régi válasz felülírjon egy újabbat. (A 20. lecke `useDebounce`-a csökkentené a kérések számát.) Add hozzá még a "Nincs találat." üzenetet,
ha az `data` megérkezett, de a `posts` üres.

### Hozzászólások

Egy hozzászólás egy rekord a saját gyűjteményében, `/api/comments`: `{ postId, author, text }` (az `id`-t és a `createdAt`-et a szerver adja). A kamu szerver csak "az összes hozzászólást" ismeri, ezért a `Comments` mindet betölti, és **megtartja ennek a bejegyzésnek a hozzászólásait**. Egy igazi back end a szerveren szűrne (`/api/comments?postId=3`), és ezt
változtatnád meg legelőször. `src/components/Comments.jsx`:

```jsx file=src/components/Comments.jsx mark=8,14-17
function Comments({ postId }) {
  const { data, reload } = useFetch('/api/comments')
  const [author, setAuthor] = useState('')
  const [text, setText] = useState('')
  const [problem, setProblem] = useState('')

  // A kamu szervernek egy listája van az összes hozzászólásról: tartsd meg e bejegyzését, a legrégebbivel kezdve.
  const comments = (data ?? []).filter((comment) => comment.postId === postId).sort((a, b) => a.createdAt.localeCompare(b.createdAt))

  const submit = async (event) => {
    event.preventDefault()
    if (author.trim() === '' || text.trim() === '') return setProblem('Írd be a neved és a hozzászólást.')
    try {
      await send('POST', '/api/comments', { postId, author: author.trim(), text: text.trim() })
      setText('')
      setProblem('')
      reload()
    } catch (error) {
      setProblem(error.message)
    }
  }
  // …a JSX: egy címsor a darabszámmal, a lista, és egy kis űrlap (név, szöveg, Küldés)
}
```

Sikeres `POST` után az űrlap szövege törlődik, a `reload()` pedig újra elkéri a listát, így megjelenik az új hozzászólás. Mutasd a `<Comments postId={id} />`-t a cikk alatt a bejegyzés oldalán.

### Cím minden oldalnak

A böngészőfül minden oldalon ugyanazt mondja, hacsak nem változtatod, a cím pedig az, ami a könyvjelzőkben, az előzményekben és a keresési találatokban látszik. Egy [[custom hook]] beállítja, amíg egy oldal látszik, és **visszateszi a régit**, amikor az oldal elmegy, és erre való az effekt takarító függvénye. `src/usePageTitle.js`:

```js file=src/usePageTitle.js
import { useEffect } from 'react'

// Beállítja a böngészőfül címét, amíg a komponens a képernyőn van, aztán visszateszi a régit.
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

Használd a bejegyzés oldalán (a `post` az első renderelésnél még nincs betöltve, ezért a `post ?` ellenőrzés), a listában és a szerkesztőben pedig egy sima `usePageTitle('Workshop Notes')`-szel:

```jsx file=src/pages/PostPage.jsx
usePageTitle(post ? `${post.title} · Workshop Notes` : 'Workshop Notes')
```

:::check Ellenőrzés
Kattints a "react" címkére egy bejegyzésen: a lista csak a vele jelölt bejegyzéseket mutatja, a cím `#/?tag=react`, a "Szűrő törlése" pedig mindent visszahoz. Keress a "bread" szóra: csak az "A walk through the markets" marad. Nyiss meg egy bejegyzést: a fül címe a bejegyzés címe. Adj hozzá egy hozzászólást: lent megjelenik.
Frissíts: még mindig ott van. Törölj egy bejegyzést, amin hozzászólás van: eltűnik, a hozzászólásai pedig rejtve maradnak (egy már nem létező bejegyzéshez tartoznak, és pont ilyen maradékot kell egy igazi back endnek kitakarítania).
:::

:::try Próbáld ki
**Egy igazi back end, és bejelentkezés.** Minden, amit az app a szervertől kér, két helyen van: a `useFetch` (olvasás) és a `send` (írás). Cseréld a `fakeFetch`-et `fetch`-re, a címeket pedig egy igazi API címeire, és az oldalak nem változnak. Amit egy igazi back end hozzátesz, az a **ki**: egy bejelentkezés, hogy csak a szerző szerkeszthessen vagy törölhessen
egy bejegyzést, egy `userId` minden bejegyzésen és hozzászóláson, amit a **szerver** ellenőriz (sosem bízz a böngészőben, hogy megmondja, ki ő), és egy adatbázis a `localStorage` helyett. A hozzászólások szűrése a szerverre költözne (`?postId=`), a keresés pedig az adatbázisba. Egy másik jó következő lépés: tanítsd meg a Markdown olvasót képekre és idézetekre.
:::

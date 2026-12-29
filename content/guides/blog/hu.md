# Mit építünk?

Egy kis blog mindennel, ami egy bloghoz kell: egy **bejegyzéslista**, minden bejegyzésnek saját oldala, és lehetőség a bejegyzések **megírására, szerkesztésére és törlésére**. A bejegyzések **Markdownban** íródnak (egy mód, hogy a `**félkövér**`, a listák és a címsorok sima szövegként
legyenek leírva), az app pedig valódi címsorokká és listákká alakítja, gépelés közben élő előnézettel. Ráadásként: címkék, keresőmező, hozzászólások és minden oldalhoz megfelelő cím a böngészőfülön.

Itt az adat olyasmi, amit te **létrehozol**, nem csak olvasol. A kurzus kamu szervere *saját gyűjteményeket* tart: a `/api/posts`-on a `GET`, `POST`, `PATCH` és `DELETE` működik, és amit elmentesz, az túléli a frissítést. A hívások pont úgy néznek ki, mint egy igazi back endé, így az app
nem sokat változna, ha egy igazi jönne (a lecke utolsó doboza elmondja, mi változna).

:::levels
- Bejegyzések listája és egy oldal mindegyikhez, routinggal. | kb. 2 óra
- Új bejegyzés írása, egy meglévő szerkesztése és törlése, és a Markdown megjelenítése valódi címsorokként és listákként. | kb. 3 óra
- Címkék, keresés, hozzászólások és cím minden oldalhoz. | kb. 2 óra
:::

**Jó, ha előtte ismered** (ajánlott, de nem kötelező): állapot és props, űrlapok, `useEffect`, adatbetöltés `useFetch`-csel és React Router.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 26-blog/start https://github.com/mazsola739/rika-mentoring.git blog
cd blog
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `blog` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldal a "Workshop Notes" címet mutatja. A `src/App.css` kész (osztályok: `blog`, `blog__card`, `blog__tag`, `blog__editor`, …). A `src/seed.js` négy bejegyzést és két hozzászólást ad a kamu szervernek az induláshoz (Markdownban írva, a címkék tömbként); a `fakeApi.js` (a kamu szerver) és a `useFetch.js`
(adatbetöltő hook) készen ott van. A `react-router-dom` a `package.json`-ban van.
:::

### Az oldalak

Egy blognak most háromféle oldala van, később negyedik is. Mindegyiknek saját címe van. Egy **router** (`react-router-dom`) minden címhez a megfelelő oldalt mutatja; hash routingnál a cím a `#` utáni rész:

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

A `src/pages/Home.jsx` a `useFetch`-csel betölti a `/api/posts`-ot, és mindegyikhez mutat egy kártyát, a legújabbal kezdve (a dátum egy ISO szöveg, például `2026-02-03T18:30:00.000Z`, ami sima szövegként is helyesen rendeződik, ezért a `localeCompare` elég). A `useFetch` egy **hook** (`use`-zal kezdődő nevű függvény): `data`, `loading`, `error` és `reload` értékeket ad, így megmutathatunk egy betöltés- és egy hibasort:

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

A `fakeFetch` úgy működik, mint a böngésző `fetch`-e, ami kérést küld és visszaadja a választ: a második argumentum `{ method, body }`, a törzsnek pedig **szövegnek** kell lennie, ezért az objektum átmegy a `JSON.stringify`-on. A `POST` válasza a létrehozott bejegyzés (az `id`-val és a `createdAt`-tel, amit a szerver csinált).

### Írás és szerkesztés: egy űrlap

Az új bejegyzés és a szerkesztés ugyanaz az űrlap, csak az egyik üresen indul, a másik a mentett értékekkel. Tehát egy komponens, `src/components/PostForm.jsx`, egy `initial` propszal (`null` egy új bejegyzésnél). A **prop** olyan érték, amit a szülő ad át a komponensnek. A `useState` **állapotot** hoz létre: adatot, amire a komponens emlékszik, és amiből újrarajzol; itt a kezdőértékek az `initial`-ból jönnek:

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

  return (
    <form className="blog__form" onSubmit={submit}>
      <h2>{initial ? 'Bejegyzés szerkesztése' : 'Új bejegyzés'}</h2>
      <label className="blog__field">
        Cím
        <input className="blog__input" value={title} onChange={(event) => setTitle(event.target.value)} />
      </label>
      <label className="blog__field">
        Címkék (vesszővel elválasztva)
        <input className="blog__input" value={tags} onChange={(event) => setTags(event.target.value)} />
      </label>
      <label className="blog__field">
        Szöveg (Markdown)
        <textarea className="blog__input" rows={14} value={body} onChange={(event) => setBody(event.target.value)} />
      </label>
      {problem && <p className="blog__error">{problem}</p>}
      <div className="blog__actions">
        <button type="submit" className="blog__button" disabled={saving}>
          {saving ? 'Mentés…' : 'Mentés'}
        </button>
        <Link className="blog__button blog__button--ghost" to={initial ? `/post/${initial.id}` : '/'}>
          Mégse
        </Link>
      </div>
    </form>
  )
}

export default PostForm
```

A címkéket egy szövegként gépeljük vesszőkkel ("react, notes"), és [[array]]-ként tároljuk: a `split(',')` vág, a `trim` és a `toLowerCase` rendbe teszi az egyes darabokat, a `filter(Boolean)` pedig eldobja az üreseket. Sikeres mentés után a `navigate` a bejegyzés oldalára visz. A `saving` letiltja a gombot, amíg a
(lassú) szerver válaszol, így egy dupla kattintás nem csinál két bejegyzést. Az űrlap JSX-e három feliratozott mező (cím, címkék, egy magas szövegmező), a hibaüzenet, valamint a Mentés gomb és egy Mégse link.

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

```jsx file=src/App.jsx
// …a fájl tetejére, a többi import mellé:
import Editor from './pages/Editor.jsx'

// …a <nav>-ban:
<NavLink to="/" end>Bejegyzések</NavLink>
<NavLink to="/new">Új bejegyzés</NavLink>

// …a <Routes>-ban, a többi útvonal mellé:
<Route path="/new" element={<Editor />} />
<Route path="/edit/:id" element={<Editor />} />
```

### Törlés, és a gombok egy bejegyzésen

A `PostPage`-ben, a szöveg alatt: egy Szerkesztés link (az `/edit/${id}`-ra) és egy Törlés gomb. A törlés nem vonható vissza, ezért előbb rákérdez a böngésző `window.confirm`-jével, aztán elküldi a `DELETE`-et, és visszamegy a listához. Így néz ki ekkor a teljes `PostPage.jsx` (a `useState` és a `useNavigate` az új import, a `navigate`, a `problem` és a `remove` a komponensben, a gombok a cikk alján):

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
    if (!window.confirm('Biztosan törlöd ezt a bejegyzést?')) return
    try {
      await send('DELETE', `/api/posts/${id}`)
      navigate('/')
    } catch (failure) {
      setProblem(failure.message)
    }
  }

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
          <div className="blog__actions">
            <Link className="blog__button blog__button--ghost" to={`/edit/${id}`}>Szerkesztés</Link>
            <button type="button" className="blog__button blog__button--ghost" onClick={remove}>Törlés</button>
          </div>
          {problem && <p className="blog__error">{problem}</p>}
        </article>
      )}
    </>
  )
}

export default PostPage
```

:::check Ellenőrzés
"Új bejegyzés": töltsd ki a címet, a címkéket és a szöveget, Mentés: az új bejegyzés oldalán landolsz, és az első a listában. Szerkeszd: az űrlap ki van töltve; változtasd a címet, mentsd: az oldal mutatja a változást. Törlés: a megerősítés után a listán vagy, és a bejegyzés
eltűnt. Frissítsd az oldalt: a változtatásaid megvannak (a kamu szerver a böngészőben tartja őket). Próbálj üres címmel menteni: megjelenik az üzenet.
:::

### Markdown

A Markdown sima szöveg apró jelekkel: `# Címsor`, `**félkövér**`, `*dőlt*`, `` `kód` ``, `- listaelem`, `[link](cím)`, és a kód egy kerítéses blokkban. Egy kis olvasót mi magunk írunk (igazi projektekben könyvtárat használnak, de megírni a legjobb mód, hogy lásd, mi *a* Markdown): két lépésben dolgozik.

**1. lépés: blokkok.** Olvasd a szöveget soronként, és vágd blokkokra: címsorok, listák, kód, bekezdések. `src/markdown.js`. A kis `is…` függvények felismerik, milyen soron állunk. A kódblokk egy kerítéssel (három backtickkel kezdődő sorral) indul és zárul, ami közte van, változatlanul marad; a lista a szomszédos, azonos fajtájú sorokat veszi fel, és levágja róluk a `-` vagy `1.` jelet:

```js file=src/markdown.js
const isFence = (line) => line.startsWith('```')
const isHeading = (line) => /^#{1,3}\s+/.test(line)
const isBullet = (line) => /^[-*]\s+/.test(line)
const isNumbered = (line) => /^\d+\.\s+/.test(line)
const startsBlock = (line) => isFence(line) || isHeading(line) || isBullet(line) || isNumbered(line)

// Markdown szöveget blokkok listájává alakít:
// { type: 'h1'|'h2'|'h3'|'p'|'code', text } vagy { type: 'ul'|'ol', items: [text, ...] }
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
      i++ // a záró kerítés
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
      // egy bekezdés az első üres sorig tart (vagy egy másik blokk kezdetéig)
      const paragraph = []
      while (i < lines.length && lines[i].trim() !== '' && !startsBlock(lines[i])) paragraph.push(lines[i++])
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
// a fájl tetejére:
import Markdown from './Markdown.jsx'

// …a komponensen belül:
return (
  <div className="blog__editor">
    <form className="blog__form" onSubmit={submit}>
      <h2>{initial ? 'Bejegyzés szerkesztése' : 'Új bejegyzés'}</h2>
      <label className="blog__field">
        Cím
        <input className="blog__input" value={title} onChange={(event) => setTitle(event.target.value)} />
      </label>
      <label className="blog__field">
        Címkék (vesszővel elválasztva)
        <input className="blog__input" value={tags} onChange={(event) => setTags(event.target.value)} />
      </label>
      <label className="blog__field">
        Szöveg (Markdown)
        <textarea className="blog__input" rows={14} value={body} onChange={(event) => setBody(event.target.value)} />
      </label>
      {problem && <p className="blog__error">{problem}</p>}
      <div className="blog__actions">
        <button type="submit" className="blog__button" disabled={saving}>
          {saving ? 'Mentés…' : 'Mentés'}
        </button>
        <Link className="blog__button blog__button--ghost" to={initial ? `/post/${initial.id}` : '/'}>
          Mégse
        </Link>
      </div>
    </form>
    <section className="blog__preview" aria-label="Előnézet">
      <h2>{title || 'Előnézet'}</h2>
      {body.trim() ? <Markdown source={body} /> : <p className="blog__status">Írj valamit a bal oldalon…</p>}
    </section>
  </div>
)
```

A `<form>` és ez a rész együtt egy `<div className="blog__editor">`-ba kerül (széles képernyőn két oszlop, telefonon egy: a CSS kész). Importáld a komponenst a `PostForm.jsx` (és a `PostPage.jsx`, ahol az útvonal `../components/Markdown.jsx`) tetején, az űrlap teljes `return`-je pedig így néz ki:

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

Minden bejegyzésnek vannak `tags`-ei (egy tömb). A bejegyzésen és a listán a címkék linkek a címke szerint szűrt listára: `/?tag=react`. A szűrők a címbe valók: a router `useSearchParams` hookja a `?` utáni részt olvassa és írja, így egy szűrt lista könyvjelzőzhető, és a Vissza gomb működik. Egy kis komponens,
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

Tedd a `<TagList tags={post.tags} />`-t minden kártyára (a dátum alá) és a bejegyzés oldalára (szintén a dátum alá), és mindkét fájlban importáld (mindkét fájl teljes változata lejjebb látható). A `Home`-ban a keresett szöveg és a címke a címből jön; a **keresést a szerver végzi** (a `/api/posts?q=...` a bejegyzés minden mezőjében keres), a címkeszűrő pedig egy sima `filter` azon, ami visszajött. A teljes `Home.jsx`:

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

  // A legújabb elöl, és csak a választott címkéjű bejegyzések.
  const posts = (data ?? [])
    .filter((post) => !tag || post.tags?.includes(tag))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  return (
    <>
      <input className="blog__input" type="search" value={q} placeholder="Keress a bejegyzésekben…" aria-label="Keresés"
        onChange={(event) => setParam('q', event.target.value)} />
      {tag && <p className="blog__meta">Címke: {tag} <button type="button" onClick={() => setParam('tag', '')}>Szűrő törlése</button></p>}
      {loading && <p className="blog__status">Betöltés…</p>}
      {error && (
        <p className="blog__error">
          {error} <button type="button" className="blog__button blog__button--ghost" onClick={reload}>Újra</button>
        </p>
      )}
      {data && posts.length === 0 && <p className="blog__status">Nincs találat.</p>}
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

A `replace: true` miatt a gépelés lecseréli a címet ahelyett, hogy betűnként új előzményt adna. Minden leütés újra kérdez a szervertől; a `useFetch` `ignore` jelzője megakadályozza, hogy egy lassú régi válasz felülírjon egy újabbat. (Ha a kérdéssel megvárnánk, amíg a gépelés megáll, ez a *debounce*, kevesebb kérés menne.) Add hozzá még a "Nincs találat." üzenetet,
ha az `data` megérkezett, de a `posts` üres.

### Hozzászólások

Egy hozzászólás egy rekord a saját gyűjteményében, `/api/comments`: `{ postId, author, text }` (az `id`-t és a `createdAt`-et a szerver adja). A kamu szerver csak "az összes hozzászólást" ismeri, ezért a `Comments` mindet betölti, és **megtartja ennek a bejegyzésnek a hozzászólásait**. Egy igazi back end a szerveren szűrne (`/api/comments?postId=3`), és ezt
változtatnád meg legelőször. `src/components/Comments.jsx`:

```jsx file=src/components/Comments.jsx mark=12,18-21
import { useState } from 'react'
import { send } from '../api.js'
import { useFetch } from '../useFetch.js'

function Comments({ postId }) {
  const { data, loading, reload } = useFetch('/api/comments')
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

  return (
    <section className="blog__form">
      <h3>{comments.length} hozzászólás</h3>
      {loading && !data && <p className="blog__status">Betöltés…</p>}
      {data && comments.length === 0 && <p className="blog__status">Még nincs hozzászólás.</p>}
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
          A neved
          <input className="blog__input" value={author} onChange={(event) => setAuthor(event.target.value)} />
        </label>
        <label className="blog__field">
          Hozzászólás
          <textarea className="blog__input" rows={3} value={text} onChange={(event) => setText(event.target.value)} />
        </label>
        {problem && <p className="blog__error">{problem}</p>}
        <div className="blog__actions">
          <button type="submit" className="blog__button">Küldés</button>
        </div>
      </form>
    </section>
  )
}

export default Comments
```

Sikeres `POST` után az űrlap szövege törlődik, a `reload()` pedig újra elkéri a listát, így megjelenik az új hozzászólás. A `submit` alatti JSX egy címsor a darabszámmal, a lista és egy kis űrlap. Mutasd a `<Comments postId={id} />`-t a cikk alatt a bejegyzés oldalán; két egymás melletti elemnek burkoló kell, az üres `<>…</>`. A teljes `PostPage.jsx` a `TagList`-tel, a `Markdown`-nal és a hozzászólásokkal:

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
    if (!window.confirm('Biztosan törlöd ezt a bejegyzést?')) return
    try {
      await send('DELETE', `/api/posts/${id}`)
      navigate('/')
    } catch (failure) {
      setProblem(failure.message)
    }
  }

  return (
    <>
      <Link to="/">← Vissza a bejegyzésekhez</Link>
      {loading && <p className="blog__status">Betöltés…</p>}
      {error && <p className="blog__error">Ez a bejegyzés nem található.</p>}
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
              <Link className="blog__button blog__button--ghost" to={`/edit/${id}`}>Szerkesztés</Link>
              <button type="button" className="blog__button blog__button--ghost" onClick={remove}>Törlés</button>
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

### Cím minden oldalnak

A böngészőfül minden oldalon ugyanazt mondja, hacsak nem változtatod, a cím pedig az, ami a könyvjelzőkben, az előzményekben és a keresési találatokban látszik. Egy [[custom hook]] beállítja, amíg egy oldal látszik, és **visszateszi a régit**, amikor az oldal elmegy, és erre való az effekt takarító függvénye. (Az effekt, a `useEffect`, olyan kód, ami a komponens kirajzolása után fut; a visszaadott takarító függvény a következő futás előtt és a komponens eltűnésekor fut le.) `src/usePageTitle.js`:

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

Használd a bejegyzés oldalán (a `post` az első renderelésnél még nincs betöltve, ezért a `post ?` ellenőrzés), a listában és a szerkesztőben pedig egy sima `usePageTitle('Workshop Notes')`-szel. Az `Editor.jsx`-ben a hívás az `if` sorok **fölé** kerüljön, mert egy hookot minden rajzoláskor ugyanúgy meg kell hívni, egy korai `return` után nem lehet:

```jsx file=src/pages/PostPage.jsx
// a fájl tetejére:
import { usePageTitle } from '../usePageTitle.js'

// …a komponensen belül:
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

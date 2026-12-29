# Mit építünk?

Egy jegyzetalkalmazás: jegyzetet írsz címmel, az összeset kártyákon látod, törlöd, amelyikre nincs szükséged, keresel közöttük, és látod, mikor
született mindegyik. A jegyzetek az első olyan app, ahol az adat **fontos szöveg**, ezért nagyobb gonddal bánunk vele: törlés előtt rákérdezünk,
a jegyzeteket a böngészőben tartjuk, és rendesen kezeljük a dátumokat.

:::levels
- Jegyzetek írása, megjelenítése kártyákon, törlése. | kb. 1,5 óra
- Dátumok, keresőmező, és a böngészőben mentett jegyzetek. | kb. 1,5 óra
- Jegyzet szerkesztése, élő szószámláló, és a legutóbbi módosítás elöl. | kb. 1,5 óra
:::

**Jó, ha ismered (ajánlott, nem kötelező):** komponensek, állapot, listák, űrlapok. Mindegyiket elmagyarázzuk, amikor először előkerül.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 11-notes/start https://github.com/mazsola739/rika-mentoring.git notes-app
cd notes-app
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `notes-app` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldalon a „Notes” cím látszik. A feladat hozza az `src/App.css` fájlt (a kész `notes`, `notes__form`, `notes__card`, … osztályokkal) és az
`src/useLocalStorage.js` fájlt (egy kész [[hook]], amely egy értéket a böngészőben tart meg; a közép szinten használjuk).
:::

### Az űrlap

Egy jegyzet: `{ id, title, body }`. Megírásához egy cím mező és egy nagyobb szövegdoboz kell; mindkettő vezérelt mező, és az űrlap tartja őket. Az űrlap a szöveget [[állapot|state]]-ben (`useState`) őrzi: ez egy érték, amely a rajzolások között megmarad, és ha a beállító függvényével megváltoztatod, a képernyő újrarajzolódik. A vezérelt mező az állapot tartalmát mutatja, és minden változást `onChange`-dzsel visszaír. Az `onSave` egy [[prop|props]]: bemenet, amelyet a komponens attól kap, aki használja. Az
elküldéskor (`onSubmit`; az `event.preventDefault()` megakadályozza, hogy a böngésző újratöltse az oldalt) az űrlap felad egy kész jegyzetet. A cím nélküli jegyzet kap egyet („Névtelen”), a teljesen üres jegyzetet pedig nem mentjük. Hozd
létre a `src/components/NoteForm.jsx` fájlt:

```jsx file=src/components/NoteForm.jsx mark=1,3-5,7-13,15-38,40
import { useState } from 'react'

function NoteForm({ onSave }) {
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')

  const submit = (event) => {
    event.preventDefault()
    if (title.trim() === '' && body.trim() === '') return
    onSave({ title: title.trim() || 'Névtelen', body: body.trim() })
    setTitle('')
    setBody('')
  }

  return (
    <form className="notes__form" onSubmit={submit}>
      <input
        className="notes__field"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="Cím"
        aria-label="Cím"
      />
      <textarea
        className="notes__field"
        value={body}
        onChange={(event) => setBody(event.target.value)}
        placeholder="Írd ide a jegyzetet…"
        aria-label="Írd ide a jegyzetet…"
      />
      <div className="notes__actions">
        <button type="submit" className="notes__button">
          Jegyzet mentése
        </button>
      </div>
    </form>
  )
}

export default NoteForm
```

A `<textarea>` ugyanúgy vezérelt, mint az `<input>`: Reactban a szövegét a `value`-ból veszi, nem abból, ami a címkéi között áll. A
`title.trim() || 'Névtelen'` azt jelenti: „a megvágott cím, vagy a »Névtelen«, ha az üres”: a `||` a másodikat veszi, ha az első üres szöveg.

### Kártyák

Minden jegyzet kártyán látszik. A kártya csak mutat, és jelzi a törlőgomb kattintását. Hozd létre a `src/components/NoteCard.jsx` fájlt:

```jsx file=src/components/NoteCard.jsx mark=1-16,18
function NoteCard({ note, onDelete }) {
  return (
    <li>
      <article className="notes__card">
        <h3 className="notes__card-title">{note.title}</h3>
        <p className="notes__card-body">{note.body}</p>
        <footer className="notes__card-foot">
          <span />
          <button type="button" className="notes__link notes__link--danger" onClick={onDelete}>
            Törlés
          </button>
        </footer>
      </article>
    </li>
  )
}

export default NoteCard
```

Az `<article>` a megfelelő elem egy önálló darabhoz, mint egy jegyzet, a `<footer>` pedig lezárhatja. A kártya szövege megtartja a sortöréseidet, mert a CSS-ben
`white-space: pre-wrap` van. Most az `App` tartja a listát. Az új jegyzetek a tömb **elejére** kerülnek, így a legújabb van felül: A `map` minden jegyzetből kártyát készít, és mindegyik kap egy `key`-t: egyedi értéket, amelyről a React megkülönbözteti a lista elemeit.

```jsx file=src/App.jsx mark=1,3-4,7,9,11-14,19-32
import { useState } from 'react'
import './App.css'
import NoteCard from './components/NoteCard.jsx'
import NoteForm from './components/NoteForm.jsx'

function App() {
  const [notes, setNotes] = useState([])

  const addNote = ({ title, body }) => setNotes([{ id: crypto.randomUUID(), title, body }, ...notes])

  const deleteNote = (id) => {
    if (!window.confirm('Biztosan törlöd ezt a jegyzetet?')) return
    setNotes(notes.filter((note) => note.id !== id))
  }

  return (
    <main className="notes">
      <h1 className="notes__title">Notes</h1>
      <div className="notes__layout">
        <NoteForm onSave={addNote} />
        <div className="notes__main">
          {notes.length === 0 ? (
            <p className="notes__empty">Még nincs jegyzet. Írd meg az elsőt!</p>
          ) : (
            <ul className="notes__list">
              {notes.map((note) => (
                <NoteCard key={note.id} note={note} onDelete={() => deleteNote(note.id)} />
              ))}
            </ul>
          )}
        </div>
      </div>
    </main>
  )
}

export default App
```

A `window.confirm(…)` a böngésző beépített kérdésdoboza: `true`-t ad, ha a felhasználó az OK-ra nyom. Egy jegyzetben sok írás lehet, a törölt jegyzet pedig
elveszett, így megér egy plusz kattintást. A `[{ … }, ...notes]` új tömb, az új jegyzettel elöl, utána az összes régivel.

:::check Ellenőrzés
Írj címet és szöveget, nyomd meg a „Jegyzet mentése” gombot: egy kártya jelenik meg jobbra, az űrlap pedig kiürül. Adj hozzá egy másodikat: az kerül felülre. Kattints a Törlésre: a böngésző rákérdez, a
„Mégse” megtartja a jegyzetet. Írj két sort a szövegdobozba: a kártya mindkettőt mutatja. A kezdő szint kész: commitold.
:::

## Közép szint {level=2}

### Dátumok

Minden jegyzet mondja meg, mikor született. A pillanatot szövegként tároljuk a szabványos formában (`'2026-10-03T14:05:09.000Z'`, a `new Date().toISOString()` készíti):
mindenhol ugyanaz, sima szövegként is helyesen rendeződik, és túléli a böngészőbe mentést, amely csak szöveget őriz. Az embereknek az `Intl.DateTimeFormat`-tal olvasható alakra hozzuk, amely a
látogató nyelvének megfelelően írja a dátumot. Hozd létre a `src/formatDate.js` fájlt:

```js file=src/formatDate.js mark=2,4
// Egy dátum embereknek: „2026. okt. 3. 16:05”, a látogató böngészőjének nyelvén.
const formatter = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })

export const formatDate = (iso) => formatter.format(new Date(iso))
```

Az `undefined` azt jelenti: „a böngésző saját nyelve”; írhatnál `'en-GB'`-t vagy `'hu-HU'`-t is egy nyelv kikényszerítéséhez. A formázót egyszer, a függvényen kívül készítjük, mert a készítése
lassabb, mint a használata. A jegyzetek kapnak egy `createdAt`-ot, a kártya pedig mutatja. A `dateTime` attribútumú `<time>` elem a gépeknek mondja meg a pontos pillanatot, az emberek pedig a benne lévő szöveget olvassák:

```jsx file=src/App.jsx mark=1-4
const addNote = ({ title, body }) => {
  const now = new Date().toISOString()
  setNotes([{ id: crypto.randomUUID(), title, body, createdAt: now }, ...notes])
}
```

```jsx file=src/components/NoteCard.jsx mark=1,4-6
import { formatDate } from '../formatDate.js'

// …a láblécben, az üres span helyett:
<span>
  Létrehozva: <time dateTime={note.createdAt}>{formatDate(note.createdAt)}</time>
</span>
```

:::check Ellenőrzés
Egy új jegyzet „Létrehozva: 2026. okt. 3. 16:05” feliratot mutat (a te nyelveden és időzónádban). Ha a lap fehér lesz, frissítsd: a lépés előtt írt
jegyzeteknek nincs dátumuk, de még nincsenek elmentve, így a frissítéssel eltűnnek. (Ugyanez igaz a következő lépésekre: töröld a tesztjegyzeteket, valahányszor új tulajdonság érkezik, vagy töröld a mentett adatot a fejlesztői eszközökben.)
:::

### Keresés

Sok jegyzetnél keresel. A doboz szövege állapot, a mutatott lista pedig **származtatott**: azok a jegyzetek, amelyek címében vagy szövegében benne van a keresett szó. A jegyzeteket
magukat sosem módosítjuk, így a doboz kiürítése mindent visszahoz. Mindkét oldalt kisbetűssé tesszük, hogy a nagybetűk ne számítsanak, az `includes('')` pedig bármilyen szövegre igaz, így az üres doboz
külön eset nélkül mindent mutat:

```jsx file=src/App.jsx mark=2,5-6,9-17,20
// …az App-ban:
const [query, setQuery] = useState('')

// A kereséshez illő jegyzetek.
const needle = query.trim().toLowerCase()
const visible = notes.filter((note) => `${note.title} ${note.body}`.toLowerCase().includes(needle))

// …a „notes__main” divben, a lista fölött:
<input
  className="notes__field"
  type="search"
  value={query}
  onChange={(event) => setQuery(event.target.value)}
  placeholder="Keresés a jegyzetekben"
  aria-label="Keresés a jegyzetekben"
/>
<p className="notes__count">{visible.length} / {notes.length} jegyzet</p>

// …a lista a `visible`-t mutatja, az üres üzenet pedig megkülönbözteti a két esetet:
<p className="notes__empty">{notes.length === 0 ? 'Még nincs jegyzet. Írd meg az elsőt!' : 'Nincs találat.'}</p>
```

Az üres üzenet feltételéhez használd a `visible.length === 0`-t, és a `visible`-n menj végig a `map`-pel.

:::check Ellenőrzés
Írj három jegyzetet, és gépeld be az egyik egy szavát a dobozba: csak az a kártya marad, a számláló pedig „1 / 3 jegyzet”. Töröld a dobozt: mind a három visszajön.
:::

### Mentett jegyzetek

A jegyzet az az egy dolog, amelyet nem szabad elveszíteni. A `useState` helyett használd a feladat hookját:

```jsx file=src/App.jsx mark=1,4
import { useLocalStorage } from './useLocalStorage.js'

// …az App-ban, a useState([]) helyett:
const [notes, setNotes] = useLocalStorage('notes-list', [])
```

:::check Ellenőrzés
Írj egy jegyzetet, frissítsd az oldalt, zárd be és nyisd meg újra a fület: a jegyzetek ott vannak, a dátumaikkal együtt. A `query` sima `useState`: a keresés
minden alkalommal üresen indul, ahogy kell.
:::

## Haladó szint {level=3}

### Jegyzet szerkesztése

Egy igazi jegyzetapp lehetővé teszi egy jegyzet módosítását. Az űrlapot újrahasználjuk: új és meglévő jegyzetet is mutathat. Az `App` megjegyzi a szerkesztett jegyzet `id`-jét (`null`, ha
nincs), az `editing` pedig az a jegyzet, a listából előkeresve (a `?? null` `null`-t ad, ha a `find` nem talál semmit). A kártyán a „Szerkesztés” az id-t beállítja, és az űrlap megkapja a jegyzetet. Az űrlap a mezőit a
jegyzetből indítja: a `note?.title ?? ''` jelentése „a jegyzet címe, vagy üres szöveg, ha nincs jegyzet” (a `?.` biztonságosan olvassa egy olyasvalami tulajdonságát, ami lehet `null`). Gépelés közben a
szavakat is számolja: ez származtatott érték, bármilyen szóközsorozatnál (`/\s+/`) darabolva:

```jsx file=src/components/NoteForm.jsx mark=2-5,11-14
// A `note` a szerkesztett jegyzet, vagy null egy újnál.
function NoteForm({ note, onSave, onCancel }) {
  const [title, setTitle] = useState(note?.title ?? '')
  const [body, setBody] = useState(note?.body ?? '')
  const words = body.trim() === '' ? 0 : body.trim().split(/\s+/).length

  const submit = (event) => {
    event.preventDefault()
    if (title.trim() === '' && body.trim() === '') return
    onSave({ title: title.trim() || 'Névtelen', body: body.trim() })
    if (!note) {
      setTitle('')
      setBody('')
    }
  }

  // …a return marad, ahogy volt, az alábbi változtatásokkal
}
```

A JSX-ben a számláló a szövegdoboz alá kerül, a fő gomb a módtól függően váltja a szövegét, és szerkesztés közben megjelenik egy Mégse gomb:

```jsx file=src/components/NoteForm.jsx mark=1,4,6-10
<p className="notes__words">{words} szó</p>
// …
<button type="submit" className="notes__button">
  {note ? 'Jegyzet frissítése' : 'Jegyzet mentése'}
</button>
{note && (
  <button type="button" className="notes__button notes__button--ghost" onClick={onCancel}>
    Mégse
  </button>
)}
```

A mezők csak **egyszer** indulnak a jegyzetből, amikor a komponens létrejön. Hogy egy másik jegyzetre újrainduljanak, egy `key`-trükköt használunk: `key={editing?.id ?? 'new'}` az űrlapon. Más jegyzet más `key`-t
jelent, más `key` pedig vadonatúj űrlapot friss állapottal. Az `App`-ban:

```jsx file=src/App.jsx mark=1-2,4-12,15,18
const [editingId, setEditingId] = useState(null)
const editing = notes.find((note) => note.id === editingId) ?? null

const saveNote = ({ title, body }) => {
  const now = new Date().toISOString()
  if (editing) {
    setNotes(notes.map((note) => (note.id === editing.id ? { ...note, title, body, updatedAt: now } : note)))
    setEditingId(null)
  } else {
    setNotes([{ id: crypto.randomUUID(), title, body, createdAt: now, updatedAt: now }, ...notes])
  }
}

// …az űrlap a JSX-ben:
<NoteForm key={editing?.id ?? 'new'} note={editing} onSave={saveNote} onCancel={() => setEditingId(null)} />

// …a kártya pedig kap egy módot a szerkesztés indítására:
<NoteCard key={note.id} note={note} editing={note.id === editingId} onEdit={() => setEditingId(note.id)} onDelete={() => deleteNote(note.id)} />
```

A `saveNote` most mindkét feladatot végzi: egy `map`, amely a szerkesztett jegyzetet egy módosított másolatra cseréli új `updatedAt`-tal, vagy az eddigi „hozzáadás az elejére”, amely szintén beállítja az `updatedAt`-ot. A `NoteCard`-ban egy második
link az `onEdit`-et hívja, a kártya pedig `is-editing` osztályt kap, amíg éppen azt szerkesztik. A szerkesztett jegyzet törlése az űrlapot is zárja: add hozzá a `deleteNote`-hoz az
`if (id === editingId) setEditingId(null)` sort.

A teljes `NoteCard` most így néz ki (az új prop az `editing` és az `onEdit`):

```jsx file=src/components/NoteCard.jsx mark=3,6,12,15-17
import { formatDate } from '../formatDate.js'

function NoteCard({ note, editing, onEdit, onDelete }) {
  return (
    <li>
      <article className={editing ? 'notes__card is-editing' : 'notes__card'}>
        <h3 className="notes__card-title">{note.title}</h3>
        <p className="notes__card-body">{note.body}</p>
        <footer className="notes__card-foot">
          <span>
            Létrehozva: <time dateTime={note.createdAt}>{formatDate(note.createdAt)}</time>
          </span>
          <button type="button" className="notes__link" onClick={onEdit}>
            Szerkesztés
          </button>
          <button type="button" className="notes__link notes__link--danger" onClick={onDelete}>
            Törlés
          </button>
        </footer>
      </article>
    </li>
  )
}

export default NoteCard
```

:::check Ellenőrzés
Kattints a „Szerkesztés” gombra egy kártyán: az űrlap megtelik a címével és a szövegével, a gomb „Jegyzet frissítése” feliratú, és megjelenik a „Mégse”. Módosítsd a szöveget, és frissíts: a kártya változik. Kattints a
„Szerkesztés” gombra egy másik kártyán szerkesztés közben: az űrlap arra a jegyzetre vált.
:::

### A legutóbbi módosítás elöl

Egy szerkesztett jegyzet emelkedjen felülre, a kártya pedig „Módosítva” feliratot mutasson a „Létrehozva” helyett. A keresés eredménye `updatedAt` szerint rendeződik: az ISO-dátumok szövegek, és az ebben a formában írt szöveg időrendben rendeződik,
így a `localeCompare` elég. A korábban mentett jegyzeteknek még nincs `updatedAt`-juk, ezért a `??` olyankor a `createdAt`-ot veszi. A `filter` másolatot készített, így a `sort` biztonságos:

```jsx file=src/App.jsx mark=3
const visible = notes
  .filter((note) => `${note.title} ${note.body}`.toLowerCase().includes(needle))
  .sort((a, b) => (b.updatedAt ?? b.createdAt).localeCompare(a.updatedAt ?? a.createdAt))
```

```jsx file=src/components/NoteCard.jsx mark=1,4
const changed = note.updatedAt !== undefined && note.updatedAt !== note.createdAt

// …a láblécben:
{changed ? 'Módosítva' : 'Létrehozva'}: <time dateTime={changed ? note.updatedAt : note.createdAt}>{formatDate(changed ? note.updatedAt : note.createdAt)}</time>
```

:::check Ellenőrzés
Szerkeszd a legrégebbi jegyzetet: felugrik a tetejére, és „Módosítva:” feliratot mutat az új idővel.
:::

:::try Próbáld ki
Adj egy jegyzethez „kitűzést”: egy `pinned` tulajdonságot, és rendezd előre a kitűzötteket (`Number(b.pinned) - Number(a.pinned) || …`). Vagy adj színeket: egy kis `<select>` az űrlapon, amely egy `color` tulajdonságot állít, a kártya pedig háttérként használja.
:::

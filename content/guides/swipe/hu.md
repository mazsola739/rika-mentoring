# Mit építünk?

Egy swipe-os választó, olyan, ami eldönti, mit nézzünk ma este vagy mit főzzünk. Egy pakli kártya, egy legfelül: **húzd jobbra**, ha tetszik, **balra**, ha nem. A kártya megdől húzás közben, egy nagy IGEN vagy NEM bélyeg halványul elő, és egy kártya, amit a vonalon túl engedsz el, elrepül, míg a következő feljön. Két gomb és a nyílbillentyűk ugyanezt teszik. Válthatsz filmek és ételek között (mindkettő a hamis szerverről jön), visszavonhatsz egy húzást, szűrheted a paklit, és vezethetsz egy kedvenclistát. Az utolsó szint egy **szobát** ad hozzá: két böngészőfül ugyanazzal a szobanévvel élőben megosztja a kedvelését, és amit mindketten kedveltek, egyezésként jelenik meg.

:::levels
- A kártyák betöltése, egyenként mutatása, igen / nem gombok, kedvenclista. | kb. 1,5 óra
- Húzás pointer eseményekkel, egy kártyapakli, visszavonás, mentés, filmek vagy ételek. | kb. 2,5 óra
- Szűrők és egy közös szoba, ami megtalálja az egyezéseket. | kb. 1,5 óra
:::

**Jó, ha ismered** (ajánlott, de nem feltétel): állapot és effektek, adatok betöltése, `localStorage` és pointer események.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 41-swipe/start https://github.com/mazsola739/rika-mentoring.git swipe
cd swipe
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `swipe` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldal a „Swipe Picker” címet mutatja. A `src/App.css` kész (osztályok: `swipe`, `swipe__deck`, `swipe__card`, `swipe__round`, …). A `src/cards.js` betölt egy paklit, a `src/fakeApi.js` a hamis szerver, a `src/useLocalStorage.js` pedig a mentő hook.
:::

### Kétféle kártya, egy alak

Nyisd meg a `src/cards.js` fájlt. A szerver ismer filmeket (`title`, `year`, `rating`, `overview`, `poster`) és ételeket (`name`, `category`, `area`, `instructions`, `image`). A kártyáinkat ez nem érdekli: mindkettő **egyetlen alakra** változik, `{ id, title, line, text, image, tag }`, egy helyen, így minden ezutáni komponens figyelmen kívül hagyhatja a különbséget. A filmek lapokban érkeznek, ezért a `loadDeck` beolvassa az első lapot, aztán a többit egyszerre a `Promise.all`-lal és a `flatMap`-pel. Az `id` a fajtával kezdődik (`movies:1`, `meals:1`), mert a két listának is van egyes sorszámú eleme, és később közös helyen fogják tartani a kedveléseket.

### Betöltés és az első kártya

A kódban a függvényeket [[arrow function|nyílfüggvényként]] írjuk: a `const Name = () => { … }` ugyanazt csinálja, mint a `function Name() { … }`, és ha a törzs egyetlen kifejezés, azt `return` nélkül adja vissza.

A betöltés egy bevált mintát követ. A `useState` megőriz egy értéket, és ha változik, a React újrarajzolja a komponenst; itt egy `status`-t tart. A `useEffect` a kirajzolás után futtat kódot, és újra, ha a listájában lévő érték (`[attempt]`) változik: lekéri a kártyákat, egy `cancelled` őr eldobja a későn érkező választ, egy újrapróbáló gomb pedig újrakezdi. Az app tartja a paklit és egy listát arról, mit **láttál** már (`{ id, liked }`, a legrégebbivel elöl). A megmaradt kártyák azok, amiket még nem láttál, a kedvencek pedig ugyanebből a listából származnak, így egyetlen igazságforrás van:

```jsx file=src/App.jsx
import { useEffect, useState } from 'react'
import './App.css'
import { loadDeck } from './cards.js'

const App = () => {
  const [deck, setDeck] = useState({ status: 'loading', cards: [] })
  const [attempt, setAttempt] = useState(0)
  const [seen, setSeen] = useState([])

  useEffect(() => {
    let cancelled = false
    setDeck({ status: 'loading', cards: [] })
    loadDeck('movies')
      .then((cards) => !cancelled && setDeck({ status: 'ready', cards }))
      .catch(() => !cancelled && setDeck({ status: 'error', cards: [] }))
    return () => {
      cancelled = true
    }
  }, [attempt])

  const seenIds = seen.map((entry) => entry.id)
  const remaining = deck.cards.filter((card) => !seenIds.includes(card.id))
  const liked = deck.cards.filter((card) => seen.some((entry) => entry.id === card.id && entry.liked))
  const top = remaining[0]

  const swipe = (card, isLike) => setSeen([...seen, { id: card.id, liked: isLike }])
  // …
}

export default App
```

Az `attempt` egy szám, ami csak azért van, hogy változtassuk: a növelése újrafuttatja az effektet, így működik az „Újra” gomb. A következő rész az `App`-on belül a `// …` sor helyére kerül (az `export default App` marad a fájl végén). A JSX-ben egy kártya a két gombbal:

```jsx file=src/App.jsx
return (
  <main className="swipe">
    <h1 className="swipe__title">Válogató</h1>

    {deck.status === 'loading' && <p className="swipe__empty">A kártyák töltése…</p>}
    {deck.status === 'error' && (
      <p className="swipe__empty">
        A kártyák nem töltődtek be.{' '}
        <button type="button" className="swipe__button" onClick={() => setAttempt(attempt + 1)}>
          Újra
        </button>
      </p>
    )}

    {deck.status === 'ready' && (
      <div className="swipe__deck">
        <div className="swipe__stack">
          {top ? (
            <article className="swipe__card swipe__card--top">
              <img className="swipe__image" src={top.image} alt="" />
              <div className="swipe__body">
                <h2 className="swipe__name">{top.title}</h2>
                <p className="swipe__line">{top.line}</p>
                <p className="swipe__text">{top.text}</p>
              </div>
            </article>
          ) : (
            <p className="swipe__done">Elfogytak a kártyák.</p>
          )}
        </div>
        <div className="swipe__buttons">
          <button type="button" className="swipe__round swipe__round--nope" aria-label="Nem kérem" disabled={!top} onClick={() => swipe(top, false)}>
            ✕
          </button>
          <button type="button" className="swipe__round swipe__round--like" aria-label="Tetszik" disabled={!top} onClick={() => swipe(top, true)}>
            ♥
          </button>
        </div>
      </div>
    )}
  </main>
)
```

Adj alá egy kedvenclistát (egy `<ul className="swipe__list">`, közvetlenül a `</main>` elé): a `liked` minden kártyájához egy `<li key={card.id} className="swipe__item">` sor egy kis `<img className="swipe__thumb">`-bal és a címmel.

:::check Ellenőrzés
Egy pillanat múlva megjelenik az első filmkártya poszterrel, évvel és értékeléssel. A „Tetszik” és a „Nem kérem” a következő kártyát hozza; a kedveltek a kedvenclistában gyűlnek. Az utolsó kártya után az „Elfogytak a kártyák.” jelenik meg, és mindkét gomb le van tiltva. A kezdő szint kész: commitold.
:::

:::mistake Gyakori hiba
Külön `liked` listát **és** egy indexet tartani a paklihoz, és mindkettőt frissíteni. A két lista, aminek egyeznie kell, előbb-utóbb eltér. Egy lista arról, mi történt (`seen`), és minden más belőle számolva: ez nem tud eltérni.
:::

## Közép szint {level=2}

### Húzás a mutatóval

Egy komponens [[props]]-ként kapja a bemeneteit (itt `card`, `leaving` és `onLeave`). A `useRef` egy doboz, ami úgy őriz meg egy értéket (itt azt, honnan indult a húzás), hogy semmit nem rajzol újra.

Három pointer eseményt használunk, amelyek egérrel, tollal és ujjal egyformán működnek: **down** (lenyomás), **move** (mozgás) és **up** (elengedés). A lényeg az, hogy mit **jelentenek** a számok. Amíg a mutató lenyomva van, a kártya követi: `translate` annyival, amennyit elmozdult, és `rotate` egy kicsivel többel, minél messzebb van, ez adja a dőlést. Egy küszöbön (110 pixel) túl az elengedés azt jelenti: „eldőlt”. Készítsd el a `src/components/SwipeCard.jsx`-et a legfelső kártyának:

```jsx file=src/components/SwipeCard.jsx
import { useRef, useState } from 'react'

const THRESHOLD = 110
const clamp = (value, low, high) => Math.min(Math.max(value, low), high)

// A legfelső kártya. A húzás mozgatja; a küszöbön túli elengedés szól a paklinak, hogy küldje el (`onLeave`).
const SwipeCard = ({ card, leaving, onLeave }) => {
  const [drag, setDrag] = useState({ x: 0, y: 0, active: false })
  const start = useRef(null)

  const down = (event) => {
    if (leaving) return
    event.currentTarget.setPointerCapture(event.pointerId)
    start.current = { x: event.clientX, y: event.clientY }
    setDrag({ x: 0, y: 0, active: true })
  }

  const move = (event) => {
    if (!start.current) return
    setDrag({ x: event.clientX - start.current.x, y: event.clientY - start.current.y, active: true })
  }

  const up = () => {
    if (!start.current) return
    start.current = null
    if (Math.abs(drag.x) > THRESHOLD) onLeave(drag.x > 0 ? 1 : -1)
    setDrag({ x: 0, y: 0, active: false })
  }
  // …
```

A `leaving` prop normálisan `0`, és `1` vagy `-1`, amíg a kártya jobbra vagy balra repül el. A kártya két forrásból rajzolja magát, ez a hatás lelke. Ez a rész a `// …` sor helyére kerül, és befejezi a fájlt:

```jsx file=src/components/SwipeCard.jsx
// Amíg távozik (húzás, gomb vagy billentyű miatt), oldalra repül; különben követi a mutatót.
const x = leaving ? leaving * 700 : drag.x
const y = leaving ? 0 : drag.y * 0.3
const style = {
  transform: `translate(${x}px, ${y}px) rotate(${x / 18}deg)`,
  transition: drag.active ? 'none' : 'transform 0.22s ease-out',
}
const mood = leaving ? leaving * 100 : drag.x
const likeOpacity = clamp(mood / THRESHOLD, 0, 1)
const nopeOpacity = clamp(-mood / THRESHOLD, 0, 1)

return (
  <article className="swipe__card swipe__card--top" style={style} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
    <img className="swipe__image" src={card.image} alt="" draggable={false} />
    <span className="swipe__stamp swipe__stamp--like" style={{ opacity: likeOpacity }}>IGEN</span>
    <span className="swipe__stamp swipe__stamp--nope" style={{ opacity: nopeOpacity }}>NEM</span>
    <div className="swipe__body">
      <h2 className="swipe__name">{card.title}</h2>
      <p className="swipe__line">{card.line}</p>
      <p className="swipe__text">{card.text}</p>
    </div>
  </article>
)
}

export default SwipeCard
```

Nézd a `transition`-t. Húzás közben `none`, így a kártya késlekedés nélkül a mutatóhoz tapad. Amint elengeded (az `active` hamis), `transform 0.22s` lesz: ha nem léptél át a vonalon, a kártya visszasimul középre, ha átléptél, oldalra simul. **Ugyanaz a CSS-átmenet** csinálja mindkettőt, mert csak a célt változtatjuk. Az IGEN bélyeg átlátszatlansága a pixelben mért távolság osztva a küszöbbel, 0..1-re vágva: a vonalhoz közeledve halványul elő, a vonalnál teljes. A `leaving * 100` gombnyomásnál is teljessé teszi a bélyeget.

### A pakli: kupac, gombok és billentyűk

A `SwipeCard` csak azt tudja, hogyan kell húzni. Hogy ki küldi el, azt a **pakli** dönti el, mert a gomboknak és a nyílbillentyűknek is tudniuk kell. A dolga: megjegyezni az irányt, amíg a kártya repül (`leaving`), megvárni az animáció végét (220 ms, ugyanannyi, mint a CSS-ben), és csak aztán szólni az appnak, hogy a kártya eldőlt. `src/components/Deck.jsx`:

```jsx file=src/components/Deck.jsx
import { useEffect, useRef, useState } from 'react'
import SwipeCard from './SwipeCard.jsx'

// Egy kártyakupac: az első húzható, a következő kettő kikandikál mögüle.
const Deck = ({ cards, onSwipe, onUndo, canUndo }) => {
  const [leaving, setLeaving] = useState(0) // 0 = semmi, 1 = jobbra el, -1 = balra el
  const timer = useRef(null)
  const top = cards[0]

  useEffect(() => () => clearTimeout(timer.current), [])

  // Előbb repüljön el a kártya, aztán szólunk az appnak (az animáció után).
  const leave = (dir) => {
    if (leaving || !top) return
    setLeaving(dir)
    timer.current = setTimeout(() => {
      setLeaving(0)
      onSwipe(top, dir > 0)
    }, 220)
  }

  const onKeyDown = (event) => {
    if (event.key === 'ArrowRight') leave(1)
    if (event.key === 'ArrowLeft') leave(-1)
  }

  return (
    <div className="swipe__deck" tabIndex={0} onKeyDown={onKeyDown} aria-label="Húzd jobbra vagy balra, vagy használd a nyilakat.">
      <div className="swipe__stack">
        {cards
          .slice(1, 3)
          .map((card, i) => (
            <article key={card.id} className="swipe__card swipe__card--behind" style={{ transform: `translateY(${(i + 1) * 12}px) scale(${1 - (i + 1) * 0.05})`, zIndex: -i }}>
              <img className="swipe__image" src={card.image} alt="" />
            </article>
          ))
          .reverse()}
        {top ? <SwipeCard key={top.id} card={top} leaving={leaving} onLeave={leave} /> : <p className="swipe__done">Elfogytak a kártyák.</p>}
      </div>
      <div className="swipe__buttons">
        <button type="button" className="swipe__round swipe__round--nope" aria-label="Nem kérem" onClick={() => leave(-1)} disabled={!top}>
          ✕
        </button>
        <button type="button" className="swipe__round swipe__round--undo" aria-label="Vissza" onClick={onUndo} disabled={!canUndo}>
          ↺
        </button>
        <button type="button" className="swipe__round swipe__round--like" aria-label="Tetszik" onClick={() => leave(1)} disabled={!top}>
          ♥
        </button>
      </div>
    </div>
  )
}

export default Deck
```

Három részlet. **A kupac:** a legfelső mögötti két kártya a lista következői, egy kicsit lejjebb és kisebben (`translateY` és `scale`, `i`-vel növekedve); a `.reverse()` a legtávolabbit rajzolja előre, így a közelebbi rákerül. Amikor a felső kártya elmegy, ezek közül az első egyszerűen az új felső lesz, a többi felcsúszik. **A `key={top.id}`:** egy új kulcs miatt a React friss `SwipeCard`-ot épít a következő kártyának, tiszta húzási állapottal, ahelyett hogy a régit használná újra félúton. **Az időzítő:** egy refben van, és a pakli megszűnésekor töröljük, így egy kártyát nem jelentünk be az oldal bezárása után. A `tabIndex={0}` lehetővé teszi, hogy a pakli megkapja a billentyűzetfókuszt, így a nyilak egy Tab után működnek.

Az `App`-ban importáld a paklit (`import Deck from './components/Deck.jsx'`), a teljes `<div className="swipe__deck">…</div>` elemet (a gombjaival együtt) cseréld `<Deck cards={remaining} onSwipe={swipe} onUndo={undo} canUndo={seen.length > 0} />`-ra, és add hozzá: `const undo = () => setSeen(seen.slice(0, -1))`: a visszavonás csak „felejtsd el az utolsó döntést”, és mivel a megmaradt kártyák számoltak, az a kártya újra legfelül van. Ezt adja ingyen az egyetlen igazságforrás.

### Filmek vagy ételek, és a mentés

Két kis változtatás az `App`-ban. Az alábbi `seen` / `setSeen` sorok a régi `const [seen, setSeen] = useState([])` sor **helyére** kerülnek. A `useLocalStorage` (kész a feladatban) egy [[custom hook]]: úgy működik, mint a `useState`, de az értéket a `localStorage`-ben is megőrzi, ez a böngésző kis szövegtára, ami túléli az újratöltést. Először a fajta egy állapot (és mentett), az effekt pedig újratölt, ha változik; `loadDeck(kind)` és `[kind, attempt]`:

```jsx file=src/App.jsx
import { KINDS, loadDeck } from './cards.js'
import { useLocalStorage } from './useLocalStorage.js'

// …az App-ban:
const [kind, setKind] = useLocalStorage('swipe-kind', 'movies')
const [seenAll, setSeenAll] = useLocalStorage('swipe-seen', {}) // fajtánként: [{ id, liked }], a legrégebbivel elöl
const seen = seenAll[kind] ?? []
const setSeen = (list) => setSeenAll({ ...seenAll, [kind]: list })

// …a cím alatt, két gomb, ami a fajtát váltja:
<div className="swipe__form" role="group" aria-label="Mit válogatunk?">
  {KINDS.map((name) => (
    <button key={name} type="button" className={kind === name ? 'swipe__chip is-on' : 'swipe__chip'} aria-pressed={kind === name} onClick={() => setKind(name)}>
      {name}
    </button>
  ))}
</div>
```

Másodszor, mindkét fajta döntései **egyetlen objektumban** vannak, fajta szerinti kulccsal (`{ movies: [...], meals: [...] }`), egy apró `seen` / `setSeen` párral, ami az aktuális fajta részét olvassa és írja. Egy mentett kulcs, a fajtaváltás sosem keveri őket. (Egy változó kulcsot kapó hooknak minden változásnál újra kellene olvasnia, amit az egyszerű `useLocalStorage`-ünk nem tesz; egy objektum elkerüli a gondot.) Adj hozzá egy „Elölről” gombot, ami üres pakli esetén jelenik meg: `onClick={() => setSeen([])}`.

:::check Ellenőrzés
Húzd egy kicsit a felső kártyát, és engedd el: visszaugrik. Húzd jobbra a vonalon túl: egy zöld IGEN látszik, a kártya elrepül, míg a következő felcsúszik mögüle. Húzd balra: a piros NEM. A szív, a kereszt és a nyílbillentyűk ugyanezt teszik; a vissza gomb visszahozza az utolsó kártyát. Válts ételekre: új pakli, külön haladással. Töltsd újra: emlékszik, hol tartottál. A közép szint kész: commitold.
:::

:::mistake Gyakori hiba
Az `onSwipe` azonnali hívása az elengedéskor. Az új felső kártya ekkor rögtön megjelenik, a régi pedig animáció nélkül eltűnik. Előbb repüljön a kártya (`leaving`), és az átmenet ideje után jelents. És ne felejtsd el a `touch-action: none`-t a kártyán, különben egy ujjas húzás görgeti az oldalt.
:::

## Haladó szint {level=3}

### A pakli szűrése

Minden kártyának van `tag`-je: a filmeknél az évtized (`2010s`), az ételeknél a konyha (`Italian`). A szűrő a pakli egy **nézete**, sosem a megváltoztatása: a választható címkék a betöltött kártyák különböző címkéi, a megmaradt kártyákat pedig a választott szűkíti (az új `remaining` sor a régi helyére kerül):

```jsx file=src/App.jsx
const [tag, setTag] = useState('all')

// …a betöltő effektben (az effekt elején):
setTag('all')

// …a látott id-k alatt:
const tags = [...new Set(deck.cards.map((card) => card.tag))]
const remaining = deck.cards.filter((card) => !seenIds.includes(card.id) && (tag === 'all' || card.tag === tag))

// …a fajtagombok mellett:
<select className="swipe__input swipe__select" value={tag} onChange={(event) => setTag(event.target.value)} aria-label="Szűrő">
  <option value="all">Szűrő: Mind</option>
  {tags.map((name) => (
    <option key={name} value={name}>
      {name}
    </option>
  ))}
</select>
```

A kedvenclista még az összes kártyát használja, így a szűrés sosem rejti el, amit kedveltél. Amikor a fajta változik, a régi címke (`Italian`) nem létezne az új pakliban, ezért az effekt `all`-ra állítja vissza.

### Egy szoba kettőnknek

Most jön az érdekes rész: két ember, egy döntés. Egy igazi app szervert és socketet használna. Nekünk van valami ügyes és ingyenes a böngészőben: **ugyanannak az oldalnak minden füle ugyanazt a `localStorage`-ot osztja**, és a böngésző egy `storage` eseményt küld a **többi** fülnek, valahányszor változik. Így két fül, amelyik megegyezik egy szobanévben, élőben megoszthat egy kedvelés-nyilvántartást, szerver nélkül. Ezt egy [[custom hook]]-ba tesszük: ez egy saját függvény, aminek a neve `use`-zal kezdődik, és más hookokat használ. Készítsd el a `src/useRoom.js` fájlt:

```js file=src/useRoom.js
import { useEffect, useState } from 'react'

// Egy „szoba” egy név, amit két ember beír. A kedvelésüket a localStorage tartja ezen a néven, és a böngésző `storage`
// eseménye szól az oldal minden MÁSIK fülének, ha változik: így két fül élőben osztja az állapotot, szerver nélkül.
const key = (room) => `swipe-room:${room}`

const read = (room) => {
  try {
    return JSON.parse(localStorage.getItem(key(room))) ?? {}
  } catch {
    return {}
  }
}

// Minden fül egy „ember”: egy rövid véletlen név, ami a fül életéig megmarad.
const whoAmI = () => {
  let who = sessionStorage.getItem('swipe-who')
  if (!who) {
    who = Math.random().toString(36).slice(2, 6)
    sessionStorage.setItem('swipe-who', who)
  }
  return who
}

export const useRoom = (room) => {
  const [votes, setVotes] = useState(() => (room ? read(room) : {}))
  const [who] = useState(whoAmI)

  useEffect(() => {
    if (!room) return
    setVotes(read(room))
    const onStorage = (event) => {
      if (event.key === key(room)) setVotes(read(room))
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [room])

  const like = (id) => {
    if (!room) return
    const next = read(room)
    next[id] = [...new Set([...(next[id] ?? []), who])]
    localStorage.setItem(key(room), JSON.stringify(next))
    setVotes(next)
  }

  // Egyezés: legalább két különböző ember kedvelte.
  const matches = room ? Object.keys(votes).filter((id) => votes[id].length >= 2) : []
  return { like, matches, people: new Set(Object.values(votes).flat()).size }
}
```

A tárolt nyilvántartás így néz ki: `{ 'movies:3': ['k2fz', 'p9qa'] }`: minden kártyához az, aki kedvelte. Egy fül egy „ember” (a véletlen neve a `sessionStorage`-ban él, ami a fülre nézve privát, a `localStorage`-zsal ellentétben). A `like` beolvassa a legfrissebb nyilvántartást, **hozzáadja** ezt az embert (a `Set` személyenként egy bejegyzést tart), és visszaírja. Egy egyezés egy kártya két vagy több névvel. A `storage` eseményfigyelő az élő rész: amikor a másik fül ír, ez újraolvas. (Az esemény sosem fut le abban a fülben, amelyik az írást végezte, ezért a `like` maga is hívja a `setVotes`-t.)

Kösd be az `App`-ba: egy szövegmező a szobanévnek (mentve, így újratöltés után is ott van), a hook a megtisztított névvel, egy `shared.like(card.id)` hívás, ha egy húzás kedvelés, és az egyezések mint lista (az új `swipe` a régi helyére kerül):

```jsx file=src/App.jsx
import { useRoom } from './useRoom.js'

// …az App-ban:
const [room, setRoom] = useLocalStorage('swipe-room-name', '')
const shared = useRoom(room.trim().toLowerCase())
const matches = deck.cards.filter((card) => shared.matches.includes(card.id))

const swipe = (card, isLike) => {
  setSeen([...seen, { id: card.id, liked: isLike }])
  if (isLike) shared.like(card.id)
}

// …a JSX-ben:
<input className="swipe__input" value={room} onChange={(event) => setRoom(event.target.value)} placeholder="Szoba" aria-label="Szoba" />
{room.trim() && <CardList title="Egyezések" cards={matches} empty="Még nincs egyezés." />}
```

A `CardList` egy kis komponens, amit egyszer írsz meg, és kétszer használsz: egy cím számlálóval, és vagy az üres szöveg, vagy sorok listája (bélyegkép, cím, sor):

```jsx file=src/components/CardList.jsx
const CardList = ({ title, cards, empty }) => (
  <section className="swipe__panel">
    <h2 className="swipe__heading">
      {title} <span className="swipe__count">{cards.length}</span>
    </h2>
    {cards.length === 0 ? (
      <p className="swipe__meta">{empty}</p>
    ) : (
      <ul className="swipe__list">
        {cards.map((card) => (
          <li key={card.id} className="swipe__item">
            <img className="swipe__thumb" src={card.image} alt="" />
            <span>
              <strong>{card.title}</strong>
              <span className="swipe__line"> {card.line}</span>
            </span>
          </li>
        ))}
      </ul>
    )}
  </section>
)

export default CardList
```

Az `App`-ban importáld (`import CardList from './components/CardList.jsx'`), és a kedvencek korábbi listáját cseréld erre: `<CardList title="Kedvencek" cards={liked} empty="Még nincs kedvenc." />`.

:::check Ellenőrzés
Válaszd az ételeket, és válaszd az „Italian”-t a szűrőben: csak ezek a kártyák maradnak. Válts vissza a „Mind”-re. Most írd be a `friday` szobanevet, és az oldal egy második fülén is írd be a `friday`-t. Kedvelj egy filmet mindkét fülön: az „Egyezések” lista mindkét fülön megmutatja, amint a második kedvelés megtörténik, újratöltés nélkül. Különböző filmek kedvelése nem ad egyezést. A lecke kész: commitold.
:::

:::try Próbáld ki
Adj hozzá egy „Részletek” sort, ami megnyitja a kártya teljes szövegét, vagy számold a húzásokat naponta. Egy igazi, különböző gépeken lévő két ember közös szobájához olyan szerver kell, amit mindkettő elér; a `storage` trükk csak egy böngésző fülei között működik, így igazi barátoknak a `useRoom` belsejét szerverre cserélnéd, és minden mást változatlanul hagynál.
:::

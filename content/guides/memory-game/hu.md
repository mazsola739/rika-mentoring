# Mit építünk?

A klasszikus memóriajáték: tizenhat kártya fekszik lefordítva, egyszerre kettőt fordítasz fel, egy pár fent marad, egy tévedés visszafordul, és ha
mindet megtaláltad, nyertél. Egyszerűnek látszik, mégis ez az eddigi legérdekesebb állapot: több kártya, egy „kiválasztott pár”, amely csak egy
pillanatig létezik, és egy időzítő, amely eldönti, mi történik ezután. A végén lépésszámot, legjobb eredményt, nehézségi szinteket és CSS-animációkat adsz hozzá.

:::levels
- Megkevert tábla, két kártya felfordítása, megmaradó párok, „nyertél” üzenet. | kb. 2 óra
- Lépésszámláló, három nehézségi szint és mentett legjobb eredmény. | kb. 1 óra
- Sima 3D fordulás, pattanás egy talált párra és rázkódás egy tévedésre. | kb. 1 óra
:::

**Jó, ha ismered (ajánlott, nem kötelező):** állapot, listák, `useEffect`, időzítők. Mindegyiket elmagyarázzuk, amikor először előkerül.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 13-memory-game/start https://github.com/mazsola739/rika-mentoring.git memory-game
cd memory-game
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `memory-game` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldalon a „Memory Game” cím látszik. A feladat hozza az `src/App.css` fájlt (kész `memory`, `memory__board`, `memory__card`, … osztályokkal), és két kész
segédet: az `src/shuffle.js` fájlt (a `shuffle(lista)` a lista összekevert másolatát adja vissza) és az `src/useLocalStorage.js` fájlt (a közép szinten használjuk). A kártyák stílusa már tartalmazza a két oldalt és a 3D fordulást:
amit te írsz, az a logika.
:::

### A pakli

A pakli kártyák listája: minden szimbólum kétszer, véletlen sorrendben. Egy kártya: `{ id, symbol, matched }`. Az `id` azért kell, mert két kártyának ugyanaz a szimbóluma,
így a szimbólum nem különbözteti meg őket. Hozd létre a `src/deck.js` fájlt:

```js file=src/deck.js mark=1,3,6-9
import { shuffle } from './shuffle.js'

const SYMBOLS = ['🦚', '🐙', '🌵', '🍄', '🦊', '🐝', '🌙', '🔮']

// Egy megkevert pakli: minden szimbólum kétszer. Minden kártyának saját id-je van, és párosítatlanul indul.
export function makeDeck(pairs) {
  const symbols = SYMBOLS.slice(0, pairs)
  return shuffle([...symbols, ...symbols]).map((symbol, index) => ({ id: index + 1, symbol, matched: false }))
}
```

A `slice(0, pairs)` az első `pairs` szimbólumot veszi; a `[...symbols, ...symbols]` a lista önmaga után, így mindegyik kétszer szerepel. A
`shuffle` összekeveri őket, a `map` pedig minden szimbólumból kártyaobjektumot csinál a helyéből adódó id-vel. A szimbólumok emojik: közönséges
karakterek, amelyeket a rendszered képként rajzol ki, így nem kell hozzájuk képfájl.

:::try Próbáld ki
Írd az `App.jsx`-be: `console.log(makeDeck(8))` (az importtal), és nézd a konzolt (++F12++): 16 kártya, minden szimbólum kétszer. Frissíts: másik sorrend. Told ki újra.
:::

### Egy kártya és a tábla

Egy kártya a hátoldalát mutatja, amíg fel nem fordítják. Nem dönt semmiről: megkapja a `faceUp`-ot, és jelzi a kattintást. Ezek [[prop|props]]-ként érkeznek: bemenetek, amelyeket a komponens attól kap, aki használja. Hozd létre a
`src/components/Card.jsx` fájlt:

```jsx file=src/components/Card.jsx mark=1-2,4-16,18
function Card({ card, faceUp, onFlip }) {
  const className = ['memory__card', faceUp && 'is-up', card.matched && 'is-matched'].filter(Boolean).join(' ')

  return (
    <button type="button" className={className} aria-label={faceUp ? card.symbol : 'Lefordított kártya'} disabled={card.matched} onClick={onFlip}>
      <span className="memory__inner">
        <span className="memory__face memory__face--back" aria-hidden="true">
          ?
        </span>
        <span className="memory__face memory__face--front" aria-hidden="true">
          {card.symbol}
        </span>
      </span>
    </button>
  )
}

export default Card
```

Az osztályszöveg egy listából épül: a `faceUp && 'is-up'` `false`, ha a kártya le van fordítva, a `filter(Boolean)` kidobja a `false` értékeket, a `join(' ')` pedig a többiből egy szöveget csinál. Egy gombnak
nevet kell adni a képernyőolvasóknak; az oldalak dekorációk (`aria-hidden`), így az `aria-label` beszél helyettük. A megtalált pár `disabled`: nincs vele több dolog. Most a tábla az `App`-ban.
Azt, hogy melyik kártya van felfordítva, az **id**-jükkel jegyezzük meg a [[állapot|state]]-ben (`useState`: megjegyzett érték, amelynek változása újrarajzolja a képernyőt) tartott `flipped` listában, amelyben sosem lesz kettőnél több:

```jsx file=src/App.jsx mark=1,3-4,7-8,10-13,18-27
import { useState } from 'react'
import './App.css'
import Card from './components/Card.jsx'
import { makeDeck } from './deck.js'

function App() {
  const [cards, setCards] = useState(() => makeDeck(8))
  const [flipped, setFlipped] = useState([]) // a felfordított, még nem párosított kártyák id-jei

  const flip = (id) => {
    if (flipped.length === 2 || flipped.includes(id)) return
    setFlipped([...flipped, id])
  }

  return (
    <main className="memory">
      <h1 className="memory__title">Memory Game</h1>
      <div className="memory__board">
        {cards.map((card) => (
          <Card
            key={card.id}
            card={card}
            faceUp={card.matched || flipped.includes(card.id)}
            onFlip={() => flip(card.id)}
          />
        ))}
      </div>
    </main>
  )
}

export default App
```

A `useState(() => makeDeck(8))` függvényt ad, így a paklit egyszer készítjük (és keverjük meg), nem minden rajzoláskor. A `flip` figyelmen kívül hagyja a kattintást, ha már két kártya fent van (a
játékosnak várnia kell), vagy ha éppen ez a kártya van fent. Minden `Card` `key`-e egyedi érték, amelyről a React megkülönbözteti a lista elemeit.

:::check Ellenőrzés
Tizenhat zöldeskék kártya „?” jellel. Kattints egyre: megfordul, és egy szimbólumot mutat. Kattints egy másikra: az is megfordul. A harmadik kattintás nem csinál semmit: a kettő fent marad, és
még nem történik velük semmi. Ez a következő lépés.
:::

### Párok és tévedések

Ha két kártya fent van, kétféle dolog történhet: a szimbólumok egyformák, és a pár `matched` jelölést kap (végleg fent marad), vagy különböznek, és egy pillanat múlva mindkettő visszafordul. Az „egy pillanat múlva” egy időzítő: `setTimeout`. A döntés pillanata az, amikor a `flipped` megkapja a második kártyáját, ezért
egy [[useEffect]] figyeli: olyan kód, amelyet a React a rajzolás után futtat, és újra, valahányszor a listájában lévő érték (`[flipped]`) megváltozott. Két érték származik az állapotból: a két felfordított kártya, és hogy különböznek-e.

```jsx file=src/App.jsx mark=1,4-5,8-17
import { useEffect, useState } from 'react'

// …az App-ban, az állapot után:
const faceUp = flipped.map((id) => cards.find((card) => card.id === id))
const mismatch = faceUp.length === 2 && faceUp[0].symbol !== faceUp[1].symbol

// Ha két kártya fent van: a pár marad, a tévedés egy pillanat múlva visszafordul.
useEffect(() => {
  if (flipped.length !== 2) return
  if (!mismatch) {
    setCards(cards.map((card) => (flipped.includes(card.id) ? { ...card, matched: true } : card)))
    setFlipped([])
    return
  }
  const timer = setTimeout(() => setFlipped([]), 900)
  return () => clearTimeout(timer)
}, [flipped])
```

Egy párnál a `map` új listát készít, amelyben a két kártyát `matched: true` másolatok váltják, a `flipped` pedig kiürül. Egy tévedésnél az időzítő 0,9 másodperc múlva üríti a `flipped`-et, így a kártyák visszafordulnak; a visszaadott függvényünk lemondja az időzítőt, ha a komponens
eltűnik, mielőtt az elsülne. Addig a `flip` több kattintást nem fogad el, mert a `flipped.length` 2: a játékos gyors kattintással sem csalhat.

:::check Ellenőrzés
Fordíts fel két különböző kártyát: egy pillanatig fent maradnak, aztán visszafordulnak. Fordíts fel két egyformát: fent maradnak, zöld keretben, és nem kattinthatsz rájuk újra. Fordíts lassan és gyorsan: a tábla sosem kerül zavarba.
:::

:::mistake Gyakori hiba
A kártya **helyét** használni az `id` helyett annak eldöntésére, melyik kártya van fent. Minden kártyának azonosíthatónak kell lennie, és keverés után a hely semmit sem mond a szimbólumról. Másik gyakori hiba: a `return` kifelejtése az effektben a pár esetében: az időzítő
a páros esetében is beállna, és másodszor is kiürítené a `flipped`-et.
:::

### Nyertél

A játék akkor nyert, ha minden kártya párosítva van: az `every` azt kérdezi, hogy **minden** elem megfelel-e. Egy gomb új játékot indít egy új pakli készítésével és a `flipped` kiürítésével:

```jsx file=src/App.jsx mark=2,4-7,10-18
// …az App-ban, a többi származtatott érték mellett:
const won = cards.every((card) => card.matched)

const newGame = () => {
  setCards(makeDeck(8))
  setFlipped([])
}

// …a JSX-ben, a tábla után:
{won && (
  <p className="memory__win" role="status">
    <strong>Nyertél!</strong>
    Megtaláltad az összes párt.
  </p>
)}
<button type="button" className="memory__button" onClick={newGame}>
  Új játék
</button>
```

A `role="status"` miatt a képernyőolvasó felolvassa az üzenetet, amikor megjelenik.

:::check Ellenőrzés
Találd meg mind a nyolc párt: a „Nyertél!” doboz megjelenik a tábla alatt. Az „Új játék” új paklit kever. A kezdő szint kész: commitold.
:::

## Közép szint {level=2}

### Lépések, szintek és legjobb eredmény

Egy játéknak mérték kell: a **lépések** száma (két kártya felfordítása egy lépés). Ez állapot, és akkor nő, amikor egy pár második kártyáját fordítják, ami a `flip`-ben van. Háromféle méretű játék szintválasztást ad:
a párok száma is állapot, és a változtatása új játékot indít. Az egyes méretekhez a legjobb eredmény az az egy dolog, amelynek túl kell élnie egy frissítést, ezért a kész `useLocalStorage` hookot használja (úgy működik, mint a `useState`, de az értéket a megadott néven a böngészőbe is elmenti), és egy objektum, mint
`{ 4: 7, 8: 19 }`: minden párszámhoz a eddigi legkevesebb lépés.

```jsx file=src/App.jsx mark=1,3,6-8,11,14-19
import { useLocalStorage } from './useLocalStorage.js'

const PAIR_OPTIONS = [4, 6, 8]

// …az App-ban, az állapotnál:
const [pairs, setPairs] = useState(8)
const [moves, setMoves] = useState(0)
const [best, setBest] = useLocalStorage('memory-best', {}) // a legkevesebb lépés minden párszámhoz

// …a flip-ben:
if (flipped.length === 1) setMoves(moves + 1) // két felfordított kártya = egy lépés

// …a newGame most a párok számát kapja:
const newGame = (nextPairs) => {
  setPairs(nextPairs)
  setCards(makeDeck(nextPairs))
  setFlipped([])
  setMoves(0)
}
```

Amikor az utolsó pár is meglett, összehasonlítjuk a rekorddal. Ugyanabba az effektbe tartozik, éppen oda, ahol a párt megjelöljük; a `next` a kártyák új listája, mert az effekt ezen futásában a `cards` még a régit tartalmazza:

```jsx file=src/App.jsx mark=2-3,5-7
if (!mismatch) {
  const next = cards.map((card) => (flipped.includes(card.id) ? { ...card, matched: true } : card))
  setCards(next)
  setFlipped([])
  if (next.every((card) => card.matched) && (!best[pairs] || moves < best[pairs])) {
    setBest({ ...best, [pairs]: moves })
  }
  return
}
```

Végül a tábla fölötti sáv a választóval, a számlálóval és a rekorddal. Az „Új játék” gomb és a nyerés üzenete a `moves`-t használja:

```jsx file=src/App.jsx mark=1-14,17,22
<div className="memory__bar">
  <label>
    Párok száma:{' '}
    <select className="memory__select" value={pairs} onChange={(event) => newGame(Number(event.target.value))}>
      {PAIR_OPTIONS.map((n) => (
        <option key={n} value={n}>
          {n}
        </option>
      ))}
    </select>
  </label>
  <span>Lépések: {moves}</span>
  <span>{best[pairs] ? `Legjobb: ${best[pairs]}` : 'Még nincs rekord'}</span>
</div>

// …az Új játék gomb a newGame(pairs)-t hívja:
<button type="button" className="memory__button" onClick={() => newGame(pairs)}>

// …a nyerés szövege pedig megmondja, hány lépés kellett:
<p className="memory__win" role="status">
  <strong>Nyertél!</strong>
  Megtaláltad az összes párt {moves} lépésben.
</p>
```

:::check Ellenőrzés
Válassz 4 párt: nyolc kártya. Játssz: a számláló minden két kártyára eggyel nő. Nyerj: megjelenik a legjobb eredmény, és frissítés után is megvan. Egy későbbi játékban fuss túl rajta, és javul; egy rosszabb játék békén hagyja.
:::

## Haladó szint {level=3}

### Animációk, amelyek mesélnek

Most a kártyák kattintásra fordulnak, de azonnal: nem látod, **hogy** fordulnak. Két CSS-lehetőség animálja őket: az **átmenet** (egyik állapotból a másikba, simán) a fordulásra, és a **kulcskockás animáció** az eseményekre: egy kis pattanás egy talált párra, és rázkódás egy tévedésre. A kártyák
stílusa már tartalmazza a 3D szerkezetet, a fordulás pedig a `memory__inner` `rotateY(180deg)` átalakítása; csak a mozgást adjuk hozzá. Hozd létre a
`src/components/Card.css` fájlt:

```css file=src/components/Card.css mark=3,7,11,14-18,20-23,25-29,31-33,35-38
/* A fordulás, a talált pár pattanása és a tévedés rázkódása. */
.memory__inner {
  transition: transform 0.5s;
}

.memory__card.is-matched .memory__inner {
  animation: pop 0.5s 0.4s;
}

.memory__card.is-miss .memory__inner {
  animation: shake 0.4s 0.5s;
}

@keyframes pop {
  0%,
  100% {
    transform: rotateY(180deg) scale(1);
  }

  50% {
    transform: rotateY(180deg) scale(1.12);
  }
}

@keyframes shake {
  0%,
  100% {
    transform: rotateY(180deg) translateX(0);
  }

  25% {
    transform: rotateY(180deg) translateX(-6px);
  }

  75% {
    transform: rotateY(180deg) translateX(6px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .memory__inner,
  .memory__card.is-matched .memory__inner,
  .memory__card.is-miss .memory__inner {
    transition: none;
    animation: none;
  }
}
```

Az `animation: pop 0.5s 0.4s` jelentése: futtasd a `pop` nevű kulcskockákat fél másodpercig, 0,4 másodperc késleltetéssel: a késleltetés megvárja, amíg a fordulás (0,5 s) nagyjából véget ér. A kulcskockás animáció futás közben **lecseréli** a `transform`-ot, ezért
minden kockának meg kell ismételnie a `rotateY(180deg)`-et, különben a kártya az animáció idejére visszaperdülne lefordítottra. Az utolsó szabály minden mozgást kikapcsol azoknak a látogatóknak, akik kevesebbet kértek.

A `Card` betölti a fájlt, és kap egy új `miss` propot, amely hozzáadja az `is-miss` osztályt:

```jsx file=src/components/Card.jsx mark=1,3-6
import './Card.css'

function Card({ card, faceUp, miss, onFlip }) {
  const className = ['memory__card', faceUp && 'is-up', card.matched && 'is-matched', miss && 'is-miss']
    .filter(Boolean)
    .join(' ')
```

Az `App` a `miss`-t azoknak a kártyáknak adja át, amelyek egy sikertelen pár részei, a korábban készített `mismatch` értéket használva:

```jsx file=src/App.jsx mark=1
miss={mismatch && flipped.includes(card.id)}
```

:::check Ellenőrzés
Fordíts fel egy kártyát: simán fordul. Találj egy párt: mindkét kártya pattan. Tévedés: mindkettő rázkódik, aztán visszafordul. A fejlesztői eszközökben (**More tools** → **Rendering** → „Emulate CSS media feature prefers-reduced-motion”) állítsd `reduce`-ra: minden működik, de mozgás nélkül.
:::

:::try Próbáld ki
Adj egy időzítőt, amely az első lépésnél indul, és nyeréskor leáll (`setInterval` egy `useEffect`-ben, és `clearInterval` az effekt által visszaadott függvényben), és mutasd a lépések mellett. Vagy tedd a szimbólumokat témaválasztássá: listák listája, és egy select, amely kiválaszt egyet.
:::

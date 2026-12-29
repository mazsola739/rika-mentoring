# Mit építünk?

Tanulókártyák: elöl egy kérdés, és ha rákattintasz a kártyára, 3D-s fordulással megfordul, és megmutatja a választ. Lapozhatsz a
kártyák között, megkeverheted őket, az app pedig megjegyzi, hol tartasz. Megtanulsz egy CSS 3D animációt, azt, hogyan lépkedjünk
körben egy listán, és az első igazi saját hookodat, amely a böngészőben ment.

:::levels
- Egy kártya, amely kattintásra megfordul, Előző és Következő gombbal. | kb. 1,5 óra
- Keverés, és a pakli meg a helyed mentése a böngészőben. | kb. 1,5 óra
- „Tudtam” és „Még gyakorlom” gomb haladásjelzővel, és lapozás a nyílbillentyűkkel. | kb. 1 óra
:::

**Mielőtt nekikezdesz, kell:** az Alapok. Jól jön, de nem feltétel, ha ismered a komponenseket, az állapotot és a
`useEffect`-et.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 06-flashcards/start https://github.com/mazsola739/rika-mentoring.git flashcards
cd flashcards
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `flashcards` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldalon a „Flashcards” cím látszik. A feladat hozza a kártyákat, a `src/cards.js` fájlt (nyolc kérdés a Reactról, angolul:
bármikor hozzáadhatsz vagy lefordíthatsz sajátot), és az `src/App.css` fájlt a kész elrendezés-osztályokkal (`fc`, `fc__nav`, …).
A fordulást te építed.
:::

### Egy kártya

Nyisd meg a `src/cards.js` fájlt: a `CARDS` objektumok tömbje, mindegyiknek van `id`-je, `question`-je és `answer`-e. Egy kártyának
tudnia kell, meg van-e fordítva, de rajta kívül ez senkit sem érdekel, ezért az állapot magában a kártyában él. Hozd létre a
`src/components/Card.jsx` fájlt:

```jsx file=src/components/Card.jsx mark=1-2,4-5,7-21,23
import { useState } from 'react'
import './Card.css'

function Card({ card }) {
  const [flipped, setFlipped] = useState(false)

  return (
    <button type="button" className="card" aria-pressed={flipped} onClick={() => setFlipped(!flipped)}>
      <span className={flipped ? 'card__inner is-flipped' : 'card__inner'}>
        <span className="card__face">
          <small>Kérdés</small>
          {card.question}
        </span>
        <span className="card__face card__face--back">
          <small>Válasz</small>
          {card.answer}
        </span>
      </span>
    </button>
  )
}

export default Card
```

A `{ card }` a kártyát veszi ki a [[propokból|props]], vagyis azokból az értékekből, amelyeket a szülő a címkére ír. A
`useState(false)` [[állapotot|state]] hoz létre, egy értéket, amelyet a React megjegyez ennek a komponensnek: a `flipped`
az érték, a `setFlipped` megváltoztatja, és a React újrarajzol. Az `onClick` egy függvényt kap (`() => …`), amelyet a
React kattintáskor meghív, a `feltétel ? ez : az` pedig kiválasztja az osztályt.

Az egész kártya egy `<button>`: billentyűzettel fókuszálható, és ++Szóköz++ vagy ++Enter++ lenyomásra extra kód nélkül
megfordítható, az `aria-pressed` pedig megmondja a képernyőolvasónak, melyik oldala van felül. Benne a `card__inner` az a rész,
amely forogni fog, a két `card__face` span pedig az eleje és a hátulja; mindkettő mindig ott van. A `!flipped` azt jelenti:
„a `flipped` ellentéte”. Az első sorok egyike betölti a `Card.css`
fájlt, ezért hozd létre most üresen a `src/components/Card.css` fájlt is (nélküle a Vite hibát ír ki), majd mutass egy
kártyát az `App`-ban:

```jsx file=src/App.jsx mark=2-3,9
import './App.css'
import Card from './components/Card.jsx'
import { CARDS } from './cards.js'

function App() {
  return (
    <main className="fc">
      <h1 className="fc__title">Flashcards</h1>
      <Card card={CARDS[0]} />
    </main>
  )
}

export default App
```

A kérdést és a választ egyszerre látod, dizájn nélkül: a CSS-fájl még üres. Ez a következő lépés.

### A fordulás

Töltsd ki a `src/components/Card.css` fájlt. A trükknek négy része van, és a kódban meg is jelölheted őket: a **színpadnak**
`perspective`-je van, amitől a forgó dolgok háromdimenziósnak látszanak; a **forgó résznek** `transform-style: preserve-3d`, hogy a
gyerekei megtartsák a saját 3D-s helyzetüket; a **hátoldal** eleve fél fordulattal el van forgatva; a két oldalon pedig
`backface-visibility: hidden` van, amitől az eltűnik, ha elfordul tőlünk.

```css file=src/components/Card.css mark=10,19-20,24,41,54
.card {
  display: block;
  width: 100%;
  height: 240px;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  perspective: 900px;
  cursor: pointer;
}

.card__inner {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  transition: transform 0.6s;
}

.card__inner.is-flipped {
  transform: rotateY(180deg);
}

.card__face {
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  gap: 8px;
  padding: 24px;
  border: 1px solid #e4e8ee;
  border-radius: 18px;
  background: #fff;
  box-shadow: 0 8px 24px rgb(11 18 32 / 0.08);
  font-size: 1.25rem;
  font-weight: 600;
  text-align: center;
  backface-visibility: hidden;
}

.card__face small {
  color: #017b6b;
  font-size: 0.75rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.card__face--back {
  background: #0b1220;
  color: #eef2fa;
  transform: rotateY(180deg);
}

.card__face--back small {
  color: #01c5ac;
}

@media (prefers-reduced-motion: reduce) {
  .card__inner {
    transition: none;
  }
}
```

A `rotateY(180deg)` fél fordulatot forgat az elem függőleges tengelye körül. A hátoldal eleve el van forgatva, így amikor az egész
`card__inner` is elfordul, a hátoldal felénk néz, az eleje pedig eltűnik. A `transition` fokozatossá teszi a fordulást az azonnali
ugrás helyett. Az utolsó szabály tiszteletben tartja azokat, akik a rendszerükben kikapcsolták az animációkat.

:::check Ellenőrzés
Egy fehér kártya a kérdéssel. Kattints rá: sima 3D fordulattal megfordul, és egy sötét hátoldal mutatja a választ. Kattints
újra: vissza a kérdéshez. Próbáld ki a ++Tab++ és a ++Szóköz++ billentyűt: billentyűzettel is működik.
:::

:::mistake Gyakori hiba
A fordulás laposnak látszik, vagy mindkét oldal átlátszik: a három 3D-tulajdonság egyike hiányzik, leggyakrabban a
`transform-style: preserve-3d` a forgó részen, vagy a `backface-visibility: hidden` az oldalakon. Nézd meg mind a négy megjelölt sort.
:::

### Előző és Következő

Hogy melyik kártya látszik, az az app állapota, nem a kártyáé: ez a lista **sorszáma**. A gombok mozgatják. A lista végén
körbe kell érni az elejére, és a szokásos trükk a maradék (`%`): a `(index + 1) % 8` a 7 után 0. Visszafelé a `-1` sorszám nem
jó, ezért előbb hozzáadjuk a hosszt: `(index - 1 + 8) % 8`.

```jsx file=src/App.jsx mark=1,7-8,11,16-27
import { useState } from 'react'
import './App.css'
import Card from './components/Card.jsx'
import { CARDS } from './cards.js'

function App() {
  const [index, setIndex] = useState(0)
  const card = CARDS[index]

  // A step 1 (következő) vagy -1 (előző); a lista mindkét végén körbeér.
  const go = (step) => setIndex((index + step + CARDS.length) % CARDS.length)

  return (
    <main className="fc">
      <h1 className="fc__title">Flashcards</h1>
      <p className="fc__counter">
        {index + 1} / {CARDS.length}
      </p>
      <Card key={card.id} card={card} />
      <div className="fc__nav">
        <button type="button" className="fc__button fc__button--ghost" onClick={() => go(-1)}>
          Előző
        </button>
        <button type="button" className="fc__button fc__button--ghost" onClick={() => go(1)}>
          Következő
        </button>
      </div>
    </main>
  )
}

export default App
```

A `Card`-on a `key={card.id}` listára emlékeztet, de van másik dolga is. A React egy komponens állapotát addig őrzi, amíg a
komponens „ugyanaz” marad ugyanazon a helyen. Más `key` azt mondja: „ez egy új”, ezért a React kidobja a régi `Card`-ot, az új pedig
`false` `flipped`-del indul: minden új kártya a kérdésével kezdődik.

:::check Ellenőrzés
Nyomd meg a Következőt: a következő kérdés jön, a számláló „2 / 8”, és a kártya mindig a kérdés oldalán áll, akkor is, ha az
előzőt megfordítva hagytad. Az utolsó kártyánál a Következő az elsőre ugrik. A kezdő szint kész: commitold.
:::

:::try Próbáld ki
Töröld a `key`-t, fordíts meg egy kártyát, majd nyomd meg a Következőt. A következő kártya a válaszát mutatja: az állapot
átjött. Tedd vissza a `key`-t.
:::

## Közép szint {level=2}

### Keverés

A fix sorrendű tanulókártyákat könnyű bemagolni. A kevereshez olyan függvény kell, amely egy lista megkevert **másolatát**
adja, mert az eredetit sosem módosítjuk. Hozd létre a `src/shuffle.js` fájlt:

```js file=src/shuffle.js mark=2-9
// Egy lista megkevert másolata (Fisher–Yates): az eredeti változatlan marad.
export function shuffle(list) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}
```

A `[...list]` lemásolja a tömböt. A ciklus a végéről indul: minden elem egy véletlen, nála korábbi (vagy önmaga) elemmel cserél
helyet, és ettől minden sorrend egyforma eséllyel jön ki. A pakli most változik, ezért állapot lesz. Az **azonosítók sorrendjét**
tartjuk állapotként, és abból keressük elő a kártyákat:

```jsx file=src/App.jsx mark=1,3,6,9-11,13
import { shuffle } from './shuffle.js'

const CARD_IDS = CARDS.map((card) => card.id)

function App() {
  const [order, setOrder] = useState(CARD_IDS)
  const [index, setIndex] = useState(0)

  const deck = order.map((id) => CARDS.find((card) => card.id === id))
  const card = deck[index]
  const count = deck.length

  const go = (step) => setIndex((index + step + count) % count)

  // …a return marad, ahogy volt, egy új gombbal (lent)
}

export default App
```

A Keverés gomb az `fc__nav` divbe kerül, az Előző és a Következő közé:

```jsx file=src/App.jsx mark=1-10
<button
  type="button"
  className="fc__button fc__button--ghost"
  onClick={() => {
    setOrder(shuffle(CARD_IDS))
    setIndex(0)
  }}
>
  Keverés
</button>
```

Ahol eddig a `CARDS.length` szerepelt (a számlálóban), most a `count` álljon. A `CARDS.find(…)` az első olyan kártyát adja
vissza, amelynek az azonosítója egyezik.

:::check Ellenőrzés
Kattints a Keverésre: a sorrend megváltozik, a számláló visszaugrik „1 / 8”-ra. Kattints újra: másik sorrend.
:::

### Mentés a böngészőben: saját hook

Egy frissítés eldobja a sorrendet és a helyedet. A böngésző [[localStorage]]-a szöveget őriz egy név alatt, a fül bezárása után is;
csak szöveget tárol, ezért az értékeket `JSON.stringify`-jal (érték szöveggé) és `JSON.parse`-szal (szöveg vissza értékké)
alakítjuk. Az „állapot, amelyet el is mentünk” minta sok appban hasznos, ezért [[saját hook|custom hook]]: `use`-zal kezdődő
függvény, amely belül más hookokat használ. Hozd létre a `src/useLocalStorage.js` fájlt:

```js file=src/useLocalStorage.js mark=1,4-12,14-16,18-19
import { useEffect, useState } from 'react'

// Mint a useState, de az értéket a böngésző localStorage-ában is őrzi a `key` név alatt.
export function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key)
      return saved === null ? initial : JSON.parse(saved)
    } catch {
      return initial
    }
  })

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value))
  }, [key, value])

  return [value, setValue]
}
```

Pontosan úgy néz ki, mint a `useState`, és ez a lényeg. A kezdőértéket a tárból olvassa (vagy `initial`, ha nincs mentve semmi, vagy
a mentett szöveg hibás: ezt a `try … catch` kapja el). A `useEffect` az oldal kirajzolása után futtat egy függvényt; itt
minden változás után elmenti az értéket: a `[key, value]` függőségi
lista azt jelenti, hogy „fusson újra, valahányszor ezek egyike változik”. Az `App`-ban cserélj ki két `useState` sort:

```jsx file=src/App.jsx mark=1,4-5
import { useLocalStorage } from './useLocalStorage.js'

// …az App-ban:
const [order, setOrder] = useLocalStorage('flashcards-order', CARD_IDS)
const [index, setIndex] = useLocalStorage('flashcards-index', 0)
```

Az `App` többi része nem változik, mert a hook ugyanazt a párt adja vissza, mint a `useState`.

:::check Ellenőrzés
Keverd meg, menj a negyedik kártyáig, és frissítsd az oldalt: ugyanaz a sorrend, ugyanaz a kártya. A fejlesztői eszközökben
(++F12++), **Application** → **Local Storage** alatt látod a két mentett bejegyzést.
:::

:::mistake Gyakori hiba
Ugyanaz a `key` két különböző appban ugyanazon a címen (`localhost:5173`): felülírják egymás adatait. Ezért kezdődik a miénk az
app nevével.
:::

## Haladó szint {level=3}

### „Tudtam” és „Még gyakorlom”

Egy tanulóappnak tudnia kell, mit tudsz már. Az ismert kártyák azonosítóit egy mentett tömbben tartjuk (a hook harmadik használata),
és két gomb állítja: a „Tudtam” hozzáadja a kártyát, a „Még gyakorlom” eltávolítja, és mindkettő a következő kártyára lép. Mindig **új**
tömböt készítünk, sosem `push`-oljuk a régibe, mert a React csak akkor rajzol újra, ha újat kap:

```jsx file=src/App.jsx mark=2,4-8,11-18,21-24
// …az App-ban:
const [known, setKnown] = useLocalStorage('flashcards-known', [])

const answer = (isKnown) => {
  const rest = known.filter((id) => id !== card.id)
  setKnown(isKnown ? [...rest, card.id] : rest)
  go(1)
}

// …a JSX-ben, a kártya alatt:
<div className="fc__verdict">
  <button type="button" className="fc__button fc__button--ghost" onClick={() => answer(false)}>
    Még gyakorlom
  </button>
  <button type="button" className="fc__button" onClick={() => answer(true)}>
    Tudtam
  </button>
</div>

// …és legalul egy haladássáv:
<div className="fc__bar" role="img" aria-label={`${known.length} / ${count} kártyát tudsz`}>
  <i style={{ width: `${(known.length / count) * 100}%` }} />
</div>
<p className="fc__status">{known.length} / {count} kártyát tudsz</p>
```

A `filter` azokat az azonosítókat tartja meg, amelyek nem az aktuális kártyáéi, így az már ismert kártyára adott „Tudtam” nem
adja hozzá kétszer. A sáv szélessége az állapotból számolt százalék, a `style` propon át adjuk meg: az értéke egy objektum, ezért
van két pár kapcsos zárójel.

:::check Ellenőrzés
Nyomd meg a „Tudtam” gombot három kártyán: a sáv 8-ból 3-ig nő. „Még gyakorlom” az egyiken: vissza 2-re. Frissíts: a haladás
megvan.
:::

### Nyílbillentyűk

A billentyűzetet használó egér nélkül szeretne lapozni. Egy billentyű lenyomása az egész oldalon a `window` eseménye, amely a
Reacten kívül van, ezért `useEffect` dolga: add hozzá a figyelőt, és adj vissza egy függvényt, amely eltávolítja.

```jsx file=src/App.jsx mark=1,5-12
import { useEffect } from 'react'

// …az App-ban, a go után:
// A nyilak lapoznak. Nincs függőségi lista: a figyelő minden rajzolás után megújul, így a `go` mindig friss.
useEffect(() => {
  const onKey = (event) => {
    if (event.key === 'ArrowRight') go(1)
    if (event.key === 'ArrowLeft') go(-1)
  }
  window.addEventListener('keydown', onKey)
  return () => window.removeEventListener('keydown', onKey)
})
```

Függőségi lista nélkül az effekt minden rajzolás után lefut, és előtte a régi figyelő lekerül. Ez itt az egyszerű, biztonságos
választás: a `go` a jelenlegi `index`-et használja, az egyszer felállított figyelő viszont egy régit jegyezne meg.

:::check Ellenőrzés
Nyomd meg a ++→++ és ++←++ billentyűt az oldalon bárhol: a kártyák váltanak, a számlálóval együtt. Kattints egy kártyára, és nyomj
++Szóközt++: megfordul.
:::

:::try Próbáld ki
Adj egy „Újrakezdés” gombot, amely kiüríti a `known`-t, és visszaugrik az 1. kártyára. Vagy hadd írjon a felhasználó saját kártyákat
egy kis űrlapon, és azokat is a `useLocalStorage`-dzsel mentsd.
:::

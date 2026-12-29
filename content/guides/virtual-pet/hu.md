# Mit építünk?

Egy háziállat, ami a böngésződben él, kicsit olyan, mint a 90-es évek zsebjátékai. Ahogy telik az idő, megéhezik és unatkozik, ezért etetned
kell, és játszanod vele. Az arca mutatja, hogy érzi magát, tojásból felnőtté növekszik, és **akkor is éhes lesz, ha be van zárva az oldal**: legközelebb
megnyitva az app kiszámolja, mennyi idő telt el. Egy kis minijáték kedvet ad neki. Az új tudnivalók: az **idővel** változó állapot (a `setInterval`
és a takarítása), egy reducer, ami egy óraütést kezel, és egy időpont mentése.

:::levels
- Egy háziállat étel- és kedvmérővel, a hangulatot követő arccal, etetés és játék gombbal. | kb. 1,5 óra
- A mérők idővel csökkennek, az arc és az animáció követi a hangulatot, mentés. | kb. 1,5 óra
- Az idő akkor is telik, ha bezárod az oldalt, fejlődési szakaszok és egy minijáték. | kb. 2 óra
:::

**Jó, ha ismered (ajánlott, de nem kötelező):** komponensek és propok, állapot, `useEffect`, `useReducer`, `localStorage`. Mindegyiket röviden elmagyarázzuk, ahol előkerül.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 31-virtual-pet/start https://github.com/mazsola739/rika-mentoring.git virtual-pet
cd virtual-pet
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `virtual-pet` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldal a „Virtual Pet” címet mutatja. A `src/App.css` kész (osztályok: `pet`, `pet__stage`, `pet__creature`, `pet__bar`, …), benne a boldog és a szomorú
állat animációival. Más fájl nincs: az állatot kódból rajzoljuk.
:::

### Az állat állapota és a reducere

Az állat egy kis objektum: `{ food, fun, age }`, ahol a `food` és a `fun` 0 és 100 közötti (100 a „tele van” és a „nagyon boldog”), az `age` pedig
másodpercben. Minden, ami történhet vele, egy akció, így a szabályok egy helyen élnek. Hozd létre a `src/petReducer.js` fájlt:

```js file=src/petReducer.js
const clamp = (value) => Math.min(100, Math.max(0, value))

export const newPet = () => ({ food: 80, fun: 80, age: 0 })

export const petReducer = (pet, action) => {
  switch (action.type) {
    case 'feed':
      return { ...pet, food: clamp(pet.food + 25) }
    case 'play':
      return { ...pet, fun: clamp(pet.fun + 25), food: clamp(pet.food - 5) }
    case 'reset':
      return newPet()
    default:
      return pet
  }
}
```

A `clamp` 0 és 100 között tart egy számot: a `Math.max(0, …)` felemeli, ami 0 alatt van, a `Math.min(100, …)` pedig levágja, ami 100 fölött. A
játék jó móka, de kicsit fárasztó, ezért 5 ételbe is kerül. A reducer sosem módosítja a régi állatot: minden ág új objektumot ad. A **reducer** éppen egy ilyen függvény: megkapja a régi [[állapotot|state]] és egy akciót, és visszaadja az újat. A `(pet, action) => { … }` egy **nyílfüggvény**, a `function (pet, action) { … }` rövidebb írásmódja.

### Mérők

Egy mérő egy felirat, egy szám és egy sáv, aminek a szélessége az érték százalékban. Ugyanaz a kis komponens kétszer, egyszer az ételre, egyszer a
kedvre. Hozd létre a `src/components/Meter.jsx` fájlt:

```jsx file=src/components/Meter.jsx
const Meter = ({ label, value }) => (
  <div className="pet__meter">
    <span className="pet__meter-label">
      <span>{label}</span>
      <span>{Math.round(value)}</span>
    </span>
    <div className="pet__bar" role="progressbar" aria-label={label} aria-valuenow={Math.round(value)} aria-valuemin="0" aria-valuemax="100">
      <div className={value < 30 ? 'pet__bar-fill is-low' : 'pet__bar-fill'} style={{ width: `${value}%` }} />
    </div>
  </div>
)

export default Meter
```

A `role="progressbar"` és az `aria-` attribútumok megmondják a képernyőolvasónak, mi a sáv, és mennyire van tele. 30 alatt a sáv rózsaszín lesz: az
érték egyszerű feltételéből jövő figyelmeztetés. A `const Meter = ({ label, value }) => (…)` nyílfüggvényként írt komponens; a `{ label, value }` a [[propokat|props]] veszi ki, vagyis a szülőtől kapott értékeket.

### Egy arc

Az állat egy beágyazott [[SVG]] kép: kerek test, két szem és egy száj. A száj minden hangulathoz egy másik **útvonal**, kiválasztásához egy keresőobjektumot
használunk (a `switch` kisebb rokona). Hozd létre a `src/components/Creature.jsx` fájlt:

```jsx file=src/components/Creature.jsx
// „happy”, „okay” vagy „sad”, a két mérő alacsonyabbikából.
export const moodOf = (pet) => {
  const lowest = Math.min(pet.food, pet.fun)
  return lowest > 55 ? 'happy' : lowest > 25 ? 'okay' : 'sad'
}

const MOUTHS = { happy: 'M42 66 Q50 76 58 66', okay: 'M43 68 H57', sad: 'M42 72 Q50 62 58 72' }

const Creature = ({ pet }) => {
  const mood = moodOf(pet)

  return (
    <svg className="pet__creature" viewBox="0 0 100 100" role="img" aria-label={mood}>
      <ellipse cx="50" cy="60" rx="38" ry="34" fill={mood === 'sad' ? '#7aa6d8' : '#01c5ac'} />
      <circle cx="40" cy="56" r="5" fill="#070b1a" />
      <circle cx="60" cy="56" r="5" fill="#070b1a" />
      <path d={MOUTHS[mood]} fill="none" stroke="#070b1a" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

export default Creature
```

Egy útvonalban a `Q50 76 58 66` egy görbe: az aktuális ponttól a (58, 66)-ig, az (50, 76) vezérlőpont felé hajlítva. A hangulat az *alacsonyabbik* mérőből
jön: az állat csak akkor boldog, ha semmi sem hiányzik. Most az `App`:

```jsx file=src/App.jsx
import { useReducer } from 'react'
import './App.css'
import Creature from './components/Creature.jsx'
import Meter from './components/Meter.jsx'
import { newPet, petReducer } from './petReducer.js'

const App = () => {
  const [pet, dispatch] = useReducer(petReducer, undefined, newPet)

  return (
    <main className="pet">
      <h1 className="pet__title">Virtuális háziállat</h1>

      <section className="pet__stage">
        <Creature pet={pet} />
      </section>

      <div className="pet__meters">
        <Meter label="Étel" value={pet.food} />
        <Meter label="Kedv" value={pet.fun} />
      </div>

      <div className="pet__actions">
        <button type="button" className="pet__button" onClick={() => dispatch({ type: 'feed' })}>
          Etetés
        </button>
        <button type="button" className="pet__button" onClick={() => dispatch({ type: 'play' })}>
          Játék
        </button>
      </div>
    </main>
  )
}

export default App
```

A `useReducer(petReducer, undefined, newPet)`: a harmadik argumentum egy függvény, ami az első állapotot készíti, így a `newPet` egyszer fut (a második
argumentumra nincs szükség, ezért `undefined`). A `useReducer` [[állapotként|state]] őrzi az állatot, vagyis a React megjegyzi a rajzolások között: a `dispatch(action)` elküldi az akciót a reducernek, a React pedig az eredménnyel újrarajzolja az oldalt.

:::check Ellenőrzés
Egy zöld, mosolygós állat és két mérő 80-on. Kattints párszor a „Játék”-ra: a Kedv 100-ra megy, az Étel csökken. Magától még semmi sem csökken. A
kezdő szint kész: commitold.
:::

## Közép szint {level=2}

### Telik az idő

Az állat másodpercenként kicsit éhesebb és unatkozóbb lesz. Ez egy új akció, a `tick`, az eltelt másodpercek számával (most egy, később
több). Add hozzá a sebességeket és az ágat a `src/petReducer.js` fájlban:

```js file=src/petReducer.js
// Másodpercenként: az állat éhesebb és unatkozóbb lesz.
export const DECAY = { food: 0.6, fun: 0.4 }

// …egy új ág a reducerben:
case 'tick':
  return { food: clamp(pet.food - DECAY.food * action.seconds), fun: clamp(pet.fun - DECAY.fun * action.seconds), age: pet.age + action.seconds }
```

Az óraütés a Reacten kívülről jön: egy időzítőtől. A `setInterval` újra és újra meghív egy függvényt, egy **effekt** pedig elindítja, és a
**takarításában** leállítja. Takarítás nélkül az időzítő tovább futna (és egy második is indulna), amikor a komponens eltűnik:

```jsx file=src/App.jsx
import { useEffect, useReducer } from 'react'

// …az App-ban, a useReducer után:
useEffect(() => {
  const id = setInterval(() => dispatch({ type: 'tick', seconds: 1 }), 1000)
  return () => clearInterval(id)
}, [])
```

Az üres `[]` azt jelenti: „egyszer indul, amikor az oldal megjelenik”. A `dispatch` sosem változik, az óraütésnek pedig nem kell olvasnia az aktuális
állapotot, mert a **reducernél** megvan: ezért jó otthona egy időzítőnek a reducer, és az intervallum sosem használ elavult értéket.

:::check Ellenőrzés
Figyeld a mérőket: az Étel kicsit gyorsabban csökken, mint a Kedv, a sávok lecsúsznak, 30 alatt rózsaszínek lesznek. Etess és játssz, hogy boldog
maradjon. Egy idő után az arc a mosolyból egyenes vonalra, majd szomorúra vált.
:::

:::mistake Gyakori hiba
A `clearInterval` kihagyása a takarításból. Fejlesztés közben a React szándékosan kétszer futtat minden effektet (StrictMode), így a hiányzó takarítás
azonnal látszik: az állat kétszer olyan gyorsan öregszik. Ha valami „duplán” fut, keresd a hiányzó takarítást.
:::

### Hangulat és animáció

Az arc már követi a hangulatot. Mozogjon az egész állat: add a hangulatot osztályként, `is-happy` vagy `is-sad`, a CSS (már az `App.css`-ben van) pedig
ugrálteti a boldog állatot, ringatja a szomorút, és mindkettőt leállítja azoknak, akik a rendszerükben a „kevesebb mozgást” állították be:

```jsx file=src/components/Creature.jsx
// az svg nyitó taggje:
<svg className={`pet__creature is-${mood}`} viewBox="0 0 100 100" role="img" aria-label={mood}>
```

### Mentés

Az állatot a mentés pillanatával együtt mentjük, hogy később meg tudjuk mondani, mennyi ideig volt távol. Egy effekt minden változáskor kiírja a
`{ pet, savedAt }`-et, a kezdőállapotot pedig a tárolóból olvassuk (egyelőre semmi mást):

```jsx file=src/App.jsx
// …az App fölött:
const load = () => JSON.parse(localStorage.getItem('virtual-pet') ?? 'null')?.pet ?? newPet()

// …az App-ban, a régi useReducer sor helyett:
const [pet, dispatch] = useReducer(petReducer, undefined, load)

useEffect(() => {
  localStorage.setItem('virtual-pet', JSON.stringify({ pet, savedAt: Date.now() }))
}, [pet])
```

A `Date.now()` az aktuális idő ezredmásodpercek számaként, könnyű menteni és kivonni. A `localStorage` a böngésző kis szövegtára, ami a frissítést is túléli; a `JSON.stringify` szöveggé alakítja az objektumot, a `JSON.parse` pedig vissza.

:::check Ellenőrzés
Etesd teljesre az állatot, frissítsd az oldalt: úgy van, ahogy hagytad (a mérők onnan csökkennek tovább). Az „Új tojás” gomb neked egysoros:
`dispatch({ type: 'reset' })`, tedd a többi mellé. A középső szint kész: commitold.
:::

## Haladó szint {level=3}

### Az idő akkor is telik, ha bezárod az oldalt

A böngésző nem tud kódot futtatni, ha az oldal be van zárva, ezért nem is próbáljuk: **utólag számolunk**. Az app indulásakor megnézi a `savedAt`-et,
kiszámolja, hány másodperc telt el, és ennyi másodpercnyi csökkenést alkalmaz egyszerre, ugyanazzal a `tick` akcióval. Módosítsd a `load`-ot:

```jsx file=src/App.jsx
import { useState } from 'react'

// A mentett állat annyit öregszik és éhezik, ameddig az oldal be volt zárva.
const load = () => {
  const saved = JSON.parse(localStorage.getItem('virtual-pet') ?? 'null')
  if (!saved) return { pet: newPet(), away: 0 }
  const away = Math.floor((Date.now() - saved.savedAt) / 1000)
  return { pet: petReducer(saved.pet, { type: 'tick', seconds: away }), away }
}

// …az App-ban, a useReducer sor helyett:
const [start] = useState(load)
const [pet, dispatch] = useReducer(petReducer, start.pet)

// …a JSX-ben, a cím alatt:
{start.away > 5 && <p className="pet__hint">Üdv újra! {start.away} másodpercig nem voltál itt.</p>}
```

A reducert itt **kézzel** használjuk: a `petReducer(saved.pet, action)` egy sima függvényhívás, ami az új állatot adja. Ez az előnye annak, hogy a reducer
sima függvény: bárhol használhatod. A `useState(load)` csak egyszer futtatja a `load`-ot, és megtartja az eredményét, az állatot és a távollét idejét.

:::check Ellenőrzés
Hagyd a mérőket kicsit csökkenni, zárd be a lapot 30 másodpercre, és nyisd meg újra: megjelenik az üzenet, mindkét mérő annyival lejjebb van, úgy, hogy az
oldal közben egyáltalán nem futott.
:::

### Fejlődési szakaszok

Az állat az életkorával nő: tojás, bébi, kölyök, felnőtt. A `STAGES` tartalmazza azt az életkort (másodpercben, egy bemutatóhoz elég kicsi), ahol egy-egy
szakasz kezdődik, a `stageOf` pedig megszámolja, hány kezdetet lépett túl az életkor:

```js file=src/petReducer.js
// Az életkor (másodpercben), ahol egy-egy fejlődési szakasz kezdődik: tojás, bébi, kölyök, felnőtt.
export const STAGES = [0, 20, 90, 240]

export const stageOf = (age) => STAGES.filter((start) => age >= start).length - 1
```

A `Creature`-ben rajzolj tojást a 0. szakaszra, és olyan testet, ami a szakasszal nő (méret egy listából), a 2. szakasztól hegyes fülekkel. Az `svg`-ben
cseréld a testet:

```jsx file=src/components/Creature.jsx
import { stageOf } from '../petReducer.js'

// …a Creature-ben:
const stage = stageOf(pet.age)
const size = [0, 46, 56, 66][stage]

// …az svg-ben:
{stage === 0 ? (
  <>
    <ellipse cx="50" cy="56" rx="30" ry="38" fill="#fff4d6" stroke="#feb800" strokeWidth="3" />
    <circle cx="40" cy="44" r="5" fill="#fd7701" />
    <circle cx="58" cy="62" r="6" fill="#fd7701" />
  </>
) : (
  <>
    <ellipse cx="50" cy={92 - size * 0.7} rx={size * 0.9} ry={size * 0.8} fill={mood === 'sad' ? '#7aa6d8' : '#01c5ac'} />
    {stage >= 2 && <path d="M30 34 L36 18 L44 32 M56 32 L64 18 L70 34" fill="#01c5ac" stroke="#017b6b" strokeWidth="2" />}
    <circle cx="40" cy="56" r="5" fill="#070b1a" />
    <circle cx="60" cy="56" r="5" fill="#070b1a" />
    <path d={MOUTHS[mood]} fill="none" stroke="#070b1a" strokeWidth="3" strokeLinecap="round" />
  </>
)}
```

Mutasd a szakaszt és az életkort az állat alatt. Az `App`-nak ehhez a `stageOf` is kell:

```jsx file=src/App.jsx
// …ez váltja le a régi petReducer-importot:
import { newPet, petReducer, stageOf } from './petReducer.js'

// …az App fölött:
const STAGE_NAMES = ['Tojás', 'Bébi', 'Kölyök', 'Felnőtt']

// …a JSX-ben, a <section className="pet__stage">-en belül, a <Creature /> alatt:
<p className="pet__stage-name">{STAGE_NAMES[stageOf(pet.age)]} · {pet.age} mp</p>
```

:::check Ellenőrzés
Egy új állat tojás. 20 másodperc után bébivé kel, 90 másodpercnél füle nő. (A régebbi mentett állatod már lehet felnőtt: használd az „Új tojás”
gombot.)
:::

### Egy minijáték

Hogy gyorsan nőjön a kedv, az állat kap egy kis játékot: egy csillag ugrál egy sötét dobozban tíz másodpercig, és minden kattintás elkapja. A játék külön
komponens, saját állapottal (egy visszaszámláló időzítő `setTimeout`-tal, amit a `time` minden változása újrafegyverez), és az `onFinish`-sel jelzi
felfelé a pontszámot. Egy `reward` akció alakítja a pontszámot kedvvé. Először a reducer ága:

```js file=src/petReducer.js
case 'reward':
  return { ...pet, fun: clamp(pet.fun + action.score * 4) }
```

Aztán a `src/components/StarGame.jsx`:

```jsx file=src/components/StarGame.jsx
import { useEffect, useState } from 'react'

const randomSpot = () => ({ x: Math.random() * 85, y: Math.random() * 70 })

const StarGame = ({ onFinish }) => {
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(10)
  const [score, setScore] = useState(0)
  const [spot, setSpot] = useState(randomSpot)
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!playing) return
    if (time === 0) {
      setPlaying(false)
      setMessage(`Szép munka! ${score} csillag, a kedv nő.`)
      onFinish(score)
      return
    }
    const id = setTimeout(() => setTime(time - 1), 1000)
    return () => clearTimeout(id)
  }, [playing, time])

  const start = () => {
    setScore(0)
    setTime(10)
    setMessage('')
    setPlaying(true)
  }

  const catchStar = () => {
    setScore(score + 1)
    setSpot(randomSpot())
  }

  return (
    <section className="pet__card pet__game">
      <h2 className="pet__stage-name">Csillagfogó</h2>
      <div className="pet__arena">
        {playing && (
          <button type="button" className="pet__star" style={{ left: `${spot.x}%`, top: `${spot.y}%` }} onClick={catchStar} aria-label="csillag">
            <svg viewBox="0 0 24 24">
              <path d="M12 2l3 7 7 .8-5.3 4.7 1.6 7.2L12 18l-6.3 3.7 1.6-7.2L2 9.8 9 9z" fill="#feb800" />
            </svg>
          </button>
        )}
      </div>
      <p className="pet__hint">{playing ? `${time} mp · ${score} csillag` : message || 'Kapd el a csillagokat 10 másodperc alatt: minden csillag kedvet ad!'}</p>
      {!playing && (
        <button type="button" className="pet__button pet__button--ghost" onClick={start}>
          Indítás
        </button>
      )}
    </section>
  )
}

export default StarGame
```

A `useState(randomSpot)` magát a függvényt adja át, így az első csillagpozíció egyszer készül. Az effekt minden `time`-változáskor újra lefut, ami órává
teszi: minden futás egy `setTimeout`-ot állít egy másodperccel későbbre, a takarítás pedig törli, ha a játék előbb leáll. Amikor a `time` eléri a 0-t, a
játék véget ér, és az `onFinish(score)` felmegy. Az `App`-ban tedd a `<main>` végére:

```jsx file=src/App.jsx
import StarGame from './components/StarGame.jsx'

<StarGame onFinish={(score) => dispatch({ type: 'reward', score })} />
```

:::check Ellenőrzés
Kattints az „Indítás”-ra: egy csillag jelenik meg véletlen helyeken, és minden kattintás odébb viszi és számolja. Tíz másodperc után az üzenet megmondja, hányat
kaptál el, az állat Kedve pedig felugrik. A lecke kész: commitold.
:::

:::try Próbáld ki
Hagyd az állatot **aludni** éjjel: ha az óra 22 és 7 között van, lassítsd harmadára a csökkenést. Vagy adj hozzá egy harmadik mérőt, „Tisztaság”, és egy „Fürdetés”
gombot (egy új mező az állapotban, egy új akció és egy új `Meter`: a reducer alakja ezt kis változtatássá teszi).
:::

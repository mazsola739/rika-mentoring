# Mit építünk?

A klasszikus kígyós játék: egy kígyó siklik egy táblán, te a nyilakkal irányítod, megeszi az ételt és nő, a játék pedig véget ér, ha falnak
vagy magának ütközik. Kicsinek látszik, de minden játék szívét tartalmazza: egy **játékciklust**, egy órát, ami mindent egy lépéssel mozdít előre. A trükkös rész egy
React-fejlesztőnek, hogy a ciklus a Reacten *kívül* fut tovább, ezért mindig a legfrissebb állapotot kell látnia. A válasz a `useRef`. A táblát egy
**canvasra** rajzoljuk.

:::levels
- A kígyó a nyilakkal mozog, eszik és nő. | kb. 2 óra
- Ütközés a falba és magába, pontszám, gyorsuló tempó, szünet és újrakezdés. | kb. 1,5 óra
- Mentett rekord, pályák falakkal, és húzásvezérlés telefonra. | kb. 1,5 óra
:::

**Jó, ha ismered (ajánlott, de nem kötelező):** komponensek, állapot, `useEffect` takarítással, `useRef`. Mindegyiket röviden elmagyarázzuk, ahol előkerül.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 32-snake/start https://github.com/mazsola739/rika-mentoring.git snake
cd snake
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `snake` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldal a „Snake” címet mutatja. A `src/App.css` kész (osztályok: `snake`, `snake__canvas`, `snake__stats`, …), és a `src/useLocalStorage.js`
a haladó szinthez ott van.
:::

### A játék sima adat

Az egész játék egyetlen [[objektum|object]], a szabályok pedig sima függvények, React nélkül. A tábla `SIZE` × `SIZE` cellás rács; egy cella
`{ x, y }`; a kígyó cellák [[tömbje|array]], **a fejjel elöl**. Hozd létre a `src/game.js` fájlt:

```js file=src/game.js
export const SIZE = 16 // a tábla SIZE × SIZE cella

const same = (a, b) => a.x === b.x && a.y === b.y
const RIGHT = { x: 1, y: 0 }

// Egy véletlen szabad cella az ételnek: nem a kígyón van.
export const randomFood = (blocked) => {
  let cell
  do {
    cell = { x: Math.floor(Math.random() * SIZE), y: Math.floor(Math.random() * SIZE) }
  } while (blocked.some((other) => same(other, cell)))
  return cell
}

export const newGame = () => {
  const snake = [{ x: 8, y: 8 }, { x: 7, y: 8 }, { x: 6, y: 8 }]
  return { snake, dir: RIGHT, next: RIGHT, food: randomFood(snake), score: 0 }
}

// Új irányt kér. Visszafordulni önmagába nem szabad.
export const turn = (game, dir) => (dir.x === -game.dir.x && dir.y === -game.dir.y ? game : { ...game, next: dir })

// A játék egy lépése: a következő játékot adja.
export const step = (game) => {
  const dir = game.next
  const head = {
    x: (game.snake[0].x + dir.x + SIZE) % SIZE, // az egyik szélen kimenve a kígyó a másikon tér vissza
    y: (game.snake[0].y + dir.y + SIZE) % SIZE,
  }
  const ate = same(head, game.food)
  const body = ate ? game.snake : game.snake.slice(0, -1) // a farok eltávozik, kivéve ha nő
  const snake = [head, ...body]
  return { ...game, dir, snake, food: ate ? randomFood(snake) : game.food, score: ate ? game.score + 1 : game.score }
}
```

Hogyan mozog egy kígyó? Elöl egy új fej kerül hozzá, hátul a farok lekerül: az egész kígyó egy cellát csúszik. Evéskor a farok **megmarad**, így a kígyó eggyel
hosszabb. A `dir` az, amerre utoljára mozdult, a `next` pedig az, amit a játékos kért: a billentyű csak a `next`-et állítja, a `step` pedig ezt használja. Így két gyors
lenyomás egy lépésen belül nem fordíthatja vissza a kígyót magába (a `turn` elutasítja a `dir`-rel ellentétes irányt). A `% SIZE` előtti `+ SIZE` teszi
működővé a körbefordulást negatív helyeken (a `-1 % 16` JavaScriptben `-1`, de a `(-1 + 16) % 16` 15). A `do … while` addig ismétel, amíg szabad cellát nem talál.

### Rajzolás canvasra

A `<canvas>` egy üres téglalap, amire parancsokkal festesz, mint egy parányi rajzprogramba: a `fillStyle` színt választ, a `fillRect(x, y, w, h)` téglalapot fest. Minden
lépésben az egész képet újrarajzoljuk. Hozd létre a `src/draw.js` fájlt:

```js file=src/draw.js
import { SIZE } from './game.js'

export const CELL = 20 // pixel cellánként

export const draw = (ctx, game) => {
  ctx.fillStyle = '#070b1a'
  ctx.fillRect(0, 0, SIZE * CELL, SIZE * CELL)

  ctx.fillStyle = '#f70677'
  ctx.beginPath()
  ctx.arc((game.food.x + 0.5) * CELL, (game.food.y + 0.5) * CELL, CELL / 2 - 3, 0, Math.PI * 2)
  ctx.fill()

  game.snake.forEach((cell, index) => {
    ctx.fillStyle = index === 0 ? '#01c5ac' : '#017b6b'
    ctx.fillRect(cell.x * CELL + 1, cell.y * CELL + 1, CELL - 2, CELL - 2)
  })
}
```

Az étel kör: az `arc(középX, középY, sugár, kezdőszög, végszög)` a `beginPath` és a `fill` között. A `+ 1` és a `- 2` vékony rést hagy a cellák között, így a kígyó
tagoltnak látszik. A `ctx` a canvas „rajzkörnyezete”, az objektum, amelyiknek megvan ez a sok parancs.

### Miért `useRef`

A ciklus egy `setInterval`, ami 150 ezredmásodpercenként hívja a függvényünket. Egy komponens egy rajzolásakor készült függvény **emlékszik az akkori rajzolás
állapotára** (ez a closure): ha a ciklus a `game`-et a `useState`-ből olvasná, örökre ugyanazt a régi játékot látná. A **[[ref]]** egy doboz
(`ref.current`), ami rajzolásról rajzolásra ugyanaz a doboz marad, és amit belerakunk, az mindig a legfrissebb. Ezért a **játék egy refben él**, a ciklus pedig
a `gameRef.current`-et olvassa és írja. A ref változása nem okoz új rajzolást, és pont ezt akarjuk: a canvast kézzel festjük, nem a React.

```jsx file=src/App.jsx
import { useEffect, useRef } from 'react'
import './App.css'
import { CELL, draw } from './draw.js'
import { SIZE, newGame, step, turn } from './game.js'

const KEYS = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
}

const App = () => {
  const canvasRef = useRef(null)
  const gameRef = useRef(newGame())

  const redraw = () => draw(canvasRef.current.getContext('2d'), gameRef.current)

  useEffect(redraw, [])

  useEffect(() => {
    const id = setInterval(() => {
      gameRef.current = step(gameRef.current)
      redraw()
    }, 150)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    const onKey = (event) => {
      const dir = KEYS[event.key]
      if (!dir) return
      event.preventDefault()
      gameRef.current = turn(gameRef.current, dir)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <main className="snake">
      <h1 className="snake__title">Kígyós játék</h1>
      <div className="snake__board">
        <canvas ref={canvasRef} className="snake__canvas" width={SIZE * CELL} height={SIZE * CELL} />
      </div>
    </main>
  )
}

export default App
```

A `ref={canvasRef}` kitölti a `canvasRef.current`-et a valódi canvas elemmel, amint az az oldalon van. Három effekt, három feladat: az első kép megrajzolása, a ciklus futtatása,
a billentyűk figyelése; mindegyik **takarít** maga után (leállítja az időzítőt, leveszi a figyelőt). Az `event.preventDefault()` megakadályozza, hogy a nyilak
görgessék az oldalt. A canvasnak pixelben van `width`-je és `height`-ja (a rajzfelbontása), a CSS pedig a képernyőhöz méretezi. A `const App = () => { … }` nyílfüggvényként írt komponens; ugyanazt teszi, mint a `function App() { … }`. A `useEffect(fn, [])` egyszer futtatja az `fn`-t, miután a komponens megjelent az oldalon, az `fn` által visszaadott függvény pedig a takarítás.

:::check Ellenőrzés
Egy kígyó mozog jobbra egy sötét táblán. A nyilak elfordítják, de nem egyenesen vissza. Egy rózsaszín pont az étel: edd meg, és a kígyó eggyel nő. A szélen a kígyó a
szemközti oldalon tér vissza. A kezdő szint kész: commitold.
:::

:::mistake Gyakori hiba
A játékot `useState`-ben tartani, és a `setInterval`-on belül olvasni. A ciklus az effekt indulásakori rajzolás játékát használja tovább, így a kígyó soha nem fordul vagy
nő. Az állapot arra való, amit a **React rajzol**, a ref arra, amit egy **ciklus olvas**.
:::

## Közép szint {level=2}

### Ütközés

Most a falak halálosak, és a kígyó saját teste is. A `step`-ben a körbefordulás helyett nézd meg, hogy az új fej kívül van-e a táblán vagy a testen, és ha igen, add vissza a
játékot `over: true`-val. Módosítsd a `src/game.js` ezen részeit:

```js file=src/game.js
// …a newGame eggyel több mezőt kap: { snake, dir: RIGHT, next: RIGHT, food: randomFood(snake), score: 0, over: false }

export const step = (game) => {
  const dir = game.next
  const head = { x: game.snake[0].x + dir.x, y: game.snake[0].y + dir.y }
  const ate = same(head, game.food)
  const body = ate ? game.snake : game.snake.slice(0, -1)
  const crashed = head.x < 0 || head.y < 0 || head.x >= SIZE || head.y >= SIZE || body.some((cell) => same(cell, head))
  if (crashed) return { ...game, over: true }
  const snake = [head, ...body]
  return { ...game, dir, snake, food: ate ? randomFood(snake) : game.food, score: ate ? game.score + 1 : game.score }
}
```

Nézd a `body`-t: ha a kígyó nem eszik, a farka éppen távozik, így a fej biztonságosan léphet a farok cellájába; ezért maradt ki a farok az ellenőrzésből.

### Pontszám, állapot, szünet

A ciklusnak most már meg kell tudni állni. Amit a játékos **lát**, az [[állapot|state]] (`useState`: egy érték, amit a React megjegyez; ha a beállító függvénnyel megváltoztatod, újrarajzolja az oldalt): a `status` (`'ready'`, `'playing'`, `'paused'` vagy `'over'`) és a `score`. A játék
maga a refben marad, a ciklus pedig átmásolja a pontszámot az állapotba, hogy az oldal újrarajzolja a számot:

```jsx file=src/App.jsx
import { useEffect, useRef, useState } from 'react'

// …az App-ban, a canvasRef és a gameRef alatt:
const [status, setStatus] = useState('ready')
const [score, setScore] = useState(0)

// …a const redraw sor marad; alatta a régi useEffect(redraw, []) és a régi ciklus-effekt helyére ez kerül:
useEffect(redraw, [status])

useEffect(() => {
  if (status !== 'playing') return
  const id = setInterval(() => {
    gameRef.current = step(gameRef.current)
    setScore(gameRef.current.score)
    redraw()
    if (gameRef.current.over) setStatus('over')
  }, 150)
  return () => clearInterval(id)
}, [status])

const start = () => {
  gameRef.current = newGame()
  setScore(0)
  setStatus('playing')
}
const togglePause = () => setStatus(status === 'playing' ? 'paused' : 'playing')

// …ez váltja le a régi billentyűfigyelő effektet:
useEffect(() => {
  const onKey = (event) => {
    if (event.key === ' ' && (status === 'playing' || status === 'paused')) {
      event.preventDefault()
      togglePause()
      return
    }
    const dir = KEYS[event.key]
    if (!dir) return
    event.preventDefault()
    gameRef.current = turn(gameRef.current, dir)
  }
  window.addEventListener('keydown', onKey)
  return () => window.removeEventListener('keydown', onKey)
}, [status])
```

A ciklus-effekt most a `status`-tól függ: amikor `'paused'` vagy `'over'` lesz, a takarítás leállítja az időzítőt, és semmi új nem indul. A refben lévő játék érintetlenül
átvészeli a szünetet, pontosan ezért él ott. Most tedd a JSX-be a statisztikát és a gombokat:

```jsx file=src/App.jsx
<div className="snake__board">
  <div className="snake__stats">
    <span>Pont: {score}</span>
  </div>
  <canvas ref={canvasRef} className="snake__canvas" width={SIZE * CELL} height={SIZE * CELL} />
  {status === 'over' && <p className="snake__over">Vége a játéknak!</p>}
  <div className="snake__actions">
    {(status === 'ready' || status === 'over') && (
      <button type="button" className="snake__button" onClick={start}>
        {status === 'over' ? 'Újra' : 'Indítás'}
      </button>
    )}
    {(status === 'playing' || status === 'paused') && (
      <button type="button" className="snake__button snake__button--ghost" onClick={togglePause}>
        {status === 'paused' ? 'Folytatás' : 'Szünet'}
      </button>
    )}
  </div>
</div>
```

Ez a teljes `snake__board` div, a régi helyére: a statisztika a canvas fölött van, a gombok alatta. A billentyűkezelőben a szóköz vizsgálata a `KEYS` előtt áll (a szóköz nincs a `KEYS`-ben, utána már sosem jutnánk el hozzá), a függőséglistája pedig `[status]`, mert olvassa a `status`-t.

### Gyorsuló tempó

Minél többet eszel, annál gyorsabb a kígyó: a késleltetés a pontszámmal csökken, de sosem 60 ms alá. A késleltetés bekerül a ciklus-effekt függőségei közé, így az
intervallum az új sebességgel indul újra:

```jsx file=src/App.jsx
// …a score állapot alatt (a ciklus-effekt fölött kell lennie):
const delay = Math.max(60, 150 - score * 5)

// …a ciklus-effektben: a 150 helyére delay kerül, a függőséglista pedig [status, delay]
```

:::check Ellenőrzés
Nyomd meg az „Indítás”-t. A falnak vagy a saját testnek ütközés „Vége a játéknak!”-gal zárja a játékot. Az evés növeli a pontot, és a kígyó gyorsul. A szóköz vagy a gomb szüneteltet (a kígyó
áll, a billentyűk nem mozgatják), a „Folytatás” ugyanonnan megy tovább. Az „Újra” új játékot indít. A középső szint kész: commitold.
:::

## Haladó szint {level=3}

### A rekord

A rekordot a `src/useLocalStorage.js`-ben kész `useLocalStorage` őrzi: úgy működik, mint a `useState`, de a böngészőben is elmenti az értéket, így a frissítés után is megvan. Egy figyelemre méltó részlet: a ciklus egy intervallumban fut, így egy sima `setBest(Math.max(best, score))` elavult `best`-et használna.
A beállító **frissítő alakja** megoldja: a legfrissebb értéket kapja, a pontszám pedig a refből jön:

```jsx file=src/App.jsx
import { useLocalStorage } from './useLocalStorage.js'

// …az App-ban:
const [best, setBest] = useLocalStorage('snake-best', 0)

// …a ciklusban, ahol a játék véget ért:
if (gameRef.current.over) {
  setBest((old) => Math.max(old, gameRef.current.score))
  setStatus('over')
}

// …a statisztikában:
<span>Rekord: {best}</span>
```

### Pályák falakkal

Egy pálya falcellák listája. Minden 6 pontnál a következő pálya kezdődik, több fallal. Hozd létre a `src/levels.js` fájlt:

```js file=src/levels.js
const bar = (y, from, to) => Array.from({ length: to - from + 1 }, (_, i) => ({ x: from + i, y }))

// Az egyes pályák falai. A pontszám dönti el a pályát.
export const LEVELS = [[], bar(4, 3, 12), [...bar(4, 3, 12), ...bar(11, 3, 12)]]
export const levelOf = (score) => Math.min(LEVELS.length - 1, Math.floor(score / 6))
```

A falak három helyen számítanak: a kígyó beléjük ütközik, az étel nem kerülhet rájuk, és ki kell rajzolni őket. A `game.js`-ben a `step` és a `randomFood` megkapja a
falakat:

```js file=src/game.js
// …a fájl tetejére:
import { LEVELS, levelOf } from './levels.js'

// …ez váltja le a teljes step függvényt:
export const step = (game, walls = []) => {
  const dir = game.next
  const head = { x: game.snake[0].x + dir.x, y: game.snake[0].y + dir.y }
  const ate = same(head, game.food)
  const body = ate ? game.snake : game.snake.slice(0, -1)
  const crashed =
    head.x < 0 || head.y < 0 || head.x >= SIZE || head.y >= SIZE || body.some((cell) => same(cell, head)) || walls.some((cell) => same(cell, head))
  if (crashed) return { ...game, over: true }
  const snake = [head, ...body]
  const score = ate ? game.score + 1 : game.score
  // az új étel a következő pálya falaira sem kerülhet
  const food = ate ? randomFood([...snake, ...LEVELS[levelOf(score)]]) : game.food
  return { ...game, dir, snake, food, score }
}
```

A `draw.js`-ben add a `walls` paramétert a `draw(ctx, game, walls)`-hoz, és fesd ki őket az étel előtt:

```js file=src/draw.js
export const draw = (ctx, game, walls) => {
  ctx.fillStyle = '#070b1a'
  ctx.fillRect(0, 0, SIZE * CELL, SIZE * CELL)

  ctx.fillStyle = '#5b6b8c'
  walls.forEach((wall) => ctx.fillRect(wall.x * CELL, wall.y * CELL, CELL, CELL))

  ctx.fillStyle = '#f70677'
  ctx.beginPath()
  ctx.arc((game.food.x + 0.5) * CELL, (game.food.y + 0.5) * CELL, CELL / 2 - 3, 0, Math.PI * 2)
  ctx.fill()

  game.snake.forEach((cell, index) => {
    ctx.fillStyle = index === 0 ? '#01c5ac' : '#017b6b'
    ctx.fillRect(cell.x * CELL + 1, cell.y * CELL + 1, CELL - 2, CELL - 2)
  })
}
```

Az `App` adja át az aktuális pálya falait a `step`-nek és a `draw`-nak is, és mutassa a pálya számát. Az étel helyét a `step` már a `LEVELS` alapján választja, így akkor sem kerül falra, amikor épp pályát lépsz.

```jsx file=src/App.jsx
import { LEVELS, levelOf } from './levels.js'

// …ez váltja le a régi const redraw sort:
const redraw = () => {
  const game = gameRef.current
  draw(canvasRef.current.getContext('2d'), game, LEVELS[levelOf(game.score)])
}

// …a ciklusban ez váltja le a step-et hívó sort:
gameRef.current = step(gameRef.current, LEVELS[levelOf(gameRef.current.score)])

// …a statisztikában:
<span>Pálya: {levelOf(score) + 1}</span>
```

:::check Ellenőrzés
Érj el 6 pontot: egy falsáv jelenik meg a táblán, és a kígyó beléütközik, ha óvatlan. 12-nél megjelenik egy második. Az étel sosem kerül falra.
:::

### Húzásvezérlés

Egy telefonon nincs billentyűzet. A **pointer események** egérre, ujjra és tollra egyaránt működnek: a `pointerdown`-nál megjegyezzük, hol ért az ujj a képernyőhöz, a
`pointerup`-nál összehasonlítjuk. Egy elég hosszú (20 pixeles) elmozdulás a főleg vízszintes vagy függőleges irányban húzás. A CSS (a canvason a `touch-action: none`) már megmondja a
böngészőnek, hogy ne görgessen, amikor egy ujj mozog rajta:

```jsx file=src/App.jsx
const swipeRef = useRef(null)

const onPointerDown = (event) => {
  swipeRef.current = { x: event.clientX, y: event.clientY }
}

const onPointerUp = (event) => {
  if (!swipeRef.current) return
  const dx = event.clientX - swipeRef.current.x
  const dy = event.clientY - swipeRef.current.y
  swipeRef.current = null
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return
  const dir = Math.abs(dx) > Math.abs(dy) ? { x: Math.sign(dx), y: 0 } : { x: 0, y: Math.sign(dy) }
  gameRef.current = turn(gameRef.current, dir)
}

// …a canvas elemen:
// onPointerDown={onPointerDown} onPointerUp={onPointerUp}
```

A `Math.sign` -1-et, 0-t vagy 1-et ad, pontosan a játék irányszámait. A húzás kezdőpontjának is a ref a megfelelő helye: nincs mit kirajzolni miatta.

:::check Ellenőrzés
A böngésző eszközmódjában (++F12++, majd a telefon ikon) húzz egeret a táblán: a kígyó fordul. A rekordod túléli a frissítést. A lecke kész: commitold.
:::

:::try Próbáld ki
Adj hozzá egy bónusz ételt, ami néha megjelenik, 5 másodperc után eltűnik, és három pontot ér (a játékban egy második étel objektum időzítővel: lépéseket számolj, ne másodperceket).
Vagy adj a kígyónak szemes fejet, ami a `dir` irányába néz.
:::

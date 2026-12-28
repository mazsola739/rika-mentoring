# Mit építünk?

Egy oldal, amelynek színeit egy kapcsolóval lehet világos és sötét között váltani. A kapcsoló mögött három olyan ötlettel
ismerkedsz meg, amelyre a legtöbb React-oldal épül: a színek CSS-változókban vannak, egy memóriadarabból rajzolja újra
az oldalt a React ([[állapot|state]]), és saját, újrahasznosítható segédfüggvényed lesz (egy [[hook]]).

:::levels
- Egy gomb, amely világos és sötét között váltja az oldalt. | kb. 1 óra
- Az oldal megjegyzi a választásodat, és amíg nem választasz, a gép beállítását követi. | kb. 1 óra
- Context: bármelyik komponens eléri a témát továbbadás nélkül, és a színek finoman átúsznak. | kb. 1 óra
:::

**Mielőtt nekikezdesz, kell:** az Alapok. Jól jön, de nem feltétel, ha tudod, mi a komponens és a prop; a többit útközben
elmagyarázzuk.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 02-dark-mode/start https://github.com/mazsola739/rika-mentoring.git dark-mode
cd dark-mode
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `dark-mode` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Nyisd meg a címet, amelyet az `npm run dev` kiír. Egy rövid cikket látsz („Why do we like dark mode?”) alap színekkel. A
szövege angol és kész: a színeit váltó kódot te írod meg.
:::

### A színek változókban

Ha egy oldal minden színét egyszerre akarjuk váltani, a színeknek egy helyen kell lenniük. Erre valók a [[egyedi
tulajdonságok|custom properties]], más néven CSS-változók: egy `--` jellel kezdődő név értéket tárol, a `var(--név)` pedig
használja. A feladat `Article.css` fájlja már `var(--text)`, `var(--surface)` és hasonlókat ír, de még senki nem
definiálta őket. Hozd létre a `src/App.css` fájlt:

```css file=src/App.css mark=2-7,14-21
.app {
  --bg: #f7f8fa;
  --surface: #ffffff;
  --text: #1c2333;
  --muted: #5b6576;
  --accent: #017b6b;
  --line: #e4e8ee;
  min-height: 24rem;
  padding: 32px;
  background: var(--bg);
  color: var(--text);
}

.app[data-theme='dark'] {
  --bg: #0b1220;
  --surface: #162036;
  --text: #eef2fa;
  --muted: #9aa7c2;
  --accent: #01c5ac;
  --line: #2a3a5c;
}
```

A második szabály a trükk: az `.app[data-theme='dark']` az olyan elemre illik, amelynek `app` az osztálya **és** van
`data-theme="dark"` attribútuma. Specifikusabb, ezért ha az attribútum ott van, ugyanazok a változónevek sötét értéket
kapnak. Minden `data-` kezdetű attribútumot szabadon használhatsz. Most használd a fájlt az `App`-ban:

```jsx file=src/App.jsx mark=1,6
import './App.css'
import Article from './components/Article.jsx'

function App() {
  return (
    <main className="app" data-theme="light">
      <Article />
    </main>
  )
}

export default App
```

:::check Ellenőrzés
Az oldal a világos változatot mutatja. Írd át kézzel a `"light"` szót `"dark"`-ra, és mentsd: az egész oldal egyszerre
sötétre vált, mert minden szín a változókból jön. Írd vissza. A kapcsolónknak csak ezt az egy szót kell majd átírnia.
:::

:::mistake Gyakori hiba
Az `import './App.css'` betölti a fájlt, de a szabályok globálisak: az egész oldalra érvényesek, nem csak az `App`-ra. Ezért
`app` az osztály neve, nem `main`: olyan neveket válassz, amelyek elárulják, hová tartoznak.
:::

### Állapot: a komponens memóriája

Egy sima változó nem elég. Ha megváltozik, a React nem tud róla, és az oldal marad a régi. A React ad egy [[állapot|state]]ot:
egy értéket, amelyet a React őriz a komponensnek, és ha a Reacton keresztül módosítod, a komponens újra lefut, az oldal
pedig újrarajzolódik. Ezt a `useState` [[hook]]kal kéred (minden hook neve `use`-zal kezdődik):

```jsx file=src/App.jsx mark=1,6,9
import { useState } from 'react'
import './App.css'
import Article from './components/Article.jsx'

function App() {
  const [theme, setTheme] = useState('light')

  return (
    <main className="app" data-theme={theme}>
      <Article />
    </main>
  )
}

export default App
```

A `useState('light')` egy párt ad vissza, a `const [theme, setTheme]` pedig szétszedi: a `theme` a jelenlegi érték (az elején
`'light'`), a `setTheme` pedig a függvény, amellyel megváltoztatod. A `data-theme={theme}` az aktuális értéket írja az
attribútumba: a kapcsos zárójel JavaScript-értéket tesz a JSX-be.

:::concept Az állapot egy mondatban
A képernyő az állapot függvénye: ugyanabból az állapotból mindig ugyanaz az oldal rajzolódik. Sosem nyúlsz kézzel az
oldalhoz. Az állapotot változtatod, és a React újrarajzolja, ami tőle függ.
:::

### A kapcsoló

A gomb külön komponens: a kellő dolgokat [[propok|props]]on kapja, vagyis azokon az értékeken át, amelyeket a szülő a
címkéjére ír, mint a HTML-attribútumokat (a `{ theme, onToggle }` veszi ki őket). A jelenlegi téma mondja meg, mit írjon, az `onToggle`
pedig egy függvény, amelyet kattintáskor meghív. Hozd létre a `src/components/ThemeToggle.jsx` fájlt:

```jsx file=src/components/ThemeToggle.jsx mark=5-6
import './ThemeToggle.css'

function ThemeToggle({ theme, onToggle }) {
  return (
    <button type="button" className="theme-toggle" onClick={onToggle}>
      {theme === 'dark' ? 'Világos mód' : 'Sötét mód'}
    </button>
  )
}

export default ThemeToggle
```

Az `onClick` egy [[eseménykezelő|event handler]]: a React meghívja a neki adott függvényt, amikor a gombra kattintanak. Az
`onToggle`-t a szülőtől kapjuk, így a gomb nem tudja, mi fog történni, csak azt, hogy valaminek történnie kell. A
`theme === 'dark' ? 'Világos mód' : 'Sötét mód'` feltételes kifejezés: ha a téma sötét, az első szöveg, különben a második.
A felirat mindig azt a módot nevezi meg, amelyet a kattintás hoz. A megjelenése a
`src/components/ThemeToggle.css` fájlba kerül; a színek ugyanazok a változók, így a gomb együtt vált az oldallal:

```css file=src/components/ThemeToggle.css
.theme-toggle {
  padding: 8px 16px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--surface);
  color: var(--text);
  font: inherit;
  cursor: pointer;
}

.theme-toggle:hover {
  border-color: var(--accent);
}
```

Most az `App` birtokolja az állapotot és a függvényt, amely módosítja. Tegyél felülre egy sávot a gombnak, és egy szabályt hozzá
az `App.css`-be:

```jsx file=src/App.jsx mark=4,9-11,15-17
import { useState } from 'react'
import './App.css'
import Article from './components/Article.jsx'
import ThemeToggle from './components/ThemeToggle.jsx'

function App() {
  const [theme, setTheme] = useState('light')

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light')
  }

  return (
    <main className="app" data-theme={theme}>
      <header className="app__bar">
        <ThemeToggle theme={theme} onToggle={toggleTheme} />
      </header>
      <Article />
    </main>
  )
}

export default App
```

```css file=src/App.css
.app__bar {
  display: flex;
  justify-content: flex-end;
  max-width: 640px;
  margin: 0 auto 24px;
}
```

Ezt a szabályt az `App.css` végére írd. A `toggleTheme` nyílfüggvény, a függvényírás rövid módja. Azt mondja: ha a téma világos,
az új sötét, különben világos. A `setTheme` eltárolja, a React újra lefuttatja az `App`-ot, és az oldal az új `data-theme`-mel
rajzolódik ki.

:::check Ellenőrzés
Kattints a gombra: az oldal sötétre vált, a felirat „Világos mód” lesz; kattints újra, és megint világos. A gomb maga is
színt vált. A kezdő szint kész: commitold (`git add .`, majd `git commit -m "Beginner level done"`).
:::

:::try Próbáld ki
Írd az `onClick={toggleTheme()}` alakot zárójellel, mentsd, és nézd a böngészőt. A React végtelen ciklusba kerül és
panaszkodik: a függvényt a rajzolás közben hívtad meg, ahelyett hogy átadtad volna. Vedd ki újra a zárójelet. A
függvényt át kell adni, nem meghívni.
:::

:::mistake Gyakori hiba
Ne így változtass az állapoton: `theme = 'dark'`. Ez csak a változót módosítja, a Reactnak senki nem szól. Mindig a `useState`
által adott függvényt használd (`setTheme`).
:::

### Kapcsoló, amelyet a képernyőolvasó is ért

Egy gomb, amely csak a szövegét változtatja, keveset mond annak, aki nem látja az oldalt. Az `aria-pressed` megmondja a
kisegítő technológiának, hogy a kapcsoló éppen be van-e kapcsolva. Add hozzá a gombhoz:

```jsx file=src/components/ThemeToggle.jsx mark=5
import './ThemeToggle.css'

function ThemeToggle({ theme, onToggle }) {
  return (
    <button type="button" className="theme-toggle" aria-pressed={theme === 'dark'} onClick={onToggle}>
      {theme === 'dark' ? 'Világos mód' : 'Sötét mód'}
    </button>
  )
}

export default ThemeToggle
```

Az `aria-pressed` itt `true` vagy `false`, és a képernyőolvasó azt mondja: „kapcsológomb, lenyomva”, ha a sötét téma be van
kapcsolva.

## Közép szint {level=2}

### Egy hook, amely emlékszik

Most egy frissítés visszavisz a világos módba. A böngésző tud tárolni apróságokat az oldalnak: a [[localStorage]] szöveget
tárol egy név alatt, és az oldal bezárása után is megvan. Ha pedig még senki sem választott, a jó oldal a gép saját
beállítását követi, amelyet a CSS és a JavaScript a `prefers-color-scheme` médiajellemzőként olvas a `window.matchMedia`
segítségével.

Mindez összetartozik, ezért kivisszük az `App`-ból egy [[saját hook|custom hook]]ba: egy `use`-zal kezdődő nevű függvénybe,
amely használhat más hookokat. Hozd létre a `src/useDarkMode.js` fájlt:

```js file=src/useDarkMode.js mark=3-4,7-11,14,16-20,22
import { useState } from 'react'

const KEY = 'dark-mode-theme'
const QUERY = '(prefers-color-scheme: dark)'

// A mentett választás az erősebb; ha nincs, a rendszerbeállítást követjük.
function readTheme() {
  const saved = localStorage.getItem(KEY)
  if (saved === 'light' || saved === 'dark') return saved
  return window.matchMedia(QUERY).matches ? 'dark' : 'light'
}

export function useDarkMode() {
  const [theme, setTheme] = useState(readTheme)

  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    localStorage.setItem(KEY, next)
    setTheme(next)
  }

  return [theme, toggle]
}
```

A `useState(readTheme)` függvényt kap, nem értéket: a React egyszer, az első rajzoláskor meghívja, hogy megkapja a kezdőértéket.
A kapcsoló az új választást elmenti, mielőtt beállítja az állapotot. Csak a valódi kattintás mentődik, így a „még nem
választott” állapot lehetséges marad. Az `App`-ban a `useState` helyett használd a hookot:

```jsx file=src/App.jsx mark=4,7
import './App.css'
import Article from './components/Article.jsx'
import ThemeToggle from './components/ThemeToggle.jsx'
import { useDarkMode } from './useDarkMode.js'

function App() {
  const [theme, toggleTheme] = useDarkMode()

  return (
    <main className="app" data-theme={theme}>
      <header className="app__bar">
        <ThemeToggle theme={theme} onToggle={toggleTheme} />
      </header>
      <Article />
    </main>
  )
}

export default App
```

:::check Ellenőrzés
Válaszd a sötét módot, és frissítsd az oldalt: sötét marad. Az újrakezdéshez nyisd meg a fejlesztői eszközöket (++F12++),
**Application** → **Local Storage**, és töröld a `dark-mode-theme` bejegyzést.
:::

### A rendszer követése

Ha valaki este átváltja a gépét világosról sötétre, az oldalnak, amelyhez nem nyúlt, követnie kell. A `matchMedia` objektum
`change` eseménnyel szól. A Reacten kívüli dolog figyelése az [[useEffect]] feladata: az oldal kirajzolása után fut, amit
visszaad, az pedig takarít. Add hozzá a hookhoz:

```js file=src/useDarkMode.js mark=1,16-23
import { useEffect, useState } from 'react'

const KEY = 'dark-mode-theme'
const QUERY = '(prefers-color-scheme: dark)'

function readTheme() {
  const saved = localStorage.getItem(KEY)
  if (saved === 'light' || saved === 'dark') return saved
  return window.matchMedia(QUERY).matches ? 'dark' : 'light'
}

export function useDarkMode() {
  const [theme, setTheme] = useState(readTheme)

  // Amíg nincs mentett választás, követjük a rendszert, ha az változik.
  useEffect(() => {
    const media = window.matchMedia(QUERY)
    const onChange = (event) => {
      if (!localStorage.getItem(KEY)) setTheme(event.matches ? 'dark' : 'light')
    }
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    localStorage.setItem(KEY, next)
    setTheme(next)
  }

  return [theme, toggle]
}
```

A végén lévő üres lista, a `[]`, azt mondja: egyszer állítsd be, amikor a komponens először megjelenik. A visszaadott függvény a
takarítás, és a React akkor futtatja, amikor a komponens eltűnik. Nélküle a figyelő ottmaradna.

:::try Próbáld ki
Töröld újra a mentett `dark-mode-theme` értéket. A fejlesztői eszközökben a három pont → **More tools** → **Rendering**
alatt állítsd az „Emulate CSS media feature prefers-color-scheme” értékét sötétre: az oldal magától sötét lesz. Kattints
egyszer a gombra, és ezután az oldal téged követ, nem a rendszert.
:::

:::mistake Gyakori hiba
A takarítás kihagyása. Fejlesztés közben a React szándékosan kétszer rajzolja ki a komponenseket, éppen ennek elkapására:
`removeEventListener` nélkül két figyelőd lenne. A jó effektet bármennyiszer el lehet indítani és le lehet állítani.
:::

## Haladó szint {level=3}

### Context: a téma mindenhol

Ma az `App` adja át a témát a `ThemeToggle`-nek. Egy nagyobb appban a gomb mélyen van, és a köztes komponenseknek mind
továbbadogatni kellene a propokat. A [[Context]] ezt oldja meg: egy magasabban lévő komponens szolgáltat egy értéket, és
bármelyik alatta lévő közvetlenül olvashatja. Hozd létre a `src/ThemeContext.jsx` fájlt:

```jsx file=src/ThemeContext.jsx mark=1-2,4,6-9,11-13
import { createContext, useContext } from 'react'
import { useDarkMode } from './useDarkMode.js'

const ThemeContext = createContext(null)

export function ThemeProvider({ children }) {
  const [theme, toggle] = useDarkMode()
  return <ThemeContext value={{ theme, toggle }}>{children}</ThemeContext>
}

export function useTheme() {
  return useContext(ThemeContext)
}
```

A `createContext` megcsinálja a csatornát, a provider belerakja a `{ theme, toggle }` értéket mindennek, ami benne van, a
`useTheme` pedig egy kis hook, amely kiolvassa. A `children` a komponens nyitó és záró címkéje közötti tartalom. A
gombnak most nem kellenek propok:

```jsx file=src/components/ThemeToggle.jsx mark=1,4-5,8
import { useTheme } from '../ThemeContext.jsx'
import './ThemeToggle.css'

function ThemeToggle() {
  const { theme, toggle } = useTheme()

  return (
    <button type="button" className="theme-toggle" aria-pressed={theme === 'dark'} onClick={toggle}>
      {theme === 'dark' ? 'Világos mód' : 'Sötét mód'}
    </button>
  )
}

export default ThemeToggle
```

Az `App` kettéválik: az `App` szolgáltat, az alatta lévő `Page` pedig olvashat. Egy komponens nem használhatja azt a
contextet, amelyet maga szolgáltat, mert a providernek fölötte kell lennie:

```jsx file=src/App.jsx mark=4,6-7,12,19-25
import './App.css'
import Article from './components/Article.jsx'
import ThemeToggle from './components/ThemeToggle.jsx'
import { ThemeProvider, useTheme } from './ThemeContext.jsx'

function Page() {
  const { theme } = useTheme()

  return (
    <main className="app" data-theme={theme}>
      <header className="app__bar">
        <ThemeToggle />
      </header>
      <Article />
    </main>
  )
}

function App() {
  return (
    <ThemeProvider>
      <Page />
    </ThemeProvider>
  )
}

export default App
```

:::check Ellenőrzés
A képernyőn semmi sem változott, és éppen ez a lényeg: a gomb most az `App` propjai nélkül éri el a témát.
:::

### Finom átmenet

Pattanás helyett a színek átúszhatnak. Add ezt az `App.css` végéhez:

```css file=src/App.css
/* A színek finoman változnak, hacsak a felhasználó nem kért kevesebb mozgást. */
.app,
.app * {
  transition:
    background-color 0.3s,
    color 0.3s,
    border-color 0.3s;
}

@media (prefers-reduced-motion: reduce) {
  .app,
  .app * {
    transition: none;
  }
}
```

A `transition` azt mondja a böngészőnek, hogy animálja ezeket a tulajdonságokat, ha megváltoznak. Vannak, akiknek rosszullétet
okoz a mozgó képernyő, ezért kikapcsolják az animációkat a gépükön. A `prefers-reduced-motion: reduce` az, amelyen át az
oldal ezt meghallja, és itt egyszerűen kikapcsolja az átmenetet.

:::try Próbáld ki
Adj hozzá egy harmadik témát: egy `.app[data-theme='peacock']` szabályt a saját változóival, és a `useDarkMode` lépkedjen
egy listán (`['light', 'dark', 'peacock']`). Egy igazi témarendszer így néz ki.
:::

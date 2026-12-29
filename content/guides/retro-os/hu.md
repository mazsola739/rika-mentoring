# Mit építünk

Egy kis **retró asztal** a böngészőben: kékeszöld háttér, ikonok, tálca, Start menü és óra. Duplán kattintasz egy ikonra, és megnyílik egy ablak: a címsoránál fogva **húzhatod**, a sarkánál **átméretezheted**, kis méretre teheted a tálcára, teljes méretűre nagyíthatod, és bezárhatod. Az az ablak, amire kattintasz, mindig előre kerül. Az ablakokban három kis app fut: egy jegyzettömb, ami megjegyzi a szöveged, egy aknakereső és egy színlelt zenelejátszó. Töltsd újra az oldalt, és az ablakok ott lesznek, ahol hagytad őket.

Semmi nincs kölcsönvéve egy valódi rendszerből: a megjelenés általános retró stílus (szürke keretek, kék címsor), a nevek kitaláltak, az ikonokat pedig [[SVG]]-ként rajzoljuk a kódban. Az igazi lecke az **ablakkezelés**: egy ablak csak egy számokból álló rekord (pozíció, méret, takarási sorrend), az egész asztal pedig ilyen rekordok listája.

:::levels
- Asztal ikonokkal, Start menüvel, órával és egyetlen ablakkal, ami nyílik és záródik. | kb. 1,5 óra
- Sok ablak reducerben és Contextben: húzás, bezárás, a kattintott legfelül. | kb. 2,5 óra
- Átméretezés, kis méret és teljes méret, tálcagombok, három mini app, mentett állapot. | kb. 3 óra
:::

**Jó, ha ismered** (ajánlott, de nem feltétel): state és effectek, `useReducer` és Context.

## Kezdő szint {level=1}

### Mielőtt belekezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 49-retro-os/start https://github.com/mazsola739/rika-mentoring.git retro-desktop
cd retro-desktop
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `retro-desktop` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldalon "Retro desktop" látszik. Három dolog már készen áll a `src/`-ben: az `App.css` (osztálynevek: `os__screen`, `os__window`, `os__taskbar`, …), az `icons.jsx` (négy kis SVG kép és egy `ICONS` objektum, ami név szerint keres: `ICONS.notepad`) és a `minesweeper.js` (a játék szabályai sima függvényekként, a haladó szinten használjuk).
:::

### Az appok listája

A kódban a függvényeket [[arrow function|nyílfüggvényként]] írjuk: a `const Name = () => { … }` ugyanazt csinálja, mint a `function Name() { … }`, és ha a törzs egyetlen kifejezés, azt `return` nélkül adja vissza.

Az asztal egy appokból álló listából épül fel; minden ikon, menüpont és ablak ebből jön. Készítsd el a `src/apps.jsx` fájlt:

```jsx file=src/apps.jsx
// The list of mini apps. `w` and `h` are the size of the window when it opens.
export const APPS = [
  { id: 'notepad', title: 'Jegyzettömb', w: 380, h: 300 },
  { id: 'mines', title: 'Aknakereső', w: 320, h: 400 },
  { id: 'player', title: 'Lejátszó', w: 340, h: 380 },
  { id: 'about', title: 'Névjegy', w: 320, h: 200 },
]

export const findApp = (id) => APPS.find((app) => app.id === id)
```

Egy app hozzáadása később egyetlen sor ide. Ez a lecke ötlete: a kód többi része egyetlen appot sem ismer név szerint.

### Az óra

A `useState` megőriz egy értéket, és ha változik, újrarajzolja a komponenst. A `useEffect` a képernyő kirajzolása után futtat kódot.

A `src/components/Clock.jsx` mutatja az időt és frissíti. Az időzítő mellékhatás, ezért [[useEffect]]-ben él, a **takarító** függvény pedig leállítja, amikor az óra eltűnik:

```jsx file=src/components/Clock.jsx
import { useEffect, useState } from 'react'

const Clock = () => {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 10_000)
    return () => clearInterval(timer)
  }, [])

  return (
    <time className="os__clock" dateTime={now.toISOString()}>
      {now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
    </time>
  )
}

export default Clock
```

Tíz másodperc gyakran elég egy olyan órának, ami csak a perceket mutatja, és csendben tartja az oldalt.

### A tálca és a Start menü

Egy komponens [[props]]-ként kapja a bemeneteit a szülőtől; a lenti `onOpen` is ilyen: egy meghívható függvény.

`src/components/Taskbar.jsx`: egy Start gomb, ami menüt nyit, és jobbra az óra. Egyelőre egy menüpontra kattintva az `onOpen` hívódik:

```jsx file=src/components/Taskbar.jsx
import { useEffect, useRef, useState } from 'react'
import { APPS } from '../apps.jsx'
import { ICONS } from '../icons.jsx'
import Clock from './Clock.jsx'

const Taskbar = ({ onOpen }) => {
  const [menuOpen, setMenuOpen] = useState(false)
  const bar = useRef(null)

  // While the menu is open, a click anywhere outside the bar closes it.
  useEffect(() => {
    if (!menuOpen) return
    const close = (event) => {
      if (!bar.current.contains(event.target)) setMenuOpen(false)
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [menuOpen])

  const open = (app) => {
    onOpen(app)
    setMenuOpen(false)
  }

  return (
    <div className="os__taskbar" ref={bar}>
      <button type="button" className="os__start" aria-expanded={menuOpen} aria-haspopup="menu" onClick={() => setMenuOpen(!menuOpen)}>
        Start
      </button>
      {menuOpen && (
        <ul className="os__menu" role="menu" aria-label="Start menü">
          {APPS.map((app) => {
            const Icon = ICONS[app.id]
            return (
              <li key={app.id} role="none">
                <button type="button" role="menuitem" onClick={() => open(app)}>
                  <Icon />
                  {app.title}
                </button>
              </li>
            )
          })}
        </ul>
      )}
      <div className="os__tasks" />
      <Clock />
    </div>
  )
}

export default Taskbar
```

Az effect a "bezárás külső kattintásra" mintája: az egész `document`-en (tehát a komponensen kívül) lévő figyelő, ami csak akkor van felrakva, amíg a menü nyitva van, és a takarításban leszedjük. A tálcán lévő [[ref]] a `contains`-szel válaszol arra, hogy "a tálcán belül volt a kattintás?". Az `ICONS[app.id]` egy komponenst ad, ezért `<Icon />`-ként rajzoljuk ki (nagybetűvel, mert komponens, nem tag).

### A képernyő és egy ablak

`src/components/Screen.jsx`: az ikonok, egy ablak, a tálca. Az egyetlen state egyelőre az, hogy melyik app van nyitva (`openId`):

```jsx file=src/components/Screen.jsx
import { useState } from 'react'
import { APPS, findApp } from '../apps.jsx'
import { ICONS } from '../icons.jsx'
import Taskbar from './Taskbar.jsx'

const Screen = () => {
  const [openId, setOpenId] = useState(null)
  const app = openId && findApp(openId)

  return (
    <div className="os__screen" role="group" aria-label="Az asztal">
      <div className="os__icons">
        {APPS.map((item) => {
          const Icon = ICONS[item.id]
          return (
            <button key={item.id} type="button" className="os__icon" onDoubleClick={() => setOpenId(item.id)} onKeyDown={(event) => event.key === 'Enter' && setOpenId(item.id)}>
              <Icon />
              {item.title}
            </button>
          )
        })}
      </div>
      {app && (
        <section className="os__window os__window--active" style={{ left: 40, top: 30, width: app.w, height: app.h }} aria-label={app.title}>
          <div className="os__bar">
            <span className="os__bar-title">{app.title}</span>
            <button type="button" className="os__btn" aria-label="Bezárás" onClick={() => setOpenId(null)}>
              ×
            </button>
          </div>
          <div className="os__body">Itt lesz a(z) {app.title} app.</div>
        </section>
      )}
      <Taskbar onOpen={(item) => setOpenId(item.id)} />
    </div>
  )
}

export default Screen
```

Az ikonok valódi `button`-ök, így a billentyűzet működik: Tabbal egy ikonra állsz, az Enter megnyitja. Az ablak helye és mérete inline `style`-ba kerül, mert ezek **változó számok** (hamarosan húzás közben); ami nem változik, az a CSS-ben van. Rajzold ki az `App.jsx`-ben:

```jsx file=src/App.jsx
import './App.css'
import Screen from './components/Screen.jsx'

const App = () => {
  return (
    <main className="os">
      <h1 className="os__title">Retro asztal</h1>
      <p className="os__notice">Egy játékos, általános retró asztal: nincs mögötte operációs rendszer. Kattints duplán egy ikonra, vagy használd a Start menüt.</p>
      <Screen />
    </main>
  )
}

export default App
```

:::check Ellenőrzés
Egy kékeszöld képernyő, balra négy ikon, alul egy szürke tálca, jobbra az idővel. Kattints duplán a "Jegyzettömb"-re: megnyílik egy ablak címsorral; a × bezárja. A Start megnyitja a menüt; kattints egy elemre: ablak; kattints a menün kívülre: bezárul. Tabbal állj egy ikonra, és nyomj Entert. A kezdő szint kész: commit.
:::

## Középhaladó szint {level=2}

### Egy ablak egy rekord

Egy ablak nem elég egy asztalhoz. Mit kell tudnunk minden nyitott ablakról? Hol van (`x`, `y`), mekkora (`w`, `h`), és **melyik van elöl** (`z`, a takarási sorrend: minél nagyobb, annál közelebb). Ez egy [[object]]:

```js
{ id: 'notepad', x: 36, y: 24, w: 380, h: 300, z: 3 }
```

Az összes nyitott ablak ilyen objektumok [[array]]-e, és az asztalon minden művelet (megnyitás, bezárás, mozgatás, előrehozás) ennek a tömbnek a módosítása. Sok művelet egyetlen beágyazott állapoton: ide a `useReducer` illik: a **reducer** egy függvény, ami megkapja a jelenlegi állapotot és egy *actiont* (azt, hogy mi történt), és visszaadja az új állapotot, a `dispatch` pedig actiont küld neki. Készítsd el a `src/windowsReducer.js` fájlt:

```js file=src/windowsReducer.js
// State: { z, windows: [{ id, x, y, w, h, z }] }
// `id` is the id of the app: every app has at most one window. `z` is the stacking order. `state.z` is the highest
// number handed out so far. Every case returns a new state; nothing is changed in place.
export const initialState = { z: 0, windows: [] }

const change = (state, id, update) => ({ ...state, windows: state.windows.map((win) => (win.id === id ? update(win) : win)) })

// Brings a window to the front: it gets a number higher than all the others.
const raise = (state, id) => ({ ...change(state, id, (win) => ({ ...win, z: state.z + 1 })), z: state.z + 1 })

export const windowsReducer = (state, action) => {
  switch (action.type) {
    case 'open': {
      if (state.windows.some((win) => win.id === action.id)) return raise(state, action.id) // already open: just show it
      const step = (state.windows.length % 6) * 28 // each new window sits a bit lower and to the right
      const win = { id: action.id, x: 36 + step, y: 24 + step, w: action.w, h: action.h, z: state.z + 1 }
      return { z: state.z + 1, windows: [...state.windows, win] }
    }
    case 'focus':
      return raise(state, action.id)
    case 'close':
      return { ...state, windows: state.windows.filter((win) => win.id !== action.id) }
    case 'move':
      return change(state, action.id, (win) => ({ ...win, x: action.x, y: action.y }))
    default:
      return state
  }
}

// The active window is the one in front: the highest `z`.
export const activeId = (state) => [...state.windows].sort((a, b) => b.z - a.z)[0]?.id ?? null
```

Két kis döntés. **Egy ablak appenként**: egy már nyitott app megnyitása csak előrehozza az ablakát, ahogy a legtöbb kis eszköz viselkedik, és így az app id-ja lehet az ablak id-ja. A **takarási szám** csak nő (`state.z + 1`): egy ablak előrehozásához olyan számot adsz neki, amilyen senkinek sincs, a többit nem kell átrendezni. A `change` és a `raise` két kis segéd: lemásolják a listát, és egy ablakot kicserélnek benne.

### Context: bármelyik komponens nyithat ablakot

Az ikonoknak, a Start menünek, a tálcagomboknak és magának az ablakoknak is olvasniuk kell az ablakokat vagy actiont kell küldeniük. A `state` és a `dispatch` leadogatása minden szinten kuszaság lenne, ezért [[Context]]-et használunk: ezzel egy magasabban lévő komponens értéket kínálhat mindennek, ami alatta van. `src/desktop.jsx`:

```jsx file=src/desktop.jsx
import { createContext, useContext, useReducer } from 'react'
import { activeId, initialState, windowsReducer } from './windowsReducer.js'

const DesktopContext = createContext(null)

// Holds the windows for the whole desktop. Any component can open, move or close a window with `dispatch`.
export const DesktopProvider = ({ children }) => {
  const [state, dispatch] = useReducer(windowsReducer, initialState)
  return <DesktopContext.Provider value={{ state, dispatch, active: activeId(state) }}>{children}</DesktopContext.Provider>
}

export const useDesktop = () => useContext(DesktopContext)
```

Az `App.jsx`-ben csomagold be a képernyőt a `DesktopProvider`-be:

```jsx file=src/App.jsx
import './App.css'
import Screen from './components/Screen.jsx'
import { DesktopProvider } from './desktop.jsx'

const App = () => {
  return (
    <main className="os">
      <h1 className="os__title">Retro asztal</h1>
      <p className="os__notice">Egy játékos, általános retró asztal: nincs mögötte operációs rendszer. Kattints duplán egy ikonra, vagy használd a Start menüt.</p>
      <DesktopProvider>
        <Screen />
      </DesktopProvider>
    </main>
  )
}

export default App
```

Most az elemek a desktopot olvassák, nem propokat kapnak. A `Taskbar.jsx`-ben vedd ki az `onOpen` propot, és használd a contextet:

```jsx file=src/components/Taskbar.jsx
import { useDesktop } from '../desktop.jsx'

// …in Taskbar: no props any more.
const { dispatch } = useDesktop()

const open = (app) => {
  dispatch({ type: 'open', id: app.id, w: app.w, h: app.h })
  setMenuOpen(false)
}
```

A `Screen.jsx` pedig elveszíti a `useState`-et, és rekordonként egy `Window`-t rajzol:

```jsx file=src/components/Screen.jsx
import { APPS, findApp } from '../apps.jsx'
import { useDesktop } from '../desktop.jsx'
import { ICONS } from '../icons.jsx'
import Taskbar from './Taskbar.jsx'
import Window from './Window.jsx'

const Screen = () => {
  const { state, dispatch, active } = useDesktop()
  const open = (app) => dispatch({ type: 'open', id: app.id, w: app.w, h: app.h })

  return (
    <div className="os__screen" role="group" aria-label="Az asztal">
      <div className="os__icons">
        {APPS.map((app) => {
          const Icon = ICONS[app.id]
          return (
            <button key={app.id} type="button" className="os__icon" onDoubleClick={() => open(app)} onKeyDown={(event) => event.key === 'Enter' && open(app)}>
              <Icon />
              {app.title}
            </button>
          )
        })}
      </div>
      {state.windows.map((win) => (
        <Window key={win.id} win={win} app={findApp(win.id)} active={win.id === active} />
      ))}
      <Taskbar />
    </div>
  )
}

export default Screen
```

### A Window komponens

A `src/components/Window.jsx` megkapja a rekordot, és kirajzolja. A keret stílusa az inline `left`, `top`, `width`, `height` és `zIndex`, egyenesen a rekordból, így a rekord módosítása mozgatja az ablakot. Az ablak bármely pontjára kattintás előrehozza (csak ha még nincs elöl, hogy ne legyen felesleges frissítés):

```jsx file=src/components/Window.jsx
import { useDesktop } from '../desktop.jsx'

// One window: a title bar, a close button and the body.
const Window = ({ win, app, active }) => {
  const { dispatch } = useDesktop()

  return (
    <section className={`os__window${active ? ' os__window--active' : ''}`} style={{ left: win.x, top: win.y, width: win.w, height: win.h, zIndex: win.z }} aria-label={app.title} onPointerDown={() => !active && dispatch({ type: 'focus', id: win.id })}>
      <div className="os__bar">
        <span className="os__bar-title">{app.title}</span>
        <button type="button" className="os__btn" aria-label="Bezárás" onClick={() => dispatch({ type: 'close', id: win.id })}>
          ×
        </button>
      </div>
      <div className="os__body">Itt lesz a(z) {app.title} app.</div>
    </section>
  )
}

export default Window
```

:::check Ellenőrzés
Nyisd meg a Jegyzettömböt és az Aknakeresőt az ikonokról: két ablak, a második kicsit lejjebb és jobbra, kék címsorral (az aktív); a másik címsor szürke. Kattints az elsőre: előreugrik és kék sávot kap. Kattints duplán egy ikonra, aminek az ablaka nyitva van: előre kerül, nem nyílik másik. A × csak azt az ablakot zárja be.
:::

### Húzás

A húzás három esemény kis tánca: pointer **down** (indul, megjegyzi, hol), pointer **move** (az ablakot annyival mozgatja, amennyit a mutató megtett), pointer **up** (megáll). *Pointer eseményeket* használunk, amik ugyanazzal a kóddal fedik le az egeret, a tollat és az ujjat. Kétszer is kell ez a minta (mozgatás és később átméretezés), ezért [[custom hook]] lesz: egy saját függvény, aminek a neve `use`-zal kezdődik, és más hookokat használ. `src/useDrag.js`:

```js file=src/useDrag.js
import { useRef } from 'react'

// Dragging with pointer events (they cover mouse, pen and finger). Spread the result onto an element:
//   <div {...useDrag(from, onMove)} />
// `from()` returns the starting values (a window's x and y, say); `onMove(dx, dy, start)` is called while the pointer
// moves, with how far it has travelled. setPointerCapture keeps the events coming even when the pointer leaves the element.
export const useDrag = (from, onMove) => {
  const start = useRef(null)
  return {
    onPointerDown: (event) => {
      if (event.button !== 0 || event.target.closest('button')) return // a click on a button must stay a click
      event.currentTarget.setPointerCapture(event.pointerId)
      start.current = { x: event.clientX, y: event.clientY, from: from() }
    },
    onPointerMove: (event) => {
      if (start.current) onMove(event.clientX - start.current.x, event.clientY - start.current.y, start.current.from)
    },
    onPointerUp: () => {
      start.current = null
    },
  }
}
```

A kezdő adat egy [[ref]]-ben van, nem state-ben: minden húzásnál változik, de emiatt semmit sem kell újrarajzolni (az újrarajzolás az `onMove`-beli `dispatch`-ből jön). A `from` azt adja vissza, hol volt az ablak az elején; minden mozgás **ebből** a kezdetből számolja az új pozíciót, nem az előző mozgásból, így a kerekítési hibák nem halmozódhatnak. A `Window`-ban:

```jsx file=src/components/Window.jsx
import { useDrag } from '../useDrag.js'

// …in Window, before the return:
const move = useDrag(
  () => ({ x: win.x, y: win.y }),
  (dx, dy, start) => dispatch({ type: 'move', id: win.id, x: start.x + dx, y: Math.max(0, start.y + dy) }),
)

// …and the title bar becomes:
<div className="os__bar" {...move}>
```

A `Math.max(0, …)` megakadályozza, hogy a címsort a képernyő fölé húzd, ahol soha többé nem tudnád megfogni.

:::check Ellenőrzés
Fogd meg a címsort és húzd: az ablak simán követi a mutatót, akkor is, ha gyorsan mozgatod, és nem húzhatod a tetején túl. A × gomb még zár (a húzás figyelmen kívül hagyja a gombokat). Húzz egy ablakot egy másik fölé: az, amelyiket megfogtad, felül van. A középhaladó szint kész: commit.
:::

:::mistake Gyakori hiba
A húzás kezdetét `useState`-ben tartani. Minden `setState` újrarajzolja a komponenst, a kezdő érték pedig sehol sem látszik, tehát felesleges újrarajzolás lenne; ráadásul a state egy renderrel lemaradna a mozgáskezelőben. A [[ref]] a megfelelő hely egy olyan értéknek, amit csak *később olvasol*.
:::

## Haladó szint {level=3}

### Átméretezés, kis méret, teljes méret

Még három dolog, amit egy ablak tud, tehát még két mező (`minimized`, `maximized`) és négy action. A méretnek alsó határa van (az ablaknak használhatónak kell maradnia). Módosítsd a `windowsReducer.js`-t:

```js file=src/windowsReducer.js
export const MIN_W = 240
export const MIN_H = 140

// …in the 'open' case the new record gets two more fields:
const win = { id: action.id, x: 36 + step, y: 24 + step, w: action.w, h: action.h, z: state.z + 1, minimized: false, maximized: false }

// Raising also brings a window back from the taskbar:
const raise = (state, id) => ({ ...change(state, id, (win) => ({ ...win, z: state.z + 1, minimized: false })), z: state.z + 1 })

// …and new cases:
case 'closeAll':
  return { ...state, windows: [] }
case 'resize':
  return change(state, action.id, (win) => ({ ...win, w: Math.max(MIN_W, action.w), h: Math.max(MIN_H, action.h) }))
case 'minimize':
  return change(state, action.id, (win) => ({ ...win, minimized: true }))
case 'toggleMax':
  return change(state, action.id, (win) => ({ ...win, maximized: !win.maximized }))

// The active window is the highest one that is not minimized.
export const activeId = (state) => state.windows.filter((win) => !win.minimized).sort((a, b) => b.z - a.z)[0]?.id ?? null
```

A kis méretre tétel nem törli a rekordot, csak megjelöli: az ablak eltűnik a képernyőről, de a tálcán marad, az appja pedig megtartja az állapotát. A `filter` új tömböt csinál, így az utána következő `sort` nem nyúl a state-hez. A `Window.jsx`-ben a fogantyú ugyanazt a hookot használja, mint a címsor, a gombok az új actionöket küldik, az elrejtést és a nagyítást pedig az osztálynevek végzik (a CSS-ben van `os__window--min` `display: none`-nal, és `os__window--max`, ami kitölti a képernyőt):

```jsx file=src/components/Window.jsx
import { useDesktop } from '../desktop.jsx'
import { ICONS } from '../icons.jsx'
import { useDrag } from '../useDrag.js'

// Egy ablak: címsor három gombbal, a törzs és az átméretező fogantyú.
const Window = ({ win, app, active }) => {
  const { dispatch } = useDesktop()
  const Icon = ICONS[app.id]

  const move = useDrag(
    () => ({ x: win.x, y: win.y }),
    (dx, dy, start) => dispatch({ type: 'move', id: win.id, x: start.x + dx, y: Math.max(0, start.y + dy) }),
  )
  const resize = useDrag(
    () => ({ w: win.w, h: win.h }),
    (dx, dy, start) => dispatch({ type: 'resize', id: win.id, w: start.w + dx, h: start.h + dy }),
  )

  const className = ['os__window', active && 'os__window--active', win.maximized && 'os__window--max', win.minimized && 'os__window--min'].filter(Boolean).join(' ')

  return (
    <section className={className} style={{ left: win.x, top: win.y, width: win.w, height: win.h, zIndex: win.z }} aria-label={app.title} onPointerDown={() => !active && dispatch({ type: 'focus', id: win.id })}>
      <div className="os__bar" {...move} onDoubleClick={() => dispatch({ type: 'toggleMax', id: win.id })}>
        <Icon />
        <span className="os__bar-title">{app.title}</span>
        <button type="button" className="os__btn" aria-label="Kis méret" onClick={() => dispatch({ type: 'minimize', id: win.id })}>
          _
        </button>
        <button type="button" className="os__btn" aria-label={win.maximized ? 'Visszaállítás' : 'Teljes méret'} onClick={() => dispatch({ type: 'toggleMax', id: win.id })}>
          {win.maximized ? '❐' : '□'}
        </button>
        <button type="button" className="os__btn" aria-label="Bezárás" onClick={() => dispatch({ type: 'close', id: win.id })}>
          ×
        </button>
      </div>
      <div className="os__body">Itt lesz a(z) {app.title} app.</div>
      {!win.maximized && <div className="os__grip" {...resize} />}
    </section>
  )
}

export default Window
```

Egyelőre az ablak törzsében a régi mondat marad: az appok a „A mini appok” lépésben kerülnek bele. A címsorra duplán kattintás nagyít és visszaállít, mint minden asztalon. Egy kis méretre tett ablak megtartja a helyét a listában, így a visszaállítása oda teszi vissza, ahol volt.

### Tálcagombok

Minden nyitott ablak kap egy gombot a tálcán: az aktívra kattintás kis méretre teszi, bármelyik másikra kattintás előhozza (a `raise` kiveszi a tálcáról). A `Taskbar.jsx`-ben töltsd ki az `os__tasks` területet:

```jsx file=src/components/Taskbar.jsx
// …in Taskbar, with `const { state, dispatch, active } = useDesktop()`:
const toggle = (win) => dispatch({ type: win.id === active ? 'minimize' : 'focus', id: win.id })

// …and in place of the empty os__tasks div:
<div className="os__tasks">
  {state.windows.map((win) => {
    const Icon = ICONS[win.id]
    return (
      <button key={win.id} type="button" className="os__task" aria-pressed={win.id === active} onClick={() => toggle(win)}>
        <Icon />
        {findApp(win.id).title}
      </button>
    )
  })}
</div>
```

Importáld a `findApp`-ot az `APPS` mellé. Adj a Start menü végére egy "Minden ablak bezárása" elemet is egy `<li role="none"><hr /></li>` után, ami a `{ type: 'closeAll' }`-t küldi és bezárja a menüt.

:::check Ellenőrzés
Húzd meg egy ablak sarokfogantyúját: átméreteződik, de a minimum alá nem. A _ gomb a tálcára küldi az ablakot; a tálcagombja visszahozza. Kattints az aktív ablak tálcagombjára: kis méretre kerül. A □ gomb (vagy a címsorra dupla kattintás) kitölti a képernyőt; még egyszer, és visszakerül, ahol volt. A Start menü "Minden ablak bezárása" eleme kiüríti a képernyőt.
:::

### A mini appok

Minden app egy sima komponens, ami nem tud az ablakokról. Minden app a `src/apps/` mappába kerül; ha mind a négy megvan, betesszük őket a listába. A jegyzettömb a legkisebb: egy szövegdoboz, ami megjegyzi a szövegét. `src/apps/Notepad.jsx`:

```jsx file=src/apps/Notepad.jsx
import { useEffect, useState } from 'react'

const KEY = 'retro-os-note'

// A text box that remembers its text: the lazy first value reads it, the effect writes it after every change.
const Notepad = () => {
  const [text, setText] = useState(() => localStorage.getItem(KEY) ?? '')

  useEffect(() => {
    localStorage.setItem(KEY, text)
  }, [text])

  return <textarea className="os__notepad" value={text} onChange={(event) => setText(event.target.value)} placeholder="Írj ide valamit, elmentem…" aria-label="Jegyzettömb" />
}

export default Notepad
```

Az aknakereső szabályai készen vannak a `minesweeper.js`-ben (nyisd meg a fájlt és olvasd el a kommenteket: `placeMines`, a `reveal` a kitöltésével, `isWon`). A komponens csak a táblát és a játék állapotát tartja, és ezeket a függvényeket hívja. `src/apps/Minesweeper.jsx`:

```jsx file=src/apps/Minesweeper.jsx
import { useState } from 'react'
import { COLS, MINES, isWon, newBoard, openAllMines, placeMines, reveal, toggleFlag } from '../minesweeper.js'

const Minesweeper = () => {
  const [cells, setCells] = useState(newBoard)
  const [status, setStatus] = useState('play') // 'play' | 'won' | 'lost'
  const [flagMode, setFlagMode] = useState(false) // for touch screens, where there is no right click
  const started = cells.some((cell) => cell.mine)

  const press = (i, asFlag) => {
    if (status !== 'play') return
    if (asFlag) return setCells(toggleFlag(cells, i))
    if (cells[i].flag || cells[i].open) return
    const board = started ? cells : placeMines(cells, i) // the mines are placed on the first click
    if (board[i].mine) {
      setCells(openAllMines(board))
      setStatus('lost')
      return
    }
    const next = reveal(board, i)
    setCells(next)
    if (isWon(next)) setStatus('won')
  }

  const restart = () => {
    setCells(newBoard())
    setStatus('play')
  }

  return (
    <div className="os__mines">
      <div className="os__mines-bar">
        <span>Akna: {MINES - cells.filter((cell) => cell.flag).length}</span>
        <button type="button" className="os__btn" aria-pressed={flagMode} onClick={() => setFlagMode(!flagMode)}>
          Zászló
        </button>
        <button type="button" className="os__btn" onClick={restart}>
          Új játék
        </button>
      </div>
      <div className="os__mines-board">
        {cells.map((cell, i) => (
          <button
            key={i}
            type="button"
            className={`os__cell${cell.open ? ' os__cell--open' : ''}${cell.open && cell.mine ? ' os__cell--mine' : ''}${cell.open && cell.count ? ` os__n${cell.count}` : ''}`}
            aria-label={`Mező ${Math.floor(i / COLS) + 1},${(i % COLS) + 1}${cell.flag ? ', zászlóval jelölve' : ''}`}
            onClick={() => press(i, flagMode)}
            onContextMenu={(event) => {
              event.preventDefault()
              press(i, true)
            }}
          >
            {cell.open ? (cell.mine ? '✹' : cell.count || '') : cell.flag ? '⚑' : ''}
          </button>
        ))}
      </div>
      <p role="status">{status === 'won' ? 'Nyertél!' : status === 'lost' ? 'Aknára léptél.' : ' '}</p>
    </div>
  )
}

export default Minesweeper
```

Az, hogy a játéklogika sima függvény (nincs bennük React), teszi ilyen rövidre a komponenst: a `press` csak azt dönti el, *mit* hívjon. A jobb gomb zászlót tesz; a "Zászló" kapcsoló ugyanezt csinálja ujjal.

A harmadik app egy színlelt lejátszó: hang nélkül, csak egy számlista, egy folyamatjelző és egy sor animált oszlop (a CSS kész). Két effect együttműködését mutatja: egy időzítő, ami csak lejátszás közben fut, és egy második effect, ami a szám végén a következőre lép. `src/apps/Player.jsx`:

```jsx file=src/apps/Player.jsx
import { useEffect, useState } from 'react'

const TRACKS = ['Neoneső', 'Éjjeli vonat', 'Pixelnap', 'Kék óra']
const LENGTHS = [183, 215, 142, 198] // seconds; there is no sound, only a pretend player
const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

const Player = () => {
  const [track, setTrack] = useState(0)
  const [time, setTime] = useState(0)
  const [playing, setPlaying] = useState(false)

  // While playing, one second is added every second. The cleanup stops the timer on pause or close.
  useEffect(() => {
    if (!playing) return
    const timer = setInterval(() => setTime((seconds) => seconds + 1), 1000)
    return () => clearInterval(timer)
  }, [playing])

  // At the end of a track, go on to the next one.
  useEffect(() => {
    if (time < LENGTHS[track]) return
    setTrack((track + 1) % LENGTHS.length)
    setTime(0)
  }, [time, track])

  const choose = (i) => {
    setTrack(i)
    setTime(0)
    setPlaying(true)
  }

  return (
    <div className="os__player">
      <div className={`os__bars${playing ? ' os__bars--on' : ''}`} aria-hidden="true">
        {Array.from({ length: 16 }, (_, i) => (
          <span key={i} />
        ))}
      </div>
      <div>
        {TRACKS[track]} · {clock(time)} / {clock(LENGTHS[track])}
      </div>
      <div className="os__track" role="progressbar" aria-valuemin={0} aria-valuemax={LENGTHS[track]} aria-valuenow={time}>
        <div style={{ width: `${(time / LENGTHS[track]) * 100}%` }} />
      </div>
      <div className="os__controls">
        <button type="button" className="os__btn" onClick={() => setPlaying(!playing)}>
          {playing ? 'Szünet' : 'Lejátszás'}
        </button>
      </div>
      <ul className="os__tracks">
        {TRACKS.map((name, i) => (
          <li key={name}>
            <button type="button" aria-current={i === track} onClick={() => choose(i)}>
              {name} ({clock(LENGTHS[i])})
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default Player
```

A `setTime((seconds) => seconds + 1)` a függvényes formát használja, mert az időzítő closure-je különben örökre az első `time`-ot tartaná. Tedd kis méretre a lejátszót, miközben szól: tovább játszik, mert az ablaka csak el van rejtve, soha nincs lecsatolva. A Névjegy app csak egy cím és egy mondat, `src/apps/About.jsx`:

```jsx file=src/apps/About.jsx
const About = () => (
  <div className="os__about">
    <h2>Retro asztal</h2>
    <p>Ablakok és mini appok, Reactben megírva.</p>
  </div>
)

export default About
```

Most, hogy mind a négy app kész, írd át a listát (`apps.jsx`):

```jsx file=src/apps.jsx
import About from './apps/About.jsx'
import Minesweeper from './apps/Minesweeper.jsx'
import Notepad from './apps/Notepad.jsx'
import Player from './apps/Player.jsx'

// The list of mini apps. `w` and `h` are the size of the window when it opens.
export const APPS = [
  { id: 'notepad', title: 'Jegyzettömb', Component: Notepad, w: 380, h: 300 },
  { id: 'mines', title: 'Aknakereső', Component: Minesweeper, w: 320, h: 400 },
  { id: 'player', title: 'Lejátszó', Component: Player, w: 340, h: 380 },
  { id: 'about', title: 'Névjegy', Component: About, w: 320, h: 200 },
]

export const findApp = (id) => APPS.find((app) => app.id === id)
```

Végül a `Window.jsx`-ben a `<div className="os__body">…</div>` sort cseréld erre, hogy az ablak a saját appját rajzolja ki:

```jsx file=src/components/Window.jsx
<div className="os__body">
  <app.Component />
</div>
```

:::check Ellenőrzés
Jegyzettömb: írj, zárd be az ablakot, nyisd meg újra: a szöveged ott van (újratöltés után is). Aknakereső: az első kattintás mindig biztonságos és egy területet nyit; a jobb gomb zászlót tesz; aknára lépve minden akna látszik; ha kitisztítod a táblát, "Nyertél!" jelenik meg. Lejátszó: a Lejátszás táncoltatja az oszlopokat és futtatja az időt; válassz számot a listából.
:::

### Az asztal mentése

Az ablakok egyetlen objektum, így a mentésükhöz két dolog kell: induláskor egyszer beolvasni, és minden változás után kiírni őket. A `desktop.jsx`-ben olvasd be a mentett állapotot lusta kezdőértékként (a `useReducer` harmadik argumentuma egy függvény, ami az első state-et készíti), és írd ki minden változás után:

```jsx file=src/desktop.jsx
import { createContext, useContext, useEffect, useReducer } from 'react'

const KEY = 'retro-os-windows'

const load = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    if (saved && Array.isArray(saved.windows)) return saved
  } catch {
    // damaged data: start with an empty desktop
  }
  return initialState
}

// …in DesktopProvider:
const [state, dispatch] = useReducer(windowsReducer, null, load)

useEffect(() => {
  localStorage.setItem(KEY, JSON.stringify(state))
}, [state])
```

:::check Ellenőrzés
Nyiss meg néhány ablakot, húzd, méretezd, tegyél egyet kis méretre, töltsd újra: az asztal úgy van, ahogy hagytad. (Húzás közben a state minden pointer mozgásnál mentődik, ami ilyen kicsi állapotnál rendben van.) A lecke kész: commit.
:::

:::mistake Gyakori hiba
Az ablakok *tartalmát* is az asztal state-jében tárolni (a jegyzettömb szövegét, az aknakereső tábláját). Az asztal csak azt tudja, **hol vannak az ablakok**; minden app a saját állapotát birtokolja. Ezért egy app hozzáadása sosem változtatja a reducert.
:::

:::try Próbáld ki
Adj hozzá egy "Rajz" appot `canvas`-szal, vagy akadályozd meg, hogy az ablakokat a tálca alá húzzák. Másik ötlet: a Start menü mutasson egy kis "legutóbbi appok" részt, az asztal state-jében tartva.
:::

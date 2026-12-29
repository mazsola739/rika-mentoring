# Mit építünk

Egy **valós idejű chat**, mint a csapatchatek, amiket ismersz: balra a **csatornák** listája (`# general`, `# random`, `# help`), az **online** emberek, középen pedig az üzenetek a szerző nevével, avatarral és idővel. Egy becenévvel lépsz be. Nyisd meg az oldalt **egy második böngészőlapon**, lépj be másik névvel, és írj: az üzeneted azonnal megjelenik az első lapon, miközben gépelsz, ott "… gépel" sor látszik, a csatornán pedig, amelyet éppen nem nézel, egy piros szám. Három barátságos **robot** válaszol a csatornákon, és **privát chatet** nyithatsz bárkivel, aki online van.

**Ezt olvasd el először: nincs szerver.** Egy valódi chat WebSocketet (vagy szolgáltatást) használ és egy szervert, ami tárolja az üzeneteket és továbbítja őket. Itt a felhasználók közti "vonal" a böngésző saját `BroadcastChannel`-je: ugyanannak az oldalnak minden lapja küldhet üzenetet, amit az összes *többi* lap azonnal megkap. Az üzeneteket a `localStorage` őrzi, a robotok pedig néhány függvény a `fakeApi.js`-ben (kész van a feladatban). Ugyanaz az *alakja*, mint egy valódi chatnek: események jönnek, az állapot változik, a képernyő követi. Ha később igazi szervert kötsz be, csak a `createChannel` változik.

:::levels
- Chat képernyő egyetlen oldalon: üzenetek szerzővel és idővel, szövegdoboz. | kb. 1,5 óra
- Belépés névvel, két lap beszélget egymással, mentett üzenetek. | kb. 2,5 óra
- Csatornák olvasatlan számlálóval, robotok "gépel…" jelzéssel, ki van online, privát chatek. | kb. 3,5 óra
:::

**Jó, ha ismered** (ajánlott, de nem feltétel): state, takarítós effectek, `useReducer` és `localStorage`.

## Kezdő szint {level=1}

### Mielőtt belekezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 50-chat/start https://github.com/mazsola739/rika-mentoring.git chat
cd chat
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `chat` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldalon "Chat" látszik. Az `src/App.css` kész (osztálynevek: `ct`, `ct__app`, `ct__side`, `ct__msg`, …). Az `src/fakeApi.js` is kész: a "szerver" a `createChannel`-lel (a lapok közti vonal), a `BOTS` és `botReply` (a robotok), a `CHANNELS` és a `dmId` (egy privát szoba azonosítója). Olvasd el a kommentjeit; a középhaladó szinttől használjuk.
:::

### Avatar a névből

A kódban a függvényeket [[arrow function|nyílfüggvényként]] írjuk: a `const Name = () => { … }` ugyanazt csinálja, mint a `function Name() { … }`, és ha a törzs egyetlen kifejezés, azt `return` nélkül adja vissza.

Mindenki kap egy kerek képet: az első betű egy, a névből vett színen, így ugyanaz a név mindig ugyanazt a színt kapja. `src/components/Avatar.jsx`:

```jsx file=src/components/Avatar.jsx
// A round picture made of the first letter and a color taken from the name (the same name, the same color).
const hueOf = (name) => [...name].reduce((hue, char) => (hue * 31 + char.charCodeAt(0)) % 360, 7)

const Avatar = ({ name, small = false }) => (
  <span className={`ct__avatar${small ? ' ct__avatar--small' : ''}`} style={{ background: `hsl(${hueOf(name)} 45% 42%)` }} aria-hidden="true">
    {name.slice(0, 1).toUpperCase()}
  </span>
)

export default Avatar
```

A `hueOf` a betűkből egyetlen 0 és 359 közötti számot csinál (ez egy *hash*: szorozz 31-gyel, add hozzá a következő betűt, forgasd körbe), a szám pedig egy `hsl` szín árnyalata. A kép dísz: a név szövegként ott van mellette, ezért `aria-hidden`. A `name` és a `small` [[props]]: a bemenetek, amiket a komponens a szülőtől kap.

### Az üzenetek

Egy üzenet [[object]]: `{ id, channel, author, text, time }` (a `time` ezredmásodpercek száma, a `Date.now()`-ból). Az `src/components/Messages.jsx` kirajzolja a listát, és a legújabbat látótérben tartja:

```jsx file=src/components/Messages.jsx
import { useEffect, useRef } from 'react'
import Avatar from './Avatar.jsx'

const Messages = ({ messages }) => {
  const list = useRef(null)

  // Keep the newest message in view.
  useEffect(() => {
    list.current.scrollTop = list.current.scrollHeight
  }, [messages.length])

  return (
    <div className="ct__messages" ref={list} aria-live="polite">
      {messages.length === 0 && <p className="ct__empty">Itt még nincs üzenet. Írj elsőnek!</p>}
      {messages.map((message) => (
        <div key={message.id} className="ct__msg">
          <Avatar name={message.author} />
          <div className="ct__msg-body">
            <div className="ct__msg-meta">
              <span className="ct__author">{message.author}</span>
              <time className="ct__time" dateTime={new Date(message.time).toISOString()}>
                {new Date(message.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </time>
            </div>
            <p className="ct__text">{message.text}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

export default Messages
```

A `useRef` egy doboz, ami újrarajzolás nélkül őrzi a lista elemét, a `useEffect` pedig a képernyő kirajzolása után futtat kódot. Az effect a `messages.length`-től függ, nem a `messages`-től: a görgetésnek akkor kell megtörténnie, amikor egy üzenet *megérkezik*, nem minden renderelésnél. Az `aria-live="polite"` miatt a képernyőolvasó felolvassa az új üzeneteket. A `time` elem gépi olvasatra szánt `dateTime`-ot visel, a szöveg pedig a helyi idő.

### A szövegdoboz

A lent használt `useState` megőriz egy értéket, és ha változik, újrarajzolja a komponenst.

`src/components/Composer.jsx`: egy beviteli mező és egy gomb. Az űrlap `submit` eseménye kezeli a gombot és az Entert is:

```jsx file=src/components/Composer.jsx
import { useState } from 'react'

const Composer = ({ onSend }) => {
  const [text, setText] = useState('')

  const submit = (event) => {
    event.preventDefault()
    if (!text.trim()) return
    onSend(text.trim())
    setText('')
  }

  return (
    <form className="ct__composer" onSubmit={submit}>
      <input className="ct__input" value={text} onChange={(event) => setText(event.target.value)} placeholder="Írj üzenetet…" aria-label="Írj üzenetet…" />
      <button type="submit" className="ct__button" disabled={!text.trim()}>
        Küldés
      </button>
    </form>
  )
}

export default Composer
```

### Egy helyi szoba

Az `App.jsx` tartja a listát, és a darabokat a CSS elrendezésébe teszi: bal oszlop és a fő rész. Egyelőre egy ember ("Te") és egy csatorna van:

```jsx file=src/App.jsx
import { useState } from 'react'
import './App.css'
import Avatar from './components/Avatar.jsx'
import Composer from './components/Composer.jsx'
import Messages from './components/Messages.jsx'

const App = () => {
  const [messages, setMessages] = useState([])

  const send = (text) => {
    setMessages((old) => [...old, { id: crypto.randomUUID(), channel: 'general', author: 'Te', text, time: Date.now() }])
  }

  return (
    <main className="ct">
      <h1 className="ct__title">Chat</h1>
      <div className="ct__app">
        <nav className="ct__side">
          <div className="ct__me">
            <Avatar name="Te" small />
            <span className="ct__pick-name">Te</span>
          </div>
          <h2 className="ct__heading">Csatornák</h2>
          <ul className="ct__list">
            <li>
              <button type="button" className="ct__pick" aria-current="true">
                <span className="ct__pick-name"># general</span>
              </button>
            </li>
          </ul>
        </nav>
        <section className="ct__main" aria-label="# general">
          <header className="ct__head">
            <h2># general</h2>
            <p>Beszélgetés mindenről</p>
          </header>
          <Messages messages={messages} />
          <Composer onSend={send} />
        </section>
      </div>
    </main>
  )
}

export default App
```

:::check Ellenőrzés
Egy sötét bal oszlop a "Te" névvel és a "# general" csatornával, jobbra a chat. Írd be: "hello", és nyomj Entert: az üzeneted megjelenik az avatarral, a névvel és az idővel, és a lista lefelé görget, ahogy telik. A Küldés gomb szürke, amíg a doboz üres. A kezdő szint kész: commit.
:::

## Középhaladó szint {level=2}

### Ki vagy te? Egy név, lapenként

A valós idő egynél több embert jelent, ezért először tudnunk kell, ki kicsoda. Egy kis belépő képernyő beceneveket kér. A `sessionStorage`-ban tartjuk: úgy működik, mint a `localStorage` (a böngésző kis szövegtára, ami túléli az újratöltést), de **egy laphoz** tartozik, így két lap két különböző ember lehet (pontosan ez kell a teszteléshez). `src/components/Login.jsx`:

```jsx file=src/components/Login.jsx
import { useState } from 'react'
import { BOTS } from '../fakeApi.js'

const NAME = /^[\p{L}\p{N} _-]{2,16}$/u

const Login = ({ onJoin }) => {
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  const submit = (event) => {
    event.preventDefault()
    const clean = name.trim()
    if (!NAME.test(clean)) return setError('A név 2–16 betű, szám, szóköz, _ vagy -.')
    if (BOTS.some((bot) => bot.name.toLowerCase() === clean.toLowerCase())) return setError('Ezt a nevet egy robot használja.')
    onJoin(clean)
  }

  return (
    <form className="ct__join" onSubmit={submit}>
      <h2>Lépj be</h2>
      <p>Válassz egy becenevet. Ez csak ebben a lapban él, jelszó nincs.</p>
      <label>
        Becenév
        <input className="ct__input" value={name} onChange={(event) => setName(event.target.value)} maxLength={16} autoFocus />
      </label>
      {error && (
        <p className="ct__error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="ct__button">
        Belépés
      </button>
    </form>
  )
}

export default Login
```

A [[regular expression]] bármely nyelv betűit engedi (`\p{L}`, a `u` jelzővel), számokat, szóközt, `_`-t és `-`-t, 2–16 darabot; ez a későbbi elválasztó karaktereinket is kizárja a nevekből. Az `App.jsx`-ben a chat saját komponens lesz, a `Room`, ami csak akkor látszik, ha tudjuk a nevet (told át a jelölést az `App`-ból az `src/components/Room.jsx`-be, ami a `me`-t és az `onLeave`-et [[props]]-ként kapja):

```jsx file=src/App.jsx
import { useState } from 'react'
import './App.css'
import Login from './components/Login.jsx'
import Room from './components/Room.jsx'

const KEY = 'chat-name'

const App = () => {
  // sessionStorage is per tab: two tabs can be two different people.
  const [me, setMe] = useState(() => sessionStorage.getItem(KEY))

  const join = (name) => {
    sessionStorage.setItem(KEY, name)
    setMe(name)
  }

  const leave = () => {
    sessionStorage.removeItem(KEY)
    setMe(null)
  }

  return (
    <main className="ct">
      <h1 className="ct__title">Chat</h1>
      <p className="ct__notice">Egy tanulópélda: nincs szerver. A lapok egymással beszélgetnek a böngészőn belül. Nyisd meg ezt az oldalt egy második lapon is, és lépj be másik névvel!</p>
      {me ? <Room key={me} me={me} onLeave={leave} /> : <Login onJoin={join} />}
    </main>
  )
}

export default App
```

A `Room`-ban a "Te" `me` lesz, az oldalsáv pedig kap egy "Kilépés" gombot a név mellé. A teljes `src/components/Room.jsx`:

```jsx file=src/components/Room.jsx
import { useState } from 'react'
import Avatar from './Avatar.jsx'
import Composer from './Composer.jsx'
import Messages from './Messages.jsx'

const Room = ({ me, onLeave }) => {
  const [messages, setMessages] = useState([])

  const send = (text) => {
    setMessages((old) => [...old, { id: crypto.randomUUID(), channel: 'general', author: me, text, time: Date.now() }])
  }

  return (
    <div className="ct__app">
      <nav className="ct__side">
        <div className="ct__me">
          <Avatar name={me} small />
          <span className="ct__pick-name">{me}</span>
          <button type="button" className="ct__pick ct__leave" onClick={onLeave}>
            Kilépés
          </button>
        </div>
        <h2 className="ct__heading">Csatornák</h2>
        <ul className="ct__list">
          <li>
            <button type="button" className="ct__pick" aria-current="true">
              <span className="ct__pick-name"># general</span>
            </button>
          </li>
        </ul>
      </nav>
      <section className="ct__main" aria-label="# general">
        <header className="ct__head">
          <h2># general</h2>
          <p>Beszélgetés mindenről</p>
        </header>
        <Messages messages={messages} />
        <Composer onSend={send} />
      </section>
    </div>
  )
}

export default Room
```

### A vonal a lapok között

Olvasd el a `createChannel`-t a `fakeApi.js`-ben. A böngésző `BroadcastChannel`-jét csomagolja: a `send(event)` egy objektumot kézbesít az oldal **minden másik lapjának**, a `subscribe(handler)` meghívja a függvényedet minden megérkező eseményre (és visszaadja a leiratkozó függvényt), a `close()` lezárja a vonalat. Ez ennek a leckének az egész "hálózata". Egy dolgot jegyezz meg: **egy lap sosem kapja meg a saját eseményeit**. Ezért egy üzenet küldésekor a saját listánkhoz magunknak kell hozzáadni, és ezért hívja az alábbi kód a `handle`-t a saját eseményeire is.

Mindez egy külső rendszerre való feliratkozás, tehát takarítós effectbe való. Tedd egy [[custom hook]]-ba (egy saját függvénybe, aminek a neve `use`-zal kezdődik, és más hookokat használ), `src/useChat.js`, hogy a `Room` a képernyőről szóljon:

```js file=src/useChat.js
import { useEffect, useRef, useState } from 'react'
import { createChannel } from './fakeApi.js'
import { loadMessages, saveMessages } from './store.js'

// The messages, and a way to send one. Every event, from another tab or from this one, ends up in `handle`.
export const useChat = (me) => {
  const [messages, setMessages] = useState(loadMessages)
  const emit = useRef(() => {})

  useEffect(() => {
    const line = createChannel('rika-chat')

    const handle = (event) => {
      if (event.type === 'message') {
        // ignore a message we already have: the id tells
        setMessages((old) => (old.some((message) => message.id === event.message.id) ? old : [...old, event.message].sort((a, b) => a.time - b.time)))
      }
    }

    // The line never echoes to the tab that sent: so we handle the event here, and send it to the others.
    emit.current = (event) => {
      handle(event)
      line.send(event)
    }

    const unsubscribe = line.subscribe(handle)
    return () => {
      unsubscribe()
      line.close()
    }
  }, [])

  useEffect(() => {
    saveMessages(messages)
  }, [messages])

  const send = (text) => {
    emit.current({ type: 'message', message: { id: crypto.randomUUID(), channel: 'general', author: me, text, time: Date.now() } })
  }

  return { messages, send }
}
```

Az `emit` függvény [[ref]]-ben van, mert az effect hozza létre (kell hozzá a nyitott `line`), a `send`-nek pedig később van rá szüksége, és a módosítása nem rajzolhat újra semmit. Az üzenetek pedig mentődnek, így újratöltés után nem üres a chat: `src/store.js`, ennek a színlelt chatnek az "adatbázisa":

```js file=src/store.js
const KEY = 'chat-messages'
export const MAX_MESSAGES = 300

// The "database" of this pretend chat: the messages, in localStorage, shared by all tabs of the site.
export const loadMessages = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

export const saveMessages = (messages) => localStorage.setItem(KEY, JSON.stringify(messages))
```

A `Room`-ban: `const { messages, send } = useChat(me)` a helyi state helyett, az üzenetlista pedig `messages.filter((message) => message.channel === 'general')`. A `Room.jsx` most így néz ki:

```jsx file=src/components/Room.jsx
import { useChat } from '../useChat.js'
import Avatar from './Avatar.jsx'
import Composer from './Composer.jsx'
import Messages from './Messages.jsx'

const Room = ({ me, onLeave }) => {
  const { messages, send } = useChat(me)

  return (
    <div className="ct__app">
      <nav className="ct__side">
        <div className="ct__me">
          <Avatar name={me} small />
          <span className="ct__pick-name">{me}</span>
          <button type="button" className="ct__pick ct__leave" onClick={onLeave}>
            Kilépés
          </button>
        </div>
        <h2 className="ct__heading">Csatornák</h2>
        <ul className="ct__list">
          <li>
            <button type="button" className="ct__pick" aria-current="true">
              <span className="ct__pick-name"># general</span>
            </button>
          </li>
        </ul>
      </nav>
      <section className="ct__main" aria-label="# general">
        <header className="ct__head">
          <h2># general</h2>
          <p>Beszélgetés mindenről</p>
        </header>
        <Messages messages={messages.filter((message) => message.channel === 'general')} />
        <Composer onSend={send} />
      </section>
    </div>
  )
}

export default Room
```

:::mistake Gyakori hiba
Az effect takarításának kihagyása. `unsubscribe()` és `line.close()` nélkül minden alkalommal, amikor a `Room` újra megjelenik (kilépés, belépés; vagy a React dupla futása fejlesztéskor), egy újabb figyelő marad, és minden beérkező üzenet többször kerülne be. Az `id` ellenőrzés itt elrejtené a duplákat, de a szivárgás attól még szivárgás.
:::

:::check Ellenőrzés
Lépj be "Zoe"-ként. Nyisd meg ugyanazt a címet egy **második lapon**, és lépj be "Adam"-ként. Írj az egyik lapon: az üzenet egy szempillantás alatt megjelenik a másikon, a megfelelő névvel, avatarral és idővel. Töltsd újra mindkettőt: az előzmények megvannak. Lépj ki az egyik lapon, és lépj be másik névvel: a másik lapot ez nem érinti. A középhaladó szint kész: commit.
:::

## Haladó szint {level=3}

### Sok szoba: egy reducer

Csatornák, olvasatlan számlálók, privát chatek: az állapot nő, és egyes események (egy megérkező üzenet) egyszerre több dolgot változtatnak (a listát *és* az olvasatlan számokat). Ez **reducer** feladat: egy függvény, ami megkapja a jelenlegi állapotot és egy *actiont* (azt, hogy mi történt), és visszaadja az új állapotot. A `useReducer` futtatja, a `dispatch` pedig actiont küld neki. Az állapot `{ me, current, unread, messages }`. `src/chatReducer.js`:

```js file=src/chatReducer.js
import { dmPeople, isDm } from './fakeApi.js'
import { MAX_MESSAGES, loadMessages } from './store.js'

// State: { me, current, unread: { [channelId]: count }, messages: [{ id, channel, author, text, time }] }
export const initChat = (me) => ({ me, current: 'general', unread: {}, messages: loadMessages() })

// A private room is only for its two people.
export const canSee = (channelId, me) => !isDm(channelId) || dmPeople(channelId).includes(me)

export const chatReducer = (state, action) => {
  switch (action.type) {
    case 'select':
      return { ...state, current: action.id, unread: { ...state.unread, [action.id]: 0 } }
    case 'receive': {
      const { message } = action
      if (state.messages.some((item) => item.id === message.id)) return state // already have it
      const isNew = message.channel !== state.current && message.author !== state.me && canSee(message.channel, state.me)
      return {
        ...state,
        unread: isNew ? { ...state.unread, [message.channel]: (state.unread[message.channel] ?? 0) + 1 } : state.unread,
        messages: [...state.messages, message].sort((a, b) => a.time - b.time).slice(-MAX_MESSAGES),
      }
    }
    default:
      return state
  }
}
```

Egy megérkező üzenet csak akkor **olvasatlan**, ha olyan szobában van, amelyet nem nézel, nem te írtad, és olyan szoba, amelyet láthatsz (egy privát szoba csak két emberé). Egy szoba megnyitása (`select`) nullázza a számát. A `.slice(-MAX_MESSAGES)` megtartja a legutóbbi 300-at, így a tár nem nő a végtelenségig.

### Jelenlét, gépelés és robotok a hookban

Most a hook többet tud. A reducer mellett még három dolgot tart: kitől hallottunk mostanában (`seen`), ki gépel hol (`typing`), és az órát (`now`), amitől a "mostanában" lejár. Új fajta események utaznak a vonalon: `typing` és `presence`. Cseréld le az `src/useChat.js` fájlt:

```js file=src/useChat.js
import { useEffect, useReducer, useRef, useState } from 'react'
import { BOTS, botReply, createChannel } from './fakeApi.js'
import { chatReducer, initChat } from './chatReducer.js'
import { saveMessages } from './store.js'

const ONLINE_FOR = 10_000 // a tab is online if we heard from it in the last 10 seconds
const TYPING_FOR = 3_000

// Everything "real-time" in one place: the line between tabs, the messages, who is online, who is typing, and the bots.
export const useChat = (me) => {
  const [state, dispatch] = useReducer(chatReducer, me, initChat)
  const [seen, setSeen] = useState({}) // name -> when we last heard from that tab
  const [typing, setTyping] = useState({}) // `name>channel` -> when they last typed
  const [now, setNow] = useState(() => Date.now())
  const emit = useRef(() => {})
  const timers = useRef([])
  const lastTyping = useRef(0)

  useEffect(() => {
    const line = createChannel('rika-chat')

    // Every event, from another tab or from this one, ends up here.
    const handle = (event) => {
      if (event.type === 'message') {
        const { channel, author } = event.message
        dispatch({ type: 'receive', message: event.message })
        setTyping((old) => ({ ...old, [`${author}>${channel}`]: 0 })) // a message ends "typing"
      } else if (event.type === 'typing') {
        setTyping((old) => ({ ...old, [`${event.author}>${event.channel}`]: Date.now() }))
      } else if (event.type === 'presence') {
        setSeen((old) => ({ ...old, [event.author]: event.online ? Date.now() : 0 }))
      }
    }

    // The line never echoes to the tab that sent: so we handle the event here, and send it to the others.
    emit.current = (event) => {
      handle(event)
      line.send(event)
    }

    const unsubscribe = line.subscribe(handle)
    const beat = () => line.send({ type: 'presence', author: me, online: true })
    const bye = () => line.send({ type: 'presence', author: me, online: false })
    beat()
    const heartbeat = setInterval(beat, 4000)
    const tick = setInterval(() => setNow(Date.now()), 1500)
    window.addEventListener('pagehide', bye)

    return () => {
      timers.current.forEach(clearTimeout)
      clearInterval(heartbeat)
      clearInterval(tick)
      window.removeEventListener('pagehide', bye)
      bye()
      unsubscribe()
      line.close()
    }
  }, [me])

  useEffect(() => {
    saveMessages(state.messages)
  }, [state.messages])

  const later = (ms, action) => timers.current.push(setTimeout(action, ms))

  const send = (text) => {
    const channel = state.current
    emit.current({ type: 'message', message: { id: crypto.randomUUID(), channel, author: me, text, time: Date.now() } })
    const reply = botReply(channel, text)
    if (!reply) return
    const author = reply.bot.name
    later(500, () => emit.current({ type: 'typing', channel, author }))
    later(reply.delay, () => emit.current({ type: 'message', message: { id: crypto.randomUUID(), channel, author, text: reply.text, time: Date.now() } }))
  }

  // Tells the others "I am typing", at most once every 1.5 seconds.
  const notifyTyping = () => {
    if (Date.now() - lastTyping.current < 1500) return
    lastTyping.current = Date.now()
    emit.current({ type: 'typing', channel: state.current, author: me })
  }

  const people = [...BOTS.map((bot) => bot.name), ...Object.keys(seen).filter((name) => name !== me && now - seen[name] < ONLINE_FOR)]
  const typers = Object.keys(typing)
    .filter((key) => now - typing[key] < TYPING_FOR)
    .map((key) => key.split('>'))
    .filter(([name, channel]) => channel === state.current && name !== me)
    .map(([name]) => name)

  return { state, people, typers, send, notifyTyping, select: (id) => dispatch({ type: 'select', id }) }
}
```

Menjünk végig darabonként.

- **Jelenlét.** Egy böngészőlap nem tudhatja, ki más van ott, ezért minden lap 4 másodpercenként azt mondja: "itt vagyok" (a *szívverés*), és bezáráskor: "elmentem" (`pagehide`, és a takarításban). Mindenki más a `seen`-ben feljegyzi, mikor hallott utoljára az egyes nevektől. Egy név **online**, ha ez 10 másodpercnél régebben volt: egy lap, ami összeomlott és nem köszönt el, pár másodperc múlva kiesik. A robotok mindig online vannak.
- **Az óra.** A "10 másodpercnél régebben" a *mostantól* függ, a React viszont csak akkor rajzol újra, ha a state változik. A `tick` időzítő 1,5 másodpercenként frissíti a `now`-t, ami újrarajzolja a hook felhasználóit és frissíti a listákat.
- **Gépelés.** A `notifyTyping`-et a szövegdoboz minden billentyűleütésnél hívja, de 1,5 másodpercenként legfeljebb egy eseményt küld (egy ref tartja az utolsó időt). A fogadók eltárolják az időt; a nevet az utolsó esemény után 3 másodpercig mutatjuk gépelőként, és az illető üzenete azonnal véget vet neki. A kulcs `név>csatorna`, hogy az egyik szobában gépelés ne látsszon egy másikban (a `>` nem lehet a névben).
- **Robotok.** A `botReply(channel, text)` (olvasd el a `fakeApi.js`-ben) `null`-t vagy `{ bot, text, delay }`-t ad. Ezután azt tesszük, amit egy ember tenne: fél másodperc múlva a robot gépelni kezd, `delay` múlva megérkezik az üzenet. Mindkettő az `emit`-en megy át, így minden lap látja a robotot "gépelni", majd válaszolni. A robotokat csak az a lap kérdezi meg, ahol *te* gépeltél, így két nyitott lapnál sem kapsz dupla választ. Az időzítőket egy ref gyűjti, a takarítás törli őket, így kilépés után semmi nem sül el.

### Oldalsáv: csatornák, emberek, olvasatlanok

Az `src/components/Sidebar.jsx` mutatja a csatornákat (`CHANNELS`) és az online embereket, mindegyiket gombként; egy privát szoba azonosítója `dmId(me, name)`, ugyanaz mindkét embernek. Egy kis `Pick` komponens mutatja a piros számot:

```jsx file=src/components/Sidebar.jsx
import { CHANNELS, dmId } from '../fakeApi.js'
import Avatar from './Avatar.jsx'

// A button that selects a room, with an optional red number for unread messages.
const Pick = ({ id, current, unread, onSelect, children }) => (
  <button type="button" className="ct__pick" aria-current={id === current} onClick={() => onSelect(id)}>
    {children}
    {unread > 0 && (
      <span className="ct__badge" aria-label={`${unread} olvasatlan`}>
        {unread}
      </span>
    )}
  </button>
)

const Sidebar = ({ me, current, unread, people, onSelect, onLeave }) => {
  const others = people.filter((name) => name !== me)

  return (
    <nav className="ct__side">
      <div className="ct__me">
        <Avatar name={me} small />
        <span className="ct__pick-name">{me}</span>
        <button type="button" className="ct__pick ct__leave" onClick={onLeave}>
          Kilépés
        </button>
      </div>
      <h2 className="ct__heading">Csatornák</h2>
      <ul className="ct__list">
        {CHANNELS.map((id) => (
          <li key={id}>
            <Pick id={id} current={current} unread={unread[id]} onSelect={onSelect}>
              <span className="ct__pick-name"># {id}</span>
            </Pick>
          </li>
        ))}
      </ul>
      <h2 className="ct__heading">Online</h2>
      <ul className="ct__list">
        {others.length === 0 && <li className="ct__heading">Senki más.</li>}
        {others.map((name) => {
          const id = dmId(me, name)
          return (
            <li key={name}>
              <Pick id={id} current={current} unread={unread[id]} onSelect={onSelect}>
                <span className="ct__dot" role="img" aria-label="online" />
                <span className="ct__pick-name">{name}</span>
              </Pick>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export default Sidebar
```

### A szoba és a gépelés sor

A `Room` összefogja az egészet: a hookot, az oldalsávot, a fejlécet, az aktuális szoba üzeneteit, a gépelés sort és a szövegdobozt. Egy privát szoba címe a másik ember neve (a `dmPeople(current)` a két név az azonosítóban). Fejezd be az `src/components/Room.jsx` fájlt:

```jsx file=src/components/Room.jsx
import { dmPeople, isDm } from '../fakeApi.js'
import { useChat } from '../useChat.js'
import Composer from './Composer.jsx'
import Messages from './Messages.jsx'
import Sidebar from './Sidebar.jsx'

const TOPICS = { general: 'Beszélgetés mindenről', random: 'Bármi, ami máshova nem illik', help: 'Kérdezz, ha elakadtál' }

// The chat itself, for one signed-in person.
const Room = ({ me, onLeave }) => {
  const { state, people, typers, send, notifyTyping, select } = useChat(me)
  const { current } = state
  const dm = isDm(current)
  const title = dm ? `Privát üzenetek: ${dmPeople(current).find((name) => name !== me)}` : `# ${current}`
  const typingText = typers.length === 1 ? `${typers[0]} gépel…` : `${typers.join(', ')} gépelnek…`

  return (
    <div className="ct__app">
      <Sidebar me={me} current={current} unread={state.unread} people={people} onSelect={select} onLeave={onLeave} />
      <section className="ct__main" aria-label={title}>
        <header className="ct__head">
          <h2>{title}</h2>
          <p>{dm ? 'Privát beszélgetés (csak szimulált: nincs igazi titkosítás).' : TOPICS[current]}</p>
        </header>
        <Messages key={`messages-${current}`} messages={state.messages.filter((message) => message.channel === current)} />
        <p className="ct__typing" role="status">
          {typers.length > 0 ? typingText : ''}
        </p>
        <Composer key={`composer-${current}`} onSend={send} onTyping={notifyTyping} />
      </section>
    </div>
  )
}

export default Room
```

Két `key` a szoba azonosítójával: minden szoba saját `Messages`-t kap (így megnyitáskor az aljára görget) és saját `Composer`-t (így egy félig beírt szöveg nem követ át egy másik szobába). A két testvér kulcsa nem lehet egyforma, ezért van előttük a `messages-` és a `composer-`. A `Composer.jsx`-ben vedd fel az `onTyping` propot, és hívd minden változáskor:

```jsx file=src/components/Composer.jsx
const Composer = ({ onSend, onTyping }) => {
  // …

  const change = (event) => {
    setText(event.target.value)
    onTyping()
  }

  // …and the input uses onChange={change}
}
```

:::check Ellenőrzés
Lépj be "Zoe"-ként, írj a "# general"-ban: egy másodperc múlva megjelenik a "Mika gépel…" (vagy "Nova gépel…"), aztán a robot válasza (nem mindig: a robotok az üzenetek nagyjából harmadát kihagyják). Mondd: "hello", aztán "tell me a joke": a válaszok illenek. A "# help"-ben Nova válaszol. Nyiss egy második lapot, lépj be "Adam"-ként: az első lapon az Online alatt pár másodpercen belül megjelenik az "Adam"; zárd be a második lapot, és kb. 10 másodperc múlva eltűnik. Kattints az "Adam"-re: privát szoba. Írj oda "hi"-t; a másik lapon egy piros 1 jelenik meg a "Zoe" mellett, amíg Adam meg nem nyitja. Kattints a "Mika"-ra egy privát chathez, amelyben a robot mindig válaszol. Gépelj az egyik lapon: a másik azt mutatja, "Zoe gépel…". A lecke kész: commit.
:::

:::mistake Gyakori hiba
A robotokat minden lapon válaszra késztetni. Két nyitott lapnál mindkettő látja az üzeneted megérkezni, és mindkettő meghívja a `botReply`-t, így két választ kapnál. A szabály: **csak az a lap dönt a robotról, ahol az ember gépelt**. Ugyanez a kérdés valódi rendszerekben úgy hangzik: "ki az igazság forrása": ott a szerver, itt a küldő.
:::

:::try Próbáld ki
Érd el, hogy a robotok néha maguktól is beszélgessenek (egy lapnak "vezetőnek" kell lennie: gondold át, hogyan egyezhetnek meg a lapok, melyik az). Vagy adj hozzá egy reakciót (egy kis emoji az üzenet alatt) új eseménytípusként, `react`, amit a reducer kezel. Ha készen állsz egy igazi szerverre: írj egy másik `createChannel`-t, ami WebSocketet nyit, és tartsd meg ugyanazt a három függvényt; az app többi része nem változik.
:::

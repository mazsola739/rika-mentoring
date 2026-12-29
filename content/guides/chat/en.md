# What we build

A **real-time chat** like the team chats you know: a list of **channels** on the left (`# general`, `# random`, `# help`), the people who are **online**, and in the middle the messages with the author's name, an avatar and the time. You join with a nickname. Open the page in **a second browser tab**, join with another name, and write: your message appears in the first tab at once, with a "… is typing" line while you type and a red number on the channel you are not looking at. Three friendly **bots** answer in the channels, and you can open a **private chat** with anyone who is online.

**Read this first: there is no server.** A real chat uses a WebSocket (or a service) and a server that holds the messages and passes them on. Here the "line" between users is the browser's own `BroadcastChannel`: every tab of the same site can send a message that all the *other* tabs receive instantly. The messages are kept in `localStorage`, and the bots are a few functions in `fakeApi.js` (ready in the exercise). It is the same *shape* as a real chat: events come in, state changes, the screen follows. When you later add a real server, only `createChannel` changes.

:::levels
- A chat screen on one page: messages with author and time, a text box. | about 1.5 hours
- Join with a name, two tabs talking to each other, saved messages. | about 2.5 hours
- Channels with unread counts, bots with "typing", who is online, private chats. | about 3.5 hours
:::

**Helpful to know** (recommended, not required): state, effects with cleanup, `useReducer` and `localStorage`.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 50-chat/start https://github.com/mazsola739/rika-mentoring.git chat
cd chat
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `chat` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows "Chat". `src/App.css` is ready (class names `ct`, `ct__app`, `ct__side`, `ct__msg`, …). `src/fakeApi.js` is ready too: the "server" with `createChannel` (the line between tabs), `BOTS` and `botReply` (the bots), `CHANNELS`, and `dmId` (the id of a private room). Read its comments; we use it from the intermediate level on.
:::

### An avatar from a name

The code here writes functions as [[arrow function|arrow functions]]: `const Name = () => { … }` does the same as `function Name() { … }`, and a body that is a single expression is returned without `return`.

Every person gets a round picture: the first letter on a color taken from the name, so the same name always has the same color. `src/components/Avatar.jsx`:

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

`hueOf` turns the letters into one number between 0 and 359 (a *hash*: multiply by 31, add the next letter, wrap around) and the number is the hue of an `hsl` color. The picture is decoration: the name is next to it as text, hence `aria-hidden`. `name` and `small` are [[props]], the inputs the component gets from its parent.

### The messages

A message is an [[object]]: `{ id, channel, author, text, time }` (`time` is a number of milliseconds, from `Date.now()`). `src/components/Messages.jsx` draws a list of them and keeps the newest in view:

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
      {messages.length === 0 && <p className="ct__empty">No messages here yet. Write the first one!</p>}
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

`useRef` gives a box that holds the list element without drawing anything again, and `useEffect` runs code after the screen is drawn. The effect depends on `messages.length`, not on `messages`: the scroll should happen when a message *arrives*, not on every render. `aria-live="polite"` makes a screen reader read new messages. The `time` element carries the machine-readable `dateTime`, while the text is the local time.

### The text box

`useState`, used below, keeps a value and draws the component again when it changes.

`src/components/Composer.jsx`: an input and a button. The form's `submit` handles both the button and the Enter key:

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
      <input className="ct__input" value={text} onChange={(event) => setText(event.target.value)} placeholder="Write a message…" aria-label="Write a message…" />
      <button type="submit" className="ct__button" disabled={!text.trim()}>
        Send
      </button>
    </form>
  )
}

export default Composer
```

### One local room

`App.jsx` holds the list and puts the pieces into the layout from the CSS: a left column and the main part. For now there is one person ("You") and one channel:

```jsx file=src/App.jsx
import { useState } from 'react'
import './App.css'
import Avatar from './components/Avatar.jsx'
import Composer from './components/Composer.jsx'
import Messages from './components/Messages.jsx'

const App = () => {
  const [messages, setMessages] = useState([])

  const send = (text) => {
    setMessages((old) => [...old, { id: crypto.randomUUID(), channel: 'general', author: 'You', text, time: Date.now() }])
  }

  return (
    <main className="ct">
      <h1 className="ct__title">Chat</h1>
      <div className="ct__app">
        <nav className="ct__side">
          <div className="ct__me">
            <Avatar name="You" small />
            <span className="ct__pick-name">You</span>
          </div>
          <h2 className="ct__heading">Channels</h2>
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
            <p>Talk about anything</p>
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

:::check Check
A dark left column with "You" and "# general", and the chat on the right. Type "hello" and press Enter: your message appears with your avatar, name and the time, and the list scrolls down as it fills. The Send button is grey while the box is empty. The beginner level is done: commit.
:::

## Intermediate level {level=2}

### Who are you? A name, per tab

Real-time means more than one person, so first we need to know who is who. A small join screen asks for a nickname. We keep it in `sessionStorage`: it works like `localStorage` (the browser’s small text store that survives a reload) but belongs to **one tab**, so two tabs can be two different people (which is what we need for testing). `src/components/Login.jsx`:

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
    if (!NAME.test(clean)) return setError('The name is 2–16 letters, digits, spaces, _ or -.')
    if (BOTS.some((bot) => bot.name.toLowerCase() === clean.toLowerCase())) return setError('A bot already uses that name.')
    onJoin(clean)
  }

  return (
    <form className="ct__join" onSubmit={submit}>
      <h2>Join the chat</h2>
      <p>Pick a nickname. It lives only in this tab, and there is no password.</p>
      <label>
        Nickname
        <input className="ct__input" value={name} onChange={(event) => setName(event.target.value)} maxLength={16} autoFocus />
      </label>
      {error && (
        <p className="ct__error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="ct__button">
        Join
      </button>
    </form>
  )
}

export default Login
```

The [[regular expression]] allows letters of any language (`\p{L}`, with the `u` flag), digits, spaces, `_` and `-`, 2 to 16 of them; that also keeps the characters we use as separators later out of the names. In `App.jsx` the chat becomes a component of its own, `Room`, shown only when we know the name (move the markup from `App` into `src/components/Room.jsx`, which gets `me` and `onLeave` as [[props]]):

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
      <p className="ct__notice">A teaching example: there is no server. The tabs talk to each other inside the browser. Open this page in a second tab too, and join with another name!</p>
      {me ? <Room key={me} me={me} onLeave={leave} /> : <Login onJoin={join} />}
    </main>
  )
}

export default App
```

In `Room` the "You" becomes `me`, and the sidebar gets a "Leave" button next to the name. The whole `src/components/Room.jsx`:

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
            Leave
          </button>
        </div>
        <h2 className="ct__heading">Channels</h2>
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
          <p>Talk about anything</p>
        </header>
        <Messages messages={messages} />
        <Composer onSend={send} />
      </section>
    </div>
  )
}

export default Room
```

### The line between tabs

Read `createChannel` in `fakeApi.js`. It wraps the browser's `BroadcastChannel`: `send(event)` delivers an object to **every other tab** of the site, `subscribe(handler)` calls your function for every event that arrives (and returns the function that unsubscribes), `close()` closes the line. It is the whole "network" of this lesson. One thing to remember: **a tab never receives its own events**. So when we send a message we have to add it to our own list ourselves, which is why the code below calls `handle` for its own events too.

All of this is a subscription to an outside system, so it belongs in an effect with a cleanup. Put it in a [[custom hook]] (a function of your own whose name starts with `use` and that uses other hooks), `src/useChat.js`, so that `Room` stays about the screen:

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

The `emit` function is in a [[ref]] because the effect creates it (it needs the open `line`) and `send` needs it later, and changing it must not redraw anything. And the "messages" are saved, so the chat is not empty after a reload: `src/store.js`, the "database" of this pretend chat:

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

In `Room`: `const { messages, send } = useChat(me)` instead of the local state, and the message list is `messages.filter((message) => message.channel === 'general')`. `Room.jsx` now looks like this:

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
            Leave
          </button>
        </div>
        <h2 className="ct__heading">Channels</h2>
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
          <p>Talk about anything</p>
        </header>
        <Messages messages={messages.filter((message) => message.channel === 'general')} />
        <Composer onSend={send} />
      </section>
    </div>
  )
}

export default Room
```

:::mistake Common mistake
Forgetting the cleanup of the effect. Without `unsubscribe()` and `line.close()`, every time `Room` is shown again (leave, join; or React's double run in development) one more listener stays, and each incoming message would be added more than once. The `id` check would hide the doubles here, but it is still a leak.
:::

:::check Check
Join as "Zoe". Open the same address in a **second tab** and join as "Adam". Write in one tab: the message shows up in the other within a blink, with the right name, avatar and time. Reload both: the history is still there. Leave in one tab and join with another name: the other tab is unaffected. The intermediate level is done: commit.
:::

## Advanced level {level=3}

### Many rooms: a reducer

Channels, unread counts, private chats: the state grows, and some events (an arriving message) change several things at once (the list *and* the unread numbers). That is a job for a **reducer**: a function that takes the current state and an *action* (what happened) and returns the new state. `useReducer` runs it, and `dispatch` sends it an action. The state is `{ me, current, unread, messages }`. `src/chatReducer.js`:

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

An arriving message counts as **unread** only when it is in a room you are not looking at, was not written by you, and is a room you may see (a private room belongs to two people only). Opening a room (`select`) zeroes its number. The `.slice(-MAX_MESSAGES)` keeps the newest 300, so the storage does not grow forever.

### Presence, typing and bots in the hook

Now the hook does more. It keeps three more things next to the reducer: who we heard from lately (`seen`), who is typing where (`typing`), and the clock (`now`) that makes "lately" expire. New kinds of events travel on the line: `typing` and `presence`. Replace `src/useChat.js`:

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

Go through it in pieces.

- **Presence.** A browser tab cannot know who else is there, so every tab says "I am here" every 4 seconds (the *heartbeat*), and "I left" when it closes (`pagehide`, and in the cleanup). Everyone else notes the time they last heard from each name in `seen`. A name is **online** if that was less than 10 seconds ago: a tab that crashed and never said goodbye drops off after a few seconds. The bots are always online.
- **The clock.** "Less than 10 seconds ago" depends on *now*, but React only redraws when state changes. The `tick` interval updates `now` every 1.5 seconds, which redraws the hook's users and refreshes the lists.
- **Typing.** `notifyTyping` is called on every key press from the text box, but it sends at most one event per 1.5 seconds (a ref holds the last time). The receivers store the time; the name is shown as typing for 3 seconds after the last event, and a message from that person ends it at once. The key is `name>channel` so that typing in one room does not show in another (`>` cannot be in a name).
- **Bots.** `botReply(channel, text)` (read it in `fakeApi.js`) returns `null` or `{ bot, text, delay }`. We then do what a real person would do: after half a second the bot starts typing, after `delay` the message arrives. Both go through `emit`, so every tab sees the bot "typing" and then answering. Only the tab where *you* typed asks the bots, so with two tabs open you do not get double answers. The timeouts are collected in a ref and cleared in the cleanup, so nothing fires after you leave.

### Sidebar: channels, people, unread

`src/components/Sidebar.jsx` shows the channels (`CHANNELS`) and the people online, each as a button; a private room's id is `dmId(me, name)`, the same for both people. A small `Pick` component shows the red number:

```jsx file=src/components/Sidebar.jsx
import { CHANNELS, dmId } from '../fakeApi.js'
import Avatar from './Avatar.jsx'

// A button that selects a room, with an optional red number for unread messages.
const Pick = ({ id, current, unread, onSelect, children }) => (
  <button type="button" className="ct__pick" aria-current={id === current} onClick={() => onSelect(id)}>
    {children}
    {unread > 0 && (
      <span className="ct__badge" aria-label={`${unread} unread`}>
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
          Leave
        </button>
      </div>
      <h2 className="ct__heading">Channels</h2>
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
        {others.length === 0 && <li className="ct__heading">Nobody else.</li>}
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

### The room, and the typing line

`Room` ties it together: the hook, the sidebar, the header, the messages of the current room, the typing line and the composer. A private room's title is the other person's name (`dmPeople(current)` is the two names in the id). Finish `src/components/Room.jsx`:

```jsx file=src/components/Room.jsx
import { dmPeople, isDm } from '../fakeApi.js'
import { useChat } from '../useChat.js'
import Composer from './Composer.jsx'
import Messages from './Messages.jsx'
import Sidebar from './Sidebar.jsx'

const TOPICS = { general: 'Talk about anything', random: 'Whatever fits nowhere else', help: 'Ask when you are stuck' }

// The chat itself, for one signed-in person.
const Room = ({ me, onLeave }) => {
  const { state, people, typers, send, notifyTyping, select } = useChat(me)
  const { current } = state
  const dm = isDm(current)
  const title = dm ? `Private messages: ${dmPeople(current).find((name) => name !== me)}` : `# ${current}`
  const typingText = typers.length === 1 ? `${typers[0]} is typing…` : `${typers.join(', ')} are typing…`

  return (
    <div className="ct__app">
      <Sidebar me={me} current={current} unread={state.unread} people={people} onSelect={select} onLeave={onLeave} />
      <section className="ct__main" aria-label={title}>
        <header className="ct__head">
          <h2>{title}</h2>
          <p>{dm ? 'A private chat (only simulated: there is no real encryption).' : TOPICS[current]}</p>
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

Two `key` props with the room id: each room gets its own `Messages` (so it scrolls to the bottom when you open it) and its own `Composer` (so a half-typed text does not follow you into another room). Two siblings must not share a key, hence the `messages-` and `composer-` in front. In `Composer.jsx` add the `onTyping` prop and call it on every change:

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

:::check Check
Join as "Zoe", write in "# general": after a second "Mika is typing…" (or "Nova is typing…") appears, then the bot's answer (not every time: bots skip about one message in three). Say "hello", then "tell me a joke": the answers fit. In "# help", Nova answers. Open a second tab, join as "Adam": "Adam" shows under Online in the first tab within a few seconds; close the second tab and "Adam" disappears after about 10 seconds. Click "Adam": a private room. Write "hi" there; in the other tab a red 1 appears next to "Zoe" until Adam opens it. Click "Mika" for a private chat in which the bot always answers. Type in one tab: the other shows "Zoe is typing…". The lesson is done: commit.
:::

:::mistake Common mistake
Making the bots answer in every tab. With two tabs open both would see your message arrive and both would call `botReply`, and you would get two answers. The rule is: **only the tab where the person typed decides about the bot**. The same question appears in real systems as "who is the source of truth": there it is the server, here it is the sender.
:::

:::try Try it
Make the bots chatter on their own now and then (one tab must be the "leader": think about how the tabs could agree on who it is). Or add a reaction (a small emoji under a message) as a new event type, `react`, handled in the reducer. When you are ready for a real server: write another `createChannel` that opens a WebSocket and keep the same three functions; the rest of the app does not change.
:::

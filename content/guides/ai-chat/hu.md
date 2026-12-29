# Mit építünk

Egy chat asszisztens, amilyet ismersz: beírsz egy kérdést, a válasz **szavanként érkezik**, listákkal, **félkövér** szöveggel és rendesen megrajzolt kódblokkokkal; a Leállítás gomb félbevágja; több beszélgetést is vezethetsz, és később visszatérhetsz hozzájuk; a kódblokkok színesek és van rajtuk másolás gomb; és az asszisztens idézi a saját jegyzeteidet, ha a kérdés illik hozzájuk.

**Ezt olvasd el először: itt nincs mesterséges intelligencia.** Nincs nyelvi modell, API-kulcs vagy szerver. Az asszisztens **előre megírt**: az `answers.js` kész válaszokat tartalmaz, és a kérdésed kulcsszavai alapján választ közülük (néhány sor kód, kész van a feladatban). Ez szándékos. Egy igazi modellhez fiók kell, kulcs, ami soha nem kerülhet weboldalra, és köztes szerver, az ingyenes csomagok pedig gyakran változnak. De minden, ami a válasz *körül* van, és erről szól ez a lecke, ugyanaz egy megírt és egy valódi válasznál: a **streamelés**, a Markdown, a több chat, a leállítás, az újragenerálás. Ha egyszer igazi modellt kötsz be, csak az a sor változik, amelyik a szöveget előállítja.

:::levels
- Chat képernyő: üzenet küldése, szünet pöttyökkel, az előre megírt válasz. | kb. 1,5 óra
- Szavankénti streamelés Leállítás gombbal, Markdown, mentett chat. | kb. 2,5 óra
- Több beszélgetés reducerrel, kódkiemelés és másolás, újragenerálás, válasz jegyzetekből. | kb. 3 óra
:::

**Jó, ha ismered** (ajánlott, de nem feltétel): state és effectek, `useReducer` és `async`/`await`.

## Kezdő szint {level=1}

### Mielőtt belekezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 48-ai-chat/start https://github.com/mazsola739/rika-mentoring.git ai-chat
cd ai-chat
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `ai-chat` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldalon "Chat assistant" látszik. A `src/App.css` kész (osztálynevek: `ai`, `ai__message`, `ai__code`, `ai__dots`, …). Két adatfájl is jár hozzá: a `src/answers.js` (a `makeAnswer(question)` egy előre megírt választ ad vissza **Markdown** szövegként, kulcsszavak alapján; a válaszok angolul vannak) és a `src/notes.js` (három kis jegyzet, a haladó szinten használjuk).
:::

### Egy kis várakoztató segéd

A kódban a függvényeket [[arrow function|nyílfüggvényként]] írjuk: a `const Name = () => { … }` ugyanazt csinálja, mint a `function Name() { … }`, és ha a törzs egyetlen kifejezés, azt `return` nélkül adja vissza.

Egy igazi asszisztensnek időre van szüksége a válaszhoz, ezért az oldalnak mutatnia kell, hogy vár. Az időt egy olyan függvénnyel szimuláljuk, ami egy ideig nem csinál semmit. Készítsd el a `src/stream.js` fájlt:

```js file=src/stream.js
export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
```

A `setTimeout` később hív meg egy függvényt; ha `Promise`-ba csomagoljuk, egy `async` függvényben ezt írhatjuk: `await sleep(900)`. A függvény ott megáll, az oldal pedig használható marad.

### Üzenetek és a szövegdoboz

Egy üzenetnek van `id`-ja, `role`-ja (`'user'` vagy `'assistant'`) és `text`-je. A `src/components/Message.jsx` csak egy buborék: a CSS minden szerepnek más oldalt és színt ad. Az üzenetet [[props]]-ként kapja: így érkeznek egy komponens bemenetei a szülőtől.

```jsx file=src/components/Message.jsx
const Message = ({ message }) => <div className={`ai__message ai__message--${message.role}`}>{message.text}</div>

export default Message
```

A lent használt `useState` megőriz egy értéket, és ha változik, újrarajzolja a komponenst. A szövegmező *vezérelt*: ezt az értéket mutatja, és minden változást visszaír bele.

A `src/components/Composer.jsx` a szövegdoboz küldés gombbal. Az Enter küld, a ++Shift++ + ++Enter++ új sort csinál (mint minden chat appban):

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

  // Enter sends, Shift+Enter makes a new line.
  const onKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) submit(event)
  }

  return (
    <form className="ai__composer" onSubmit={submit}>
      <textarea className="ai__input" rows={2} value={text} onChange={(event) => setText(event.target.value)} onKeyDown={onKeyDown} placeholder="Írd be a kérdésed…" aria-label="Írd be a kérdésed…" />
      <button type="submit" className="ai__button" disabled={!text.trim()}>
        Küldés
      </button>
    </form>
  )
}

export default Composer
```

Az `onKeyDown`-ban ugyanazt a `submit` függvényt hívjuk billentyűzetről: ennek is kell az `event.preventDefault()`, különben az Enter sortörést is írna a dobozba.

### A beszélgetés

Az `App` tartja az üzenetek listáját. Küldéskor a felhasználó üzenete azonnal bekerül, egy pillanatra megjelenik egy "gondolkodik" buborék, aztán bekerül a válasz. A `waiting` a második state:

```jsx file=src/App.jsx
import { useEffect, useRef, useState } from 'react'
import './App.css'
import { makeAnswer } from './answers.js'
import Composer from './components/Composer.jsx'
import Message from './components/Message.jsx'
import { sleep } from './stream.js'

const App = () => {
  const [messages, setMessages] = useState([])
  const [waiting, setWaiting] = useState(false)
  const list = useRef(null)

  // Keep the newest message in view.
  useEffect(() => {
    list.current.scrollTop = list.current.scrollHeight
  }, [messages, waiting])

  const send = async (text) => {
    setMessages((old) => [...old, { id: crypto.randomUUID(), role: 'user', text }])
    setWaiting(true)
    await sleep(900)
    setMessages((old) => [...old, { id: crypto.randomUUID(), role: 'assistant', text: makeAnswer(text) }])
    setWaiting(false)
  }

  return (
    <main className="ai">
      <h1 className="ai__title">Chat asszisztens</h1>
      <p className="ai__notice">Ez egy színlelt asszisztens: a válaszai előre meg vannak írva, és kulcsszavak alapján választja ki őket. Nincs mögötte nyelvi modell, kulcs vagy szerver.</p>
      <div className="ai__panel">
        <div className="ai__messages" ref={list} aria-live="polite">
          {messages.length === 0 && <p className="ai__empty">Kérdezz valamit! Például: "What is a component?", "Give me a plan" vagy "Tell me a joke".</p>}
          {messages.map((message) => (
            <Message key={message.id} message={message} />
          ))}
          {waiting && (
            <div className="ai__message ai__message--assistant">
              <span className="ai__dots" role="status" aria-label="Az asszisztens gondolkodik">
                <span />
                <span />
                <span />
              </span>
            </div>
          )}
        </div>
        <Composer onSend={send} />
      </div>
    </main>
  )
}

export default App
```

A `setMessages((old) => …)` függvényes forma itt fontos: a második hívás egy `await` után történik, amikor a `messages` változó ebben a closure-ben már régi; az `old` mindig a legfrissebb lista. A `useEffect` a képernyő kirajzolása után futtat kódot, itt valahányszor a `messages` vagy a `waiting` változik. A [[ref]] az üzenetdobozon lehetővé teszi, hogy az effect minden változás után az aljára görgesse.

:::check Ellenőrzés
Írd be: "what is a component", és nyomj ++Enter++-t: megjelenik a te buborékod jobbra, három pötty pulzál egy másodpercig, aztán balra megjelenik a válasz. A válaszban olyan jelek látszanak, mint a `**` (egyes válaszokban `-` és visszafelé dőlő idézőjelek is): ez Markdown, amit egyelőre sima szövegként rajzolunk ki. Kérj egy "joke"-ot, aztán valami furcsát ("pizza"): ez a tartalék válasz. A Shift+Enter új sort csinál. A kezdő szint kész: commit.
:::

## Középhaladó szint {level=2}

### Streamelés: a válasz darabokban érkezik

Az igazi asszisztensek nem várják meg, míg a teljes válasz kész: kis darabokban küldik, és az oldal minden darabot azonnal megmutat. Ez a **streamelés**, és ettől rövidebbnek érződik a várakozás. Egy **async generátorral** utánozzuk: ez egy függvény (figyeld a `*`-ot), ami `yield`-del átad egy értéket, megáll, és később folytatja. Egészítsd ki a `src/stream.js` fájlt:

```js file=src/stream.js
// An async generator: every `yield` hands out one word (with the space after it), then waits a little,
// like the pieces of a real streamed answer. Stops quietly when `signal` is aborted (the Stop button).
export async function* streamWords(text, { signal, delay = 45 } = {}) {
  for (const piece of text.match(/\S+\s*/g) ?? []) {
    if (signal?.aborted) return
    await sleep(delay + Math.random() * delay)
    yield piece
  }
}
```

A `text.match(/\S+\s*/g)` szavakra vágja a szöveget, mindegyiket **a utána álló szóközzel együtt** (a sortöréseket is, amikre a Markdownnak szüksége van). A ciklus minden darab előtt véletlenül 45–90 ezredmásodpercet vár, mint egy hálózat. A `signal` a leállításhoz kell: az `AbortController` (a böngésző szabványos "megszakítás" kapcsolója) ad egyet, és a `signal.aborted` `true` lesz, ha valaki meghívja az `abort()`-ot. A használata egy `for await` ciklus:

```js
for await (const piece of streamWords('Hello brave world')) {
  console.log(piece) // "Hello ", "brave ", "world", one by one
}
```

Egy valódi szolgáltatás az oldal szemszögéből ugyanígy működik: a `fetch` egy folyamot ad vissza, amit darabonként olvasol, és minden darab hozzáadódik a szöveghez.

### A válasz nő

Az asszisztens üzenete azonnal **üresen** jön létre, és minden darab a `text`-jéhez fűződik. Amíg üres és streamel, a pöttyöket mutatjuk. Az `App.jsx`-ben:

```jsx file=src/App.jsx
import { streamWords } from './stream.js'

// …in App, instead of `waiting`:
const [streamingId, setStreamingId] = useState(null) // the id of the answer that is arriving, or null
const controller = useRef(null)

const send = async (text) => {
  const answerId = crypto.randomUUID()
  setMessages((old) => [...old, { id: crypto.randomUUID(), role: 'user', text }, { id: answerId, role: 'assistant', text: '' }])
  const mine = new AbortController()
  controller.current = mine
  setStreamingId(answerId)
  try {
    await sleep(600) // the "thinking" pause
    for await (const piece of streamWords(makeAnswer(text), { signal: mine.signal })) {
      setMessages((old) => old.map((message) => (message.id === answerId ? { ...message, text: message.text + piece } : message)))
    }
  } finally {
    setStreamingId(null)
  }
}

// Leaving the page stops the stream.
useEffect(() => () => controller.current?.abort(), [])
```

Minden darab egy hosszabb `text`-ű másolattal cseréli le az üzenetet (a `map` a többit békén hagyja). A `finally` akkor is lefut, ha a válasz befejeződött, hibázott vagy leállították, így a "streamel" állapot soha nem ragadhat be. Most az üzenetnek tudnia kell, hogy ő streamel-e, hogy mutassa a pöttyöket. Módosítsd a `Message.jsx`-et:

```jsx file=src/components/Message.jsx
const Message = ({ message, streaming }) => {
  if (message.role === 'assistant' && message.text === '' && streaming) {
    return (
      <div className="ai__message ai__message--assistant">
        <span className="ai__dots" role="status" aria-label="Az asszisztens gondolkodik">
          <span />
          <span />
          <span />
        </span>
      </div>
    )
  }
  return <div className={`ai__message ai__message--${message.role}`}>{message.text}</div>
}

export default Message
```

Az `App`-ban így rajzold ki: `<Message … streaming={message.id === streamingId} />`, és töröld a régi `waiting` buborékot és state-et (az effect a `[messages]`-re görget).

### Leállítás gomb

Amíg a válasz érkezik, a Küldés gomb Leállítás lesz. A leállítás csak egy `abort()` a ref-ben tartott controlleren: a generátor a következő lépésnél látja a `signal.aborted`-et és visszatér, a `for await` ciklus véget ér, a `finally` pedig törli az állapotot. A `Composer`-ben vegyél fel még két propot, a `streaming`-et és az `onStop`-ot, és cseréld a gombot:

```jsx file=src/components/Composer.jsx
const Composer = ({ streaming, onSend, onStop }) => {
  // …submit also does nothing while streaming: if (streaming || !text.trim()) return

  // …the button:
  {streaming ? (
    <button type="button" className="ai__button ai__button--ghost" onClick={onStop}>
      Leállítás
    </button>
  ) : (
    <button type="submit" className="ai__button" disabled={!text.trim()}>
      Küldés
    </button>
  )}
}
```

Az `App`-ban: `<Composer streaming={Boolean(streamingId)} onSend={send} onStop={() => controller.current?.abort()} />`.

:::check Ellenőrzés
Kérdezd: "what is state": a pöttyök után a válasz **szavanként legépeli magát**. Nyomd meg a Leállítást a közepén: ott megáll, ahol tart, és a gomb újra Küldés. Tegyél fel egy második kérdést: rendesen működik. Nyomj Entert, miközben a válasz érkezik: semmi sem történik.
:::

### Markdown: listák, félkövér és kód

A válaszok Markdownok: `**félkövér**`, `- elem` listák, `` `kód` `` és kerített kódblokkok. Kérhetnénk egy könyvtárat, de egy kis olvasó sokat tanít, és két szabály biztonságossá teszi: sosem építünk HTML szöveget, csak React elemeket (így egy válasz soha nem tud kódot beinjektálni), és bírnia kell a **még érkező** szöveggel (egy kódblokk, aminek a záró kerítése még nem érkezett meg). Először egy tiszta függvény, ami blokkokra vágja a szöveget. `src/markdown.js`:

```js file=src/markdown.js
// A tiny Markdown reader: it turns text into a list of blocks. Three kinds are enough here:
// { type: 'code', lang, text }, { type: 'list', items }, { type: 'p', text }.
// It copes with text that is still arriving: a code block that has no closing fence yet is simply "open".
const isItem = (line) => /^[-*] /.test(line)

export const parseBlocks = (text) => {
  const lines = text.split('\n')
  const blocks = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    if (line.startsWith('```')) {
      const code = []
      i++
      while (i < lines.length && !lines[i].startsWith('```')) code.push(lines[i++])
      i++ // skip the closing fence
      blocks.push({ type: 'code', lang: line.slice(3).trim(), text: code.join('\n') })
    } else if (isItem(line)) {
      const items = []
      while (i < lines.length && isItem(lines[i])) items.push(lines[i++].slice(2))
      blocks.push({ type: 'list', items })
    } else if (line.trim() === '') {
      i++
    } else {
      const paragraph = []
      while (i < lines.length && lines[i].trim() !== '' && !lines[i].startsWith('```') && !isItem(lines[i])) paragraph.push(lines[i++])
      blocks.push({ type: 'p', text: paragraph.join(' ') })
    }
  }
  return blocks
}
```

A ciklus egy `i` indexszel járja a sorokat, és minden ág összegyűjt egy sorcsoportot, majd az `i`-t túllépteti rajta: egy kerített kódblokk (a záró kerítésig vagy a szöveg végéig), egy lista (amíg a sorok `- `-vel kezdődnek), egy üres sor (átugorjuk) vagy egy bekezdés (a következő üres sorig, kerítésig vagy listáig). A félig megérkezett kódblokk egyszerűen a szöveg végén ér véget. A **soron belüli** szavakat (`kód`, `**félkövér**`) a komponens kezeli, ami a jeleknél darabolja a sort. `src/components/Markdown.jsx`:

```jsx file=src/components/Markdown.jsx
import { parseBlocks } from '../markdown.js'

// `code` and **bold** inside a line. The text is split at those marks; the other pieces stay plain.
const Inline = ({ text }) =>
  text.split(/(`[^`]+`|\*\*[^*]+\*\*)/).map((part, index) => {
    if (part.length > 2 && part.startsWith('`') && part.endsWith('`')) return <code key={index}>{part.slice(1, -1)}</code>
    if (part.length > 4 && part.startsWith('**') && part.endsWith('**')) return <strong key={index}>{part.slice(2, -2)}</strong>
    return part
  })

// Draws the blocks as React elements: never as raw HTML, so an answer can never inject markup.
const Markdown = ({ text }) =>
  parseBlocks(text).map((block, index) => {
    if (block.type === 'code') {
      return (
        <div key={index} className="ai__code">
          <div className="ai__code-head">
            <span>{block.lang || 'code'}</span>
          </div>
          <pre>
            <code>{block.text}</code>
          </pre>
        </div>
      )
    }
    if (block.type === 'list') {
      return (
        <ul key={index}>
          {block.items.map((item, i) => (
            <li key={i}>
              <Inline text={item} />
            </li>
          ))}
        </ul>
      )
    }
    return (
      <p key={index}>
        <Inline text={block.text} />
      </p>
    )
  })

export default Markdown
```

A `split` **zárójeles** mintával megtartja a találatokat az eredményben, így a darabok váltakozva sima és jelölt szövegek. A felhasználó saját üzenetei sima szövegek maradnak, mert egy ember üzenete nem Markdown, amit értelmezni kéne. A `Message.jsx`-ben az asszisztens szövege a `{message.text}` helyett a `<Markdown text={message.text} />`-on megy át. A teljes fájl:

```jsx file=src/components/Message.jsx
import Markdown from './Markdown.jsx'

const Message = ({ message, streaming }) => {
  if (message.role === 'assistant' && message.text === '' && streaming) {
    return (
      <div className="ai__message ai__message--assistant">
        <span className="ai__dots" role="status" aria-label="Az asszisztens gondolkodik">
          <span />
          <span />
          <span />
        </span>
      </div>
    )
  }
  return <div className={`ai__message ai__message--${message.role}`}>{message.role === 'assistant' ? <Markdown text={message.text} /> : message.text}</div>
}

export default Message
```

:::check Ellenőrzés
Kérdezd: "what is state": a válaszban van egy sötét hátterű kódblokk a nyelv nevével felül, a `useState` vagy `useEffect` soron belüli kódként látszik, és van benne félkövér szó (két válasz közül véletlenül jön az egyik). Kérdezd: "plan": felsorolás. Nézd meg a kódblokkot streamelés közben: megjelenik és soronként nő, még a záró kerítés megérkezése előtt is.
:::

:::mistake Gyakori hiba
A választ HTML szöveggé alakítani és `dangerouslySetInnerHTML`-lel beszúrni. Ha egy válasz (vagy igazi modellnél egy visszaidézett felhasználói szöveg) `<script>`-et vagy `<img onerror=…>`-t tartalmaz, az lefut. React elemeket építeni, mint itt, ezt nem tudja.
:::

### A chat mentése

Minden egyetlen tömb, így a mentéshez két dolog kell: egy függvényként megadott kezdőérték, ami csak egyszer olvassa ki a `localStorage`-ot (a böngésző kis szövegtárát), és egy effect, ami minden változás után kiírja. Az `App`-ban:

```jsx file=src/App.jsx
const KEY = 'ai-chat-messages'

// …in App:
const [messages, setMessages] = useState(() => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? []
  } catch {
    return []
  }
})

useEffect(() => {
  localStorage.setItem(KEY, JSON.stringify(messages))
}, [messages])
```

:::check Ellenőrzés
Beszélgess röviden, és töltsd újra az oldalt: minden megvan. A középhaladó szint kész: commit. (Ha egy válasz közepén töltöd újra, a félkész szöveg úgy marad, ahogy volt: semmi nem folytatja a streamet.)
:::

## Haladó szint {level=3}

### Sok beszélgetés: egy reducer

Több chatnél minden művelet beágyazott állapotot érint (a chatek listája, egy chat, egy üzenet), pont az a helyzet, amire a `useReducer` való. A **reducer** egy függvény, ami megkapja a jelenlegi állapotot és egy *actiont* (azt, hogy mi történt), és visszaadja az új állapotot; a `useReducer` futtatja, és ad egy `dispatch`-et, amivel actiont küldhetsz. Az állapot: `{ current, chats: [{ id, title, messages }] }`. Készítsd el a `src/chatReducer.js` fájlt:

```js file=src/chatReducer.js
// State: { current: id, chats: [{ id, title, messages: [{ id, role, text }] }] }. Every case returns a new state.
const updateChat = (state, chatId, change) => ({ ...state, chats: state.chats.map((chat) => (chat.id === chatId ? change(chat) : chat)) })
const updateMessage = (chat, id, change) => ({ ...chat, messages: chat.messages.map((message) => (message.id === id ? change(message) : message)) })

export const newChat = (id) => ({ id, title: '', messages: [] })

export const chatReducer = (state, action) => {
  switch (action.type) {
    case 'new':
      return { current: action.id, chats: [newChat(action.id), ...state.chats] }
    case 'select':
      return { ...state, current: action.id }
    case 'delete': {
      const rest = state.chats.filter((chat) => chat.id !== action.id)
      const chats = rest.length > 0 ? rest : [newChat(action.freshId)] // never leave the screen without a chat
      return { chats, current: chats.some((chat) => chat.id === state.current) ? state.current : chats[0].id }
    }
    case 'send':
      return updateChat(state, action.chatId, (chat) => ({
        ...chat,
        title: chat.title || action.text.slice(0, 30),
        messages: [...chat.messages, { id: action.userId, role: 'user', text: action.text }, { id: action.assistantId, role: 'assistant', text: '' }],
      }))
    case 'append': // one more piece of a streamed answer
      return updateChat(state, action.chatId, (chat) => updateMessage(chat, action.id, (message) => ({ ...message, text: message.text + action.text })))
    case 'reset':
      return updateChat(state, action.chatId, (chat) => updateMessage(chat, action.id, (message) => ({ ...message, text: '' })))
    default:
      return state
  }
}
```

Két kis segéd végzi egyszer a másolást (`updateChat`, `updateMessage`). A chat címe az első kérdés első 30 betűje. A reducernek **tisztának** kell lennie, ezért sosem hív `crypto.randomUUID()`-t: az id-k az actionökben érkeznek (`id`, `freshId`, `userId`, `assistantId`).

Told át a képernyőt a `src/components/Chat.jsx`-be (üzenetlista, görgető effect és a composer), és adj hozzá egy `src/components/Sidebar.jsx`-et (a chatek listája: Új gomb, chatenként egy gomb kis törlő kereszttel, és a jegyzetek listája a későbbiekhez):

```jsx file=src/components/Chat.jsx
import { useEffect, useRef } from 'react'
import Composer from './Composer.jsx'
import Message from './Message.jsx'

const Chat = ({ chat, streamingId, onSend, onStop, onRegenerate }) => {
  const list = useRef(null)
  const last = chat.messages.at(-1)

  // Keep the newest words in view while the answer grows.
  useEffect(() => {
    const element = list.current
    element.scrollTop = element.scrollHeight
  }, [chat.messages])

  return (
    <div className="ai__panel">
      <div className="ai__messages" ref={list} aria-live="polite">
        {chat.messages.length === 0 && <p className="ai__empty">Kérdezz valamit! Például: "What is a component?", "Give me a plan" vagy "When is the studio open?"</p>}
        {chat.messages.map((message) => (
          <Message key={message.id} message={message} streaming={message.id === streamingId} canRegenerate={!streamingId && message === last && message.role === 'assistant'} onRegenerate={onRegenerate} />
        ))}
      </div>
      <Composer streaming={Boolean(streamingId)} onSend={onSend} onStop={onStop} />
    </div>
  )
}

export default Chat
```

```jsx file=src/components/Sidebar.jsx
import { NOTES } from '../notes.js'

const Sidebar = ({ state, onNew, onSelect, onDelete }) => (
  <aside className="ai__side">
    <button type="button" className="ai__button" onClick={onNew}>
      + Új chat
    </button>
    <ul className="ai__chats">
      {state.chats.map((chat) => (
        <li key={chat.id} className="ai__chat-row">
          <button type="button" className="ai__chat-pick" aria-current={chat.id === state.current} onClick={() => onSelect(chat.id)}>
            {chat.title || 'Új chat'}
          </button>
          <button type="button" className="ai__icon" aria-label={`Chat törlése: ${chat.title || 'Új chat'}`} onClick={() => onDelete(chat.id)}>
            ×
          </button>
        </li>
      ))}
    </ul>
    <p className="ai__muted">
      <strong>Az asszisztens jegyzetei</strong> Idézi őket, ha a kérdésed illik hozzájuk.
    </p>
    <ul className="ai__notes">
      {NOTES.map((note) => (
        <li key={note.id}>{note.title}</li>
      ))}
    </ul>
  </aside>
)

export default Sidebar
```

Most az `App` csak összekötéssé zsugorodik. A streamelés egy `run(chatId, assistantId, question)` függvény lesz, ami **egy adott chathez** fűz, vagyis a válasz a saját chatjébe érkezik tovább akkor is, ha közben másikra kattintasz:

```jsx file=src/App.jsx
import { useEffect, useReducer, useRef, useState } from 'react'
import './App.css'
import { makeAnswer } from './answers.js'
import { chatReducer, newChat } from './chatReducer.js'
import Chat from './components/Chat.jsx'
import Sidebar from './components/Sidebar.jsx'
import { NOTES } from './notes.js'
import { sleep, streamWords } from './stream.js'

const KEY = 'ai-chat-state'

const load = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    if (saved?.chats?.length) return saved
  } catch {
    // damaged data: start fresh
  }
  const first = newChat(crypto.randomUUID())
  return { current: first.id, chats: [first] }
}

const App = () => {
  const [state, dispatch] = useReducer(chatReducer, null, load)
  const [streamingId, setStreamingId] = useState(null) // the id of the answer that is arriving, or null
  const controller = useRef(null)
  const chat = state.chats.find((item) => item.id === state.current)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state))
  }, [state])

  // Leaving the page stops the stream.
  useEffect(() => () => controller.current?.abort(), [])

  // Streams one answer into the message `assistantId` of a chat, word by word.
  const run = async (chatId, assistantId, question) => {
    const mine = new AbortController()
    controller.current = mine
    setStreamingId(assistantId)
    try {
      await sleep(600) // the "thinking" pause
      for await (const piece of streamWords(makeAnswer(question, NOTES), { signal: mine.signal })) {
        dispatch({ type: 'append', chatId, id: assistantId, text: piece })
      }
    } finally {
      if (controller.current === mine) setStreamingId(null)
    }
  }

  const send = (text) => {
    const assistantId = crypto.randomUUID()
    dispatch({ type: 'send', chatId: chat.id, userId: crypto.randomUUID(), assistantId, text })
    run(chat.id, assistantId, text)
  }

  const regenerate = () => {
    const [question, answer] = chat.messages.slice(-2)
    dispatch({ type: 'reset', chatId: chat.id, id: answer.id })
    run(chat.id, answer.id, question.text)
  }

  return (
    <main className="ai">
      <h1 className="ai__title">Chat asszisztens</h1>
      <p className="ai__notice">Ez egy színlelt asszisztens: a válaszai előre meg vannak írva, és kulcsszavak alapján választja ki őket. Nincs mögötte nyelvi modell, kulcs vagy szerver.</p>
      <div className="ai__layout">
        <Sidebar state={state} onNew={() => dispatch({ type: 'new', id: crypto.randomUUID() })} onSelect={(id) => dispatch({ type: 'select', id })} onDelete={(id) => dispatch({ type: 'delete', id, freshId: crypto.randomUUID() })} />
        <Chat key={chat.id} chat={chat} streamingId={streamingId} onSend={send} onStop={() => controller.current?.abort()} onRegenerate={regenerate} />
      </div>
    </main>
  )
}

export default App
```

A `makeAnswer(question, NOTES)` a kész válaszfüggvény második használata: jegyzetekkel egy olyan kérdést, ami legalább két hosszabb szót közösen használ egy jegyzettel ("when is the studio open"), a kulcsszó helyett a jegyzet idézésével válaszol meg: ez egy "a te dokumentumaidból válaszoló asszisztens" miniatűrje. A `Chat key={chat.id}` minden chatnek saját komponenst ad, így a görgetési pozíció és a félig beírt szöveg nem szivárog át a chatek között. A `finally`-ban az `if (controller.current === mine)` megakadályozza, hogy egy régi, leállított futás törölje egy újabb streamelési állapotát.

:::check Ellenőrzés
Tegyél fel egy kérdést: az első 30 betű lesz a chat neve a listában. Az "+ Új chat" egy üreset nyit; kattints vissza az elsőre: a beszélgetésed ott van. Kérdezz valamit az egyik chatben, gyorsan nyiss egy másikat: az első válasz a saját chatjébe érkezik tovább. Törölj egy chatet a ×-szel; töröld az utolsót: egy friss üres chat jelenik meg. Töltsd újra: minden mentve van. Kérdezd: "When is the studio open?": a válasz a "Studio opening hours" jegyzetet idézi.
:::

### Újragenerálás

Az utolsó válasz kap egy "Újragenerálás" linket (a `canRegenerate` jelző a `Chat`-ben; a `regenerate` az `App`-ban már megvan). Kiüríti a választ (`reset`), és ugyanarra a kérdésre újra streamel. A `makeAnswer` egy témán belül véletlenszerűen választ néhány válasz közül, így újat kaphatsz. Mutasd a linket a `Message.jsx`-ben, a válasz alatt. Az asszisztens buborékában a Markdown van, alatta a link, ezért a kettő egy `div`-be kerül. A teljes fájl:

```jsx file=src/components/Message.jsx
import Markdown from './Markdown.jsx'

const Message = ({ message, streaming, canRegenerate, onRegenerate }) => {
  if (message.role === 'assistant' && message.text === '' && streaming) {
    return (
      <div className="ai__message ai__message--assistant">
        <span className="ai__dots" role="status" aria-label="Az asszisztens gondolkodik">
          <span />
          <span />
          <span />
        </span>
      </div>
    )
  }
  if (message.role === 'user') return <div className="ai__message ai__message--user">{message.text}</div>
  return (
    <div className="ai__message ai__message--assistant">
      <Markdown text={message.text} />
      {canRegenerate && (
        <div className="ai__tools">
          <button type="button" className="ai__link" onClick={onRegenerate}>
            ↻ Újragenerálás
          </button>
        </div>
      )}
    </div>
  )
}

export default Message
```

### Kódkiemelés és másolás gomb

Egy kódblokk színekkel könnyebben olvasható. Egy igazi kiemelő nagy könyvtár; egy kicsi egyetlen reguláris kifejezés, minden szófajtának egy csoporttal: megjegyzés, szöveg, kulcsszó, szám. `src/highlight.jsx`:

```jsx file=src/highlight.jsx
// A very small syntax highlighter: one regular expression finds comments, strings, keywords and numbers.
// Everything else stays plain text. Each group of the expression becomes one CSS class.
const TOKENS = /(\/\/.*|\/\*[\s\S]*?\*\/)|("[^"\n]*"|'[^'\n]*'|`[^`]*`)|\b(const|let|function|return|import|from|export|default|if|else|for|while|new|await|async)\b|\b(\d+)\b/g
const CLASSES = ['comment', 'string', 'keyword', 'number']

export const highlight = (code) => {
  const out = []
  let last = 0
  for (const match of code.matchAll(TOKENS)) {
    if (match.index > last) out.push(code.slice(last, match.index))
    const kind = CLASSES[match.slice(1).findIndex((group) => group !== undefined)]
    out.push(
      <span key={match.index} className={`ai__tok--${kind}`}>
        {match[0]}
      </span>,
    )
    last = match.index + match[0].length
  }
  if (last < code.length) out.push(code.slice(last))
  return out
}
```

A `matchAll` minden tokent megtalál a helyével együtt. Mindegyiknél a *előtte* lévő szöveg változatlanul kerül be, aztán a token egy `<span>`-ba csomagolva. Hogy melyik csoport illett (az első, ami nem `undefined`), az dönti el az osztályt. Messze nem tökéletes (a CSS-t és a JavaScriptet egyformán kezeli), de a válaszokhoz elég jó. Most a kódblokk külön komponensként a másolás gombbal, `src/components/CodeBlock.jsx`:

```jsx file=src/components/CodeBlock.jsx
import { useEffect, useState } from 'react'
import { highlight } from '../highlight.jsx'

const CodeBlock = ({ lang, text }) => {
  const [copied, setCopied] = useState(false)

  // Show "Copied!" for two seconds. The cleanup stops the timer if the block goes away first.
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
    } catch {
      // clipboard not allowed here: nothing to do
    }
  }

  return (
    <div className="ai__code">
      <div className="ai__code-head">
        <span>{lang || 'code'}</span>
        <button type="button" className="ai__copy" onClick={copy}>
          {copied ? 'Másolva!' : 'Másolás'}
        </button>
      </div>
      <pre>
        <code>{highlight(text)}</code>
      </pre>
    </div>
  )
}

export default CodeBlock
```

A `Markdown.jsx` tetejére vedd fel az `import CodeBlock from './CodeBlock.jsx'` sort, a teljes `code` ág pedig ez lesz: `return <CodeBlock key={index} lang={block.lang} text={block.text} />`. A másolás a böngésző vágólapját használja, ami csak biztonságos oldalakon (`localhost` és `https`) és felhasználói művelet, például ez a kattintás után működik, ezért van `try` alatt.

:::check Ellenőrzés
Kérdezd: "show me a javascript function": a kódblokkban színes szavak vannak (a kulcsszó rózsaszín, a megjegyzés szürke, a számok is színesek) és egy "Másolás" gomb; nyomd meg, és két másodpercig "Másolva!" áll rajta; illeszd be valahova ellenőrzésnek. Nyomd meg az "↻ Újragenerálás"-t az utolsó válasz alatt: új választ gépel (ugyanarra a kérdésre gyakran másikat). A lecke kész: commit.
:::

:::mistake Gyakori hiba
Minden darabot `setMessages(...)`-szel hozzáadni egy olyan állapothoz, amit minden változáskor mentünk is: válaszonként 300 darabbal 300-szor írsz a `localStorage`-ba. Ilyen kis szövegnél megfelel, de hosszú válaszoknál csak a stream **végén** (a `finally`-ban) mentsd, vagy időzítővel.
:::

:::try Próbáld ki
Adj hozzá egy "Minden chat törlése" gombot (új reducer ág), vagy mutasd meg, mennyi ideig tartott minden válasz. Ha egyszer igazi modellt kötsz be: a `streamWords(makeAnswer(...))`-t cseréld egy `fetch`-re **a saját szervereden**, ami a kulcsot tartja és folyamot ad vissza, és olvasd a `response.body.getReader()`-rel; az app többi része úgy marad, ahogy van.
:::

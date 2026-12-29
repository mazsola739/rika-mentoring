# What we build

A chat assistant like the ones you know: you type a question, the answer **arrives word by word**, with lists, **bold** text and code blocks drawn properly; a Stop button cuts it off; you can keep several conversations and come back to them later; the code blocks are colored and have a copy button; and the assistant can quote your own notes when a question fits them.

**Read this first: there is no AI here.** No language model, no API key, no server. The assistant is **scripted**: `answers.js` holds pre-written answers and picks one by keywords in your question (a few lines of code, ready in the exercise). That is on purpose. A real model needs an account, a key that must never sit in a web page, and a server in between, and free plans change often. But everything *around* the answer, which is what this lesson is about, is the same for a scripted answer and a real one: **streaming**, Markdown, several chats, stopping, regenerating. When you connect a real model one day, only the line that produces the text changes.

:::levels
- A chat screen: send a message, a pause with dots, the scripted reply. | about 1.5 hours
- Streaming word by word with a Stop button, Markdown, saved chat. | about 2.5 hours
- Several conversations with a reducer, code highlighting and copying, regenerate, answers from notes. | about 3 hours
:::

**Helpful to know** (recommended, not required): state and effects, `useReducer` and `async`/`await`.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 48-ai-chat/start https://github.com/mazsola739/rika-mentoring.git ai-chat
cd ai-chat
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `ai-chat` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows "Chat assistant". `src/App.css` is ready (class names `ai`, `ai__message`, `ai__code`, `ai__dots`, …). Two data files come with it: `src/answers.js` (`makeAnswer(question)` returns a pre-written answer as **Markdown** text, picked by keywords; the answers are in English) and `src/notes.js` (three small notes, used in the advanced level).
:::

### A little waiting helper

The code here writes functions as [[arrow function|arrow functions]]: `const Name = () => { … }` does the same as `function Name() { … }`, and a body that is a single expression is returned without `return`.

A real assistant needs time to answer, so the page must show that it is waiting. We simulate the time with a function that does nothing for a while. Make `src/stream.js`:

```js file=src/stream.js
export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
```

`setTimeout` calls a function later; wrapping it in a `Promise` lets us write `await sleep(900)` inside an `async` function: the function pauses there, and the page stays usable.

### Messages and the text box

A message has an `id`, a `role` (`'user'` or `'assistant'`) and a `text`. `src/components/Message.jsx` is only a bubble: the CSS gives each role its own side and color. It gets the message as [[props]], the inputs a component receives from its parent.

```jsx file=src/components/Message.jsx
const Message = ({ message }) => <div className={`ai__message ai__message--${message.role}`}>{message.text}</div>

export default Message
```

`useState`, used below, keeps a value and draws the component again when it changes. The text box is *controlled*: it shows that value and writes every change back to it.

`src/components/Composer.jsx` is the text box with a send button. Enter sends, ++Shift++ + ++Enter++ makes a new line (as in every chat app):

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
      <textarea className="ai__input" rows={2} value={text} onChange={(event) => setText(event.target.value)} onKeyDown={onKeyDown} placeholder="Type your question…" aria-label="Type your question…" />
      <button type="submit" className="ai__button" disabled={!text.trim()}>
        Send
      </button>
    </form>
  )
}

export default Composer
```

In the `onKeyDown` the same `submit` function is called for the keyboard: it needs `event.preventDefault()` too, otherwise the Enter would also add a line break to the box.

### The conversation

`App` keeps the list of messages. Sending adds the user's message at once, shows a "thinking" bubble for a moment, then adds the answer. `waiting` is the second piece of state:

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
      <h1 className="ai__title">Chat assistant</h1>
      <p className="ai__notice">This is a pretend assistant: its answers are written in advance and picked by keywords. There is no language model, key or server behind it.</p>
      <div className="ai__panel">
        <div className="ai__messages" ref={list} aria-live="polite">
          {messages.length === 0 && <p className="ai__empty">Ask something! For example: "What is a component?", "Give me a plan" or "Tell me a joke".</p>}
          {messages.map((message) => (
            <Message key={message.id} message={message} />
          ))}
          {waiting && (
            <div className="ai__message ai__message--assistant">
              <span className="ai__dots" role="status" aria-label="The assistant is thinking">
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

The `setMessages((old) => …)` function form matters here: the second call happens after an `await`, when the variable `messages` in this closure is already old; `old` is always the latest list. `useEffect` runs code after the screen is drawn, here whenever `messages` or `waiting` changes. The [[ref]] on the message box lets the effect scroll it to the bottom after every change.

:::check Check
Type "what is a component" and press ++Enter++: your bubble appears on the right, three dots pulse for a second, then the answer appears on the left. The answer shows symbols like `**` (some answers also `-` and backticks): it is Markdown that we draw as plain text for now. Ask for a "joke", then something odd ("pizza"): the fallback answer. Shift+Enter makes a new line. The beginner level is done: commit.
:::

## Intermediate level {level=2}

### Streaming: the answer arrives in pieces

Real assistants do not wait until the whole answer is ready: they send it in small pieces, and the page shows each piece at once. That is **streaming**, and it makes the wait feel short. We imitate it with an **async generator**: a function (note the `*`) that can `yield` a value, pause, and continue later. Add to `src/stream.js`:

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

`text.match(/\S+\s*/g)` cuts the text into words, each **with the whitespace after it** (including line breaks, which Markdown needs). The loop pauses a random 45 to 90 milliseconds before every piece, like a network would. The `signal` is for stopping: an `AbortController` (the browser's standard "cancel" switch) gives one, and `signal.aborted` becomes `true` when someone calls `abort()`. Using it is a `for await` loop:

```js
for await (const piece of streamWords('Hello brave world')) {
  console.log(piece) // "Hello ", "brave ", "world", one by one
}
```

A real service works the same way from the page's point of view: `fetch` returns a stream you read piece by piece, and each piece is added to the text.

### The answer grows

The assistant's message is created **empty** at once, and every piece is appended to its `text`. While it is empty and streaming we show the dots. In `App.jsx`:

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

Each piece replaces the message with a copy that has a longer `text` (`map` leaves the other messages alone). The `finally` runs whether the answer finished, failed or was stopped, so the "streaming" state can never get stuck. Now the message needs to know whether it is the one streaming, to show the dots. Change `Message.jsx`:

```jsx file=src/components/Message.jsx
const Message = ({ message, streaming }) => {
  if (message.role === 'assistant' && message.text === '' && streaming) {
    return (
      <div className="ai__message ai__message--assistant">
        <span className="ai__dots" role="status" aria-label="The assistant is thinking">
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

In `App` render `<Message … streaming={message.id === streamingId} />` and delete the old `waiting` bubble and state (the effect scrolls on `[messages]`).

### A Stop button

While the answer is arriving the Send button becomes Stop. Stopping is just `abort()` on the controller we kept in a ref: the generator sees `signal.aborted` at its next step and returns, the `for await` loop ends, and `finally` clears the state. In `Composer`, take two more props, `streaming` and `onStop`, and swap the button:

```jsx file=src/components/Composer.jsx
const Composer = ({ streaming, onSend, onStop }) => {
  // …submit also does nothing while streaming: if (streaming || !text.trim()) return

  // …the button:
  {streaming ? (
    <button type="button" className="ai__button ai__button--ghost" onClick={onStop}>
      Stop
    </button>
  ) : (
    <button type="submit" className="ai__button" disabled={!text.trim()}>
      Send
    </button>
  )}
}
```

In `App`: `<Composer streaming={Boolean(streamingId)} onSend={send} onStop={() => controller.current?.abort()} />`.

:::check Check
Ask "what is state": after the dots the answer **types itself** word by word. Press Stop in the middle: it stops where it is, and the button is Send again. Ask a second question: it works normally. Press Enter while an answer is streaming: nothing happens.
:::

### Markdown: lists, bold and code

The answers are Markdown: `**bold**`, `- item` lists, `` `code` `` and fenced code blocks. We could ask a library, but a small reader teaches a lot, and two rules keep it safe: we never build HTML text, only React elements (so an answer can never inject markup), and it must cope with text that is **still arriving** (a code block whose closing fence has not come yet). First a pure function that cuts the text into blocks. `src/markdown.js`:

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

The loop walks the lines with an index `i`, and each branch collects a group of lines and moves `i` past them: a fenced code block (until the closing fence or the end of the text), a list (as long as lines start with `- `), a blank line (skipped) or a paragraph (everything up to the next blank line, fence or list). A half-arrived code block simply ends at the end of the text. The words **inside** a line (`code`, `**bold**`) are handled by the component, which splits the line at those marks. `src/components/Markdown.jsx`:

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

`split` with a pattern in **parentheses** keeps the matched marks in the result, so the pieces alternate between plain text and marked text. The user's own messages stay plain text, because a person's message is not Markdown to be interpreted. In `Message.jsx`, the assistant's text goes through `<Markdown text={message.text} />` instead of `{message.text}`. The whole file:

```jsx file=src/components/Message.jsx
import Markdown from './Markdown.jsx'

const Message = ({ message, streaming }) => {
  if (message.role === 'assistant' && message.text === '' && streaming) {
    return (
      <div className="ai__message ai__message--assistant">
        <span className="ai__dots" role="status" aria-label="The assistant is thinking">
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

:::check Check
Ask "what is state": the answer has a code block with a dark background and the language name at the top, `useState` or `useEffect` shows as inline code, and one word is bold (one of two answers comes, at random). Ask "plan": a bulleted list. Watch a code block during streaming: it appears and grows line by line, even before the closing fence arrives.
:::

:::mistake Common mistake
Turning the answer into an HTML string and inserting it with `dangerouslySetInnerHTML`. If an answer (or, with a real model, a user's text echoed back) contains a `<script>` or an `<img onerror=…>`, it runs. Building React elements, as here, cannot do that.
:::

### Saving the chat

Everything is one array, so saving takes two things: a first value given as a function, which reads `localStorage` (the browser’s small text store) only once, and an effect that writes after every change. In `App`:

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

:::check Check
Have a short conversation and reload: it is all still there. The intermediate level is done: commit. (If you reload in the middle of an answer, the unfinished text stays as it was: nothing resumes the stream.)
:::

## Advanced level {level=3}

### Many conversations: a reducer

With several chats each action touches nested state (the chat list, one chat, one message), exactly the case for `useReducer`. A **reducer** is a function that takes the current state and an *action* (what happened) and returns the new state; `useReducer` runs it and gives you `dispatch` to send actions. The state is `{ current, chats: [{ id, title, messages }] }`. Make `src/chatReducer.js`:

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

Two small helpers do the copying once (`updateChat`, `updateMessage`). The title of a chat is the first 30 letters of its first question. A reducer must be **pure**, so it never calls `crypto.randomUUID()` itself: the ids arrive inside the actions (`id`, `freshId`, `userId`, `assistantId`).

Move the screen into `src/components/Chat.jsx` (the message list, the scrolling effect and the composer) and add `src/components/Sidebar.jsx` (the list of chats: a New button, a button per chat with a small delete cross, and the notes list for later):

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
        {chat.messages.length === 0 && <p className="ai__empty">Ask something! For example: "What is a component?", "Give me a plan" or "When is the studio open?"</p>}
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
      + New chat
    </button>
    <ul className="ai__chats">
      {state.chats.map((chat) => (
        <li key={chat.id} className="ai__chat-row">
          <button type="button" className="ai__chat-pick" aria-current={chat.id === state.current} onClick={() => onSelect(chat.id)}>
            {chat.title || 'New chat'}
          </button>
          <button type="button" className="ai__icon" aria-label={`Delete chat: ${chat.title || 'New chat'}`} onClick={() => onDelete(chat.id)}>
            ×
          </button>
        </li>
      ))}
    </ul>
    <p className="ai__muted">
      <strong>The assistant's notes</strong> It quotes them when your question fits.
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

Now `App` shrinks to wiring. Streaming becomes a function `run(chatId, assistantId, question)` that appends to **a specific chat**, which means the answer keeps arriving into its own chat even if you click on another one meanwhile:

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
      <h1 className="ai__title">Chat assistant</h1>
      <p className="ai__notice">This is a pretend assistant: its answers are written in advance and picked by keywords. There is no language model, key or server behind it.</p>
      <div className="ai__layout">
        <Sidebar state={state} onNew={() => dispatch({ type: 'new', id: crypto.randomUUID() })} onSelect={(id) => dispatch({ type: 'select', id })} onDelete={(id) => dispatch({ type: 'delete', id, freshId: crypto.randomUUID() })} />
        <Chat key={chat.id} chat={chat} streamingId={streamingId} onSend={send} onStop={() => controller.current?.abort()} onRegenerate={regenerate} />
      </div>
    </main>
  )
}

export default App
```

`makeAnswer(question, NOTES)` is the second use of the ready-made answer function: with notes, a question that shares at least two longer words with a note ("when is the studio open") is answered by quoting that note instead of by keyword: a miniature of "an assistant that answers from your documents". `Chat key={chat.id}` gives every chat its own component, so the scroll position and the half-typed text do not leak between chats. The `if (controller.current === mine)` in `finally` keeps an old, stopped run from clearing the streaming state of a newer one.

:::check Check
Ask a question: the first 30 letters become the chat's name in the list. "+ New chat" opens an empty one; click back on the first: your conversation is there. Ask something in one chat, quickly open another: the first answer keeps arriving into its own chat. Delete a chat with ×; delete the last one: a fresh empty chat appears. Reload: everything is saved. Ask "When is the studio open?": the answer quotes "Studio opening hours".
:::

### Regenerate

The last answer gets a "Regenerate" link (the `canRegenerate` flag in `Chat`; `regenerate` in `App` is already written). It empties the answer (`reset`) and streams again for the same question. `makeAnswer` picks randomly among a few answers for a topic, so a new one may come out. Show the link in `Message.jsx`, below the answer. The assistant's bubble holds the Markdown with the link under it, so the two go into one `div`. The whole file:

```jsx file=src/components/Message.jsx
import Markdown from './Markdown.jsx'

const Message = ({ message, streaming, canRegenerate, onRegenerate }) => {
  if (message.role === 'assistant' && message.text === '' && streaming) {
    return (
      <div className="ai__message ai__message--assistant">
        <span className="ai__dots" role="status" aria-label="The assistant is thinking">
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
            ↻ Regenerate
          </button>
        </div>
      )}
    </div>
  )
}

export default Message
```

### Code highlighting and a copy button

A code block is easier to read in colors. A real highlighter is a big library; a small one is one regular expression with a group for each kind of word: comments, strings, keywords, numbers. `src/highlight.jsx`:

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

`matchAll` finds every token with its position. For each, the text *before* it is added as it is, then the token wrapped in a `<span>`. Which group matched (the first one that is not `undefined`) decides the class. It is far from perfect (it treats CSS and JavaScript the same), but good enough for answers. Now the code block as its own component with the copy button, `src/components/CodeBlock.jsx`:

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
          {copied ? 'Copied!' : 'Copy'}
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

At the top of `Markdown.jsx` add `import CodeBlock from './CodeBlock.jsx'`; the whole `code` branch becomes `return <CodeBlock key={index} lang={block.lang} text={block.text} />`. Copying uses the browser's clipboard, which only works on secure pages (`localhost` and `https`) and after a user action like this click, so it is inside a `try`.

:::check Check
Ask "show me a javascript function": the code block has colored words (the keyword pink, the comment grey, the numbers colored too) and a "Copy" button; press it and it says "Copied!" for two seconds; paste somewhere to check. Press "↻ Regenerate" under the last answer: it types a new answer (often a different one for the same question). The lesson is done: commit.
:::

:::mistake Common mistake
Adding every piece with `setMessages(...)` on a state that is also saved on every change: with 300 pieces per answer you write to `localStorage` 300 times. It is fine for text this small, but with long answers save only when the stream **ends** (in the `finally`), or save on a timer.
:::

:::try Try it
Add a "Clear all chats" button (a new reducer case), or make the assistant show the time each answer took. To connect a real model one day: replace `streamWords(makeAnswer(...))` by a `fetch` to **your own server** that holds the key and returns a stream, and read it with `response.body.getReader()`; everything else in this app stays as it is.
:::

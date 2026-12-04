// The "brain" of the pretend assistant. There is no AI model and no key here: the answers are written in advance
// and picked by keywords in the question. What the lesson teaches is everything AROUND the answer: streaming, Markdown, many chats.
const TOPICS = [
  {
    words: ['hello', 'hi ', 'hey'],
    replies: [
      'Hello! I am a **scripted** assistant: my answers are pre-written and picked by keywords. Ask me about React, state, CSS, functions, or ask for a joke or a plan.',
      'Hi there! Try asking about `useState`, CSS layouts, or a small plan for your next project.',
    ],
  },
  {
    words: ['react', 'component'],
    replies: [
      'A **component** is a function that returns what should appear on the screen.\n\n- It takes **props** (its inputs).\n- It may keep **state** (its memory).\n- It is used like a tag: `<Greeting name="Ada" />`.\n\n```jsx\nconst Greeting = ({ name }) => <h1>Hello, {name}!</h1>\n```',
      'React draws your screen from data. Change the data (the **state**) and React updates only the parts that changed. Components are the building blocks: small, reusable functions.',
    ],
  },
  {
    words: ['state', 'hook', 'usestate', 'useeffect'],
    replies: [
      '**State** is a value a component remembers between renders. You get it from the `useState` hook:\n\n```jsx\nconst [count, setCount] = useState(0)\n// setCount(count + 1) asks React to draw again with the new value\n```\n\nNever change state directly: always call the setter.',
      'Use `useEffect` for things that must happen **after** drawing: fetching data, timers, listeners. Return a function from it to clean up:\n\n```jsx\nuseEffect(() => {\n  const id = setInterval(tick, 1000)\n  return () => clearInterval(id)\n}, [])\n```',
    ],
  },
  {
    words: ['css', 'style', 'flex', 'grid', 'layout'],
    replies: [
      'For a row of items use **Flexbox**:\n\n```css\n.row {\n  display: flex;\n  gap: 12px;\n  align-items: center;\n}\n```\n\nFor a two-dimensional layout, **Grid** is the better tool.',
      'Three CSS tips:\n\n- Start with a **mobile** layout, then add `@media` rules for wider screens.\n- Use **custom properties** (`--accent`) for colours.\n- Prefer `gap` over margins between flex or grid items.',
    ],
  },
  {
    words: ['joke', 'funny'],
    replies: [
      'Why do programmers prefer dark mode? Because **light attracts bugs**.',
      'A SQL query walks into a bar, goes up to two tables and asks: "Can I **join** you?"',
    ],
  },
  {
    words: ['plan', 'steps', 'list', 'project'],
    replies: [
      'A small plan for a new project:\n\n- Write down **one sentence** about what it does.\n- Draw the screen on paper.\n- Build the **smallest** working version.\n- Add one feature at a time, and commit after each.',
    ],
  },
  {
    words: ['function', 'code', 'javascript'],
    replies: [
      'A function groups steps under a name:\n\n```js\nconst double = (number) => number * 2\n\nconsole.log(double(21)) // 42\n```\n\nSmall functions that **return** a value are the easiest to test.',
    ],
  },
]

const FALLBACKS = [
  'I am only a scripted assistant, so I know a few topics: **React**, **state and hooks**, **CSS**, **functions**, a **plan** for a project, and jokes. Try one of them!',
  'Hmm, that one is outside my script. Ask me about components, `useState`, CSS layouts or a joke.',
]

// Looks for a saved note that shares at least two longer words with the question.
const bestNote = (text, notes) => {
  const words = text.split(/\W+/).filter((word) => word.length > 3)
  const scored = notes.map((note) => ({ note, score: words.filter((word) => `${note.title} ${note.text}`.toLowerCase().includes(word)).length }))
  const best = scored.sort((a, b) => b.score - a.score)[0]
  return best && best.score >= 2 ? best.note : null
}

export const makeAnswer = (question, notes = []) => {
  const text = `${question.toLowerCase()} `
  const note = bestNote(text, notes)
  if (note) return `From your notes, **${note.title}**:\n\n${note.text}`
  const topic = TOPICS.find((item) => item.words.some((word) => text.includes(word)))
  const options = topic ? topic.replies : FALLBACKS
  return options[Math.floor(Math.random() * options.length)]
}

// The "brain" of the pretend assistant. There is no AI model and no key here: the answers are written in advance
// and picked by keywords in the question. What the lesson teaches is everything AROUND the answer: streaming, Markdown, many chats.
const TOPICS = [
  {
    words: ['hello', 'hi ', 'hey', 'szia', 'helló', 'hello'],
    replies: {
      en: [
        'Hello! I am a **scripted** assistant: my answers are pre-written and picked by keywords. Ask me about React, state, CSS, functions, or ask for a joke or a plan.',
        'Hi there! Try asking about `useState`, CSS layouts, or a small plan for your next project.',
      ],
      hu: [
        'Szia! Egy **forgatókönyv szerint** működő asszisztens vagyok: a válaszaim előre megírtak, és kulcsszavak alapján választom ki őket. Kérdezz a Reactről, az állapotról, a CSS-ről, a függvényekről, vagy kérj egy viccet vagy egy tervet.',
        'Üdv! Kérdezz a `useState`-ről, a CSS elrendezésekről, vagy egy kis tervről a következő projektedhez.',
      ],
    },
  },
  {
    words: ['react', 'component', 'komponens'],
    replies: {
      en: [
        'A **component** is a function that returns what should appear on the screen.\n\n- It takes **props** (its inputs).\n- It may keep **state** (its memory).\n- It is used like a tag: `<Greeting name="Ada" />`.\n\n```jsx\nconst Greeting = ({ name }) => <h1>Hello, {name}!</h1>\n```',
        'React draws your screen from data. Change the data (the **state**) and React updates only the parts that changed. Components are the building blocks: small, reusable functions.',
      ],
      hu: [
        'A **komponens** egy függvény, ami azt adja vissza, aminek a képernyőn meg kell jelennie.\n\n- Kap **propokat** (a bemeneteit).\n- Tarthat **állapotot** (az emlékezetét).\n- Úgy használod, mint egy címkét: `<Greeting name="Ada" />`.\n\n```jsx\nconst Greeting = ({ name }) => <h1>Szia, {name}!</h1>\n```',
        'A React az adatokból rajzolja ki a képernyődet. Változtasd meg az adatot (az **állapotot**), és a React csak azokat a részeket frissíti, amik változtak. A komponensek az építőkockák: kicsi, újrahasználható függvények.',
      ],
    },
  },
  {
    words: ['state', 'hook', 'usestate', 'useeffect', 'állapot'],
    replies: {
      en: [
        '**State** is a value a component remembers between renders. You get it from the `useState` hook:\n\n```jsx\nconst [count, setCount] = useState(0)\n// setCount(count + 1) asks React to draw again with the new value\n```\n\nNever change state directly: always call the setter.',
        'Use `useEffect` for things that must happen **after** drawing: fetching data, timers, listeners. Return a function from it to clean up:\n\n```jsx\nuseEffect(() => {\n  const id = setInterval(tick, 1000)\n  return () => clearInterval(id)\n}, [])\n```',
      ],
      hu: [
        'Az **állapot** egy érték, amit a komponens megjegyez a rajzolások között. A `useState` hookkal kapod:\n\n```jsx\nconst [count, setCount] = useState(0)\n// a setCount(count + 1) azt kéri a Reacttől, hogy rajzoljon újra az új értékkel\n```\n\nSosem módosítsd közvetlenül az állapotot: mindig a settert hívd.',
        'A `useEffect`-et olyan dolgokra használd, amiknek a rajzolás **után** kell megtörténniük: adatlekérés, időzítők, figyelők. Egy visszaadott függvénnyel takaríthatsz:\n\n```jsx\nuseEffect(() => {\n  const id = setInterval(tick, 1000)\n  return () => clearInterval(id)\n}, [])\n```',
      ],
    },
  },
  {
    words: ['css', 'style', 'flex', 'grid', 'layout', 'stílus', 'elrendezés'],
    replies: {
      en: [
        'For a row of items use **Flexbox**:\n\n```css\n.row {\n  display: flex;\n  gap: 12px;\n  align-items: center;\n}\n```\n\nFor a two-dimensional layout, **Grid** is the better tool.',
        'Three CSS tips:\n\n- Start with a **mobile** layout, then add `@media` rules for wider screens.\n- Use **custom properties** (`--accent`) for colours.\n- Prefer `gap` over margins between flex or grid items.',
      ],
      hu: [
        'Egy sor elemhez használj **Flexboxot**:\n\n```css\n.row {\n  display: flex;\n  gap: 12px;\n  align-items: center;\n}\n```\n\nKétdimenziós elrendezéshez a **Grid** a jobb eszköz.',
        'Három CSS-tipp:\n\n- Kezdd a **mobilos** elrendezéssel, aztán add hozzá a `@media` szabályokat a szélesebb képernyőkhöz.\n- Használj **egyéni tulajdonságokat** (`--accent`) a színekhez.\n- A flex vagy grid elemek között a `gap` jobb, mint a margó.',
      ],
    },
  },
  {
    words: ['joke', 'funny', 'vicc'],
    replies: {
      en: ['Why do programmers prefer dark mode? Because **light attracts bugs**.', 'A SQL query walks into a bar, goes up to two tables and asks: "Can I **join** you?"'],
      hu: ['Miért szeretik a programozók a sötét módot? Mert a **fény odavonzza a bogarakat** (bugokat).', 'Egy SQL-lekérdezés bemegy egy bárba, odamegy két táblához, és megkérdezi: „Csatlakozhatok (**join**) hozzátok?”'],
    },
  },
  {
    words: ['plan', 'steps', 'list', 'project', 'terv', 'lépés'],
    replies: {
      en: ['A small plan for a new project:\n\n- Write down **one sentence** about what it does.\n- Draw the screen on paper.\n- Build the **smallest** working version.\n- Add one feature at a time, and commit after each.'],
      hu: ['Egy kis terv egy új projekthez:\n\n- Írd le **egy mondatban**, mit csinál.\n- Rajzold le a képernyőt papíron.\n- Építsd meg a **legkisebb** működő változatot.\n- Egyszerre egy funkciót adj hozzá, és mindegyik után commitolj.'],
    },
  },
  {
    words: ['function', 'code', 'javascript', 'függvény', 'kód'],
    replies: {
      en: ['A function groups steps under a name:\n\n```js\nconst double = (number) => number * 2\n\nconsole.log(double(21)) // 42\n```\n\nSmall functions that **return** a value are the easiest to test.'],
      hu: ['Egy függvény lépéseket fog össze egy név alatt:\n\n```js\nconst double = (number) => number * 2\n\nconsole.log(double(21)) // 42\n```\n\nA kicsi, értéket **visszaadó** függvényeket a legkönnyebb tesztelni.'],
    },
  },
]

const FALLBACKS = {
  en: [
    'I am only a scripted assistant, so I know a few topics: **React**, **state and hooks**, **CSS**, **functions**, a **plan** for a project, and jokes. Try one of them!',
    'Hmm, that one is outside my script. Ask me about components, `useState`, CSS layouts or a joke.',
  ],
  hu: [
    'Csak egy forgatókönyv szerint működő asszisztens vagyok, ezért néhány témát ismerek: **React**, **állapot és hookok**, **CSS**, **függvények**, egy **terv** egy projekthez, és viccek. Próbálj ki egyet!',
    'Hmm, ez kívül esik a forgatókönyvemen. Kérdezz a komponensekről, a `useState`-ről, CSS elrendezésekről vagy egy viccről.',
  ],
}

const NOTE_INTRO = { en: 'From your notes,', hu: 'A jegyzeteidből,' }

// Looks for a saved note that shares at least two longer words with the question.
const bestNote = (text, notes) => {
  const words = text.split(/\W+/).filter((word) => word.length > 3)
  const scored = notes.map((note) => ({ note, score: words.filter((word) => `${note.title} ${note.text}`.toLowerCase().includes(word)).length }))
  const best = scored.sort((a, b) => b.score - a.score)[0]
  return best && best.score >= 2 ? best.note : null
}

export const makeAnswer = (question, lang, notes = []) => {
  const text = `${question.toLowerCase()} `
  const note = bestNote(text, notes)
  if (note) return `${NOTE_INTRO[lang]} **${note.title}**:\n\n${note.text}`
  const topic = TOPICS.find((item) => item.words.some((word) => text.includes(word)))
  const options = topic ? topic.replies[lang] : FALLBACKS[lang]
  return options[Math.floor(Math.random() * options.length)]
}

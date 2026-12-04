// A pretend real-time "server" for the browser: no network, no keys. It has three parts.
//
//   createChannel(name)  a line between the browser tabs of one site (BroadcastChannel): what one tab sends,
//                        every OTHER tab receives, at once. A real chat would use a WebSocket to a server here.
//   BOTS, botReply()     made-up people that answer. A real chat has no bots, only other users.
//   CHANNELS, dmId()     the rooms: three public ones, and private ones between two people.

export const CHANNELS = ['general', 'random', 'help']

export const BOTS = [
  { name: 'Mika', channels: ['general', 'random'] },
  { name: 'Rex', channels: ['random'] },
  { name: 'Nova', channels: ['general', 'help'] },
]

// The id of the private room between two people: the same for both, whoever is first.
export const dmId = (a, b) => `dm:${[a, b].sort().join('|')}`
export const isDm = (id) => id.startsWith('dm:')
export const dmPeople = (id) => id.slice(3).split('|')

// A line between browser tabs. `send` reaches the other tabs, never the tab that sent it:
// the sender has to deal with its own message itself. `subscribe` returns the function that unsubscribes.
export const createChannel = (name) => {
  const line = typeof BroadcastChannel === 'function' ? new BroadcastChannel(name) : null
  const handlers = new Set()
  if (line) line.onmessage = (event) => handlers.forEach((handler) => handler(event.data))
  return {
    send: (event) => line?.postMessage(event),
    subscribe: (handler) => {
      handlers.add(handler)
      return () => handlers.delete(handler)
    },
    close: () => line?.close(),
  }
}

const REPLIES = {
  en: {
    hello: ['Hey! Good to see you here.', 'Hello! How is your day going?'],
    thanks: ['Any time!', 'You are welcome.'],
    help: ['Try asking in #help, and open this page in a second tab to chat with yourself as someone else.', 'Which part is stuck? Describe it and we will go step by step.'],
    joke: ['Why do programmers like dark mode? Because light attracts bugs.', 'A SQL query walks into a bar, sees two tables and asks: may I join you?'],
    other: ['Interesting, tell me more.', 'Ha, I was just thinking the same.', 'Good point.', 'That sounds like a plan.', 'Hmm, let me think about that.'],
  },
  hu: {
    hello: ['Szia! Jó, hogy itt vagy.', 'Helló! Hogy telik a napod?'],
    thanks: ['Szívesen!', 'Nincs mit.'],
    help: ['Próbáld a #help csatornát, és nyisd meg ezt az oldalt egy második lapon, hogy másik felhasználóként írj magadnak.', 'Melyik rész akadt el? Írd le, és lépésről lépésre megnézzük.'],
    joke: ['Miért szeretik a programozók a sötét módot? Mert a fény vonzza a hibákat.', 'Egy SQL-lekérdezés bemegy egy bárba, meglát két táblát, és megkérdezi: csatlakozhatok?'],
    other: ['Érdekes, mesélj többet.', 'Ha, pont ugyanerre gondoltam.', 'Jó meglátás.', 'Ez jó tervnek hangzik.', 'Hmm, hadd gondolkodjam rajta.'],
  },
}

const TOPICS = [
  ['hello', /(^|\s)(hi|hello|hey|szia|helló|hali)(?=\s|[!.,?]|$)/i],
  ['thanks', /(thank|thx|köszi|köszön)/i],
  ['help', /(help|stuck|bug|error|segít|hiba)/i],
  ['joke', /(joke|funny|vicc|nevet)/i],
]

const pick = (list) => list[Math.floor(Math.random() * list.length)]

// Decides whether a bot answers a message, and what and when. Returns null (nobody answers) or { bot, text, delay }.
// In a private room with a bot it always answers; in a public channel one of the bots that "live" there answers,
// not every time (about two out of three).
export const botReply = (channelId, text, lang = 'en') => {
  const bots = isDm(channelId) ? BOTS.filter((bot) => dmPeople(channelId).includes(bot.name)) : BOTS.filter((bot) => bot.channels.includes(channelId))
  if (bots.length === 0 || (!isDm(channelId) && Math.random() < 0.35)) return null
  const topic = TOPICS.find(([, pattern]) => pattern.test(text))?.[0] ?? 'other'
  const lines = REPLIES[lang] ?? REPLIES.en
  return { bot: pick(bots), text: pick(lines[topic]), delay: 1100 + Math.random() * 1400 }
}

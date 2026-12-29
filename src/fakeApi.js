// One pretend server for the whole course. Copy this single file into a lesson as src/fakeApi.js.
//
//   import { fakeFetch } from './fakeApi.js'
//   const res = await fakeFetch('/api/movies?q=moon')
//   if (!res.ok) throw new Error((await res.json()).message)
//   const data = await res.json()
//
// fakeFetch works like fetch: it returns a real Response, so `res.ok`, `res.status` and `res.json()` behave the same.
// When a lesson moves to a real API, the call looks the same: only the address and the function name change.
// Everything runs in the browser: no network, no keys, no sign-up. Delays and failures are simulated on purpose,
// so loading and error states can be practised.
//
// Ready-made data (read only):      GET /api/rates?base=EUR          exchange rates
//                                   GET /api/apod?date=2025-03-01    a picture (or video) of the day
//                                   GET /api/movies?q=&page=         movie search; /api/movies/:id for one
//                                   GET /api/books?q=                book search; /api/books/:id for one
//                                   GET /api/characters?q=&page=     characters of a made-up world; /:id
//                                   GET /api/memes                   meme templates
//                                   GET /api/weather?city=Budapest   current weather and a 5-day forecast
//                                   GET /api/meals?q=                dishes
// Your own data (any other name):   GET/POST /api/posts, GET/PUT/PATCH/DELETE /api/posts/:id
//                                   Saved in the browser (localStorage), so it survives a refresh.
//
// fakeApi.config({ latency: [250, 700], failRate: 0.1 })   slower, or sometimes failing (503)
// fakeApi.seed('posts', [{ id: '1', title: 'Hello' }])      starting data for your own collection
// fakeApi.reset()                                            forget everything you saved

const settings = { latency: [250, 700], failRate: 0 }
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// A picture drawn in code, so no image files are needed: a colour field with a label.
const art = (label, hue, w = 300, h = 450) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue} 60% 35%)"/><stop offset="1" stop-color="hsl(${(hue + 50) % 360} 70% 60%)"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#g)"/><text x="50%" y="50%" fill="#fff" font-family="sans-serif" font-size="${Math.round(w / 12)}" text-anchor="middle" dominant-baseline="middle">${label}</text></svg>`,
  )}`

const words = (text) => text.toLowerCase()
const matches = (q, ...fields) => !q || fields.some((f) => words(String(f)).includes(words(q)))
const pageOf = (items, page, size = 6) => ({
  page,
  totalPages: Math.max(1, Math.ceil(items.length / size)),
  total: items.length,
  results: items.slice((page - 1) * size, page * size),
})

// ── Ready-made data ────────────────────────────────────────────────────────────

const PER_EUR = { EUR: 1, USD: 1.08, GBP: 0.85, HUF: 392, JPY: 163, CHF: 0.96, PLN: 4.3, CZK: 25, SEK: 11.4, CAD: 1.47, AUD: 1.65 }

const MOVIES = [
  ['The Last Lighthouse', 2019, 7.8, 'A keeper guards a lighthouse on the edge of the world, and the sea starts to answer back.'],
  ['Moon Garden', 2021, 8.1, 'Two botanists grow the first garden on the Moon, and it does not want to stay in its pots.'],
  ['Paper Kingdom', 2017, 7.2, 'A girl folds a city out of paper, and one night its people wake up.'],
  ['Midnight Express Robbery', 2015, 6.9, 'A clumsy gang plans the perfect train heist, and the train has other plans.'],
  ['Echoes of Tomorrow', 2023, 7.5, 'A radio picks up messages from next week. Most of them are bad news.'],
  ['The Cheese Detective', 2018, 6.4, 'A small-town detective follows the trail of a stolen wheel of cheese.'],
  ['Neon Harbor', 2022, 8.3, 'A city that never turns off its lights hides a harbor that exists only after dark.'],
  ['Grandma Versus the Robots', 2020, 7.0, 'A retired teacher teaches a street full of robots to knit, and to rebel.'],
  ['Cloud Atlas of Pip', 2016, 7.7, 'A tiny cartographer maps the clouds before the wind changes them again.'],
  ['The Quiet Orchestra', 2024, 8.0, 'An orchestra that has lost its sound sets out to find it, one instrument at a time.'],
  ['Saltwater Summer', 2014, 6.8, 'Three cousins, one old boat, and a summer that changes everything.'],
  ['Starlight Bakery', 2021, 7.4, 'A baker whose bread glows in the dark gets a very curious customer.'],
].map(([title, year, rating, overview], i) => ({ id: String(i + 1), title, year, rating, overview, poster: art(title, i * 30) }))

const BOOKS = [
  ['The Clockmaker of Elm Street', 'Nora Vale', 2012, 'Fantasy', 312],
  ['A Short History of Rain', 'Tomas Lindqvist', 2018, 'Non-fiction', 224],
  ['Lanterns in the Fog', 'Ilse Brandt', 2009, 'Mystery', 388],
  ['The Last Algorithm', 'Kenji Arai', 2021, 'Science fiction', 456],
  ['Bread, Salt and Memory', 'Marta Kovac', 2015, 'Fiction', 270],
  ['How to Befriend a Dragon', 'Pip Harrow', 2020, "Children's", 128],
  ['Letters from the Orchard', 'Eleanor Finch', 2005, 'Fiction', 341],
  ['The Mapmaker’s Apprentice', 'Dario Esposito', 2017, 'Adventure', 402],
  ['Quiet Machines', 'Sana Okafor', 2023, 'Science fiction', 298],
  ['The Winter Garden', 'Ilse Brandt', 2014, 'Mystery', 356],
].map(([title, author, year, genre, pages], i) => ({ id: String(i + 1), title, author, year, genre, pages, cover: art(title, 200 + i * 15, 200, 300) }))

const SPECIES = ['Glimmerfox', 'Stonewhisper', 'Mistwalker', 'Embertail', 'Cloudsinger']
const CHARACTERS = [
  ['Aria Mossglen', 'Glimmerfox', 'Alive', 'The Silver Valley'],
  ['Brom Ashdown', 'Stonewhisper', 'Alive', 'Greyrock'],
  ['Cleo Thistle', 'Mistwalker', 'Alive', 'The Fenlands'],
  ['Dax Emberfall', 'Embertail', 'Unknown', 'Cinder Peak'],
  ['Elowen Brightwater', 'Cloudsinger', 'Alive', 'Skyreach'],
  ['Fennick Dune', 'Glimmerfox', 'Unknown', 'The Silver Valley'],
  ['Garrick Stoneheart', 'Stonewhisper', 'Deceased', 'Greyrock'],
  ['Hana Wispwood', 'Mistwalker', 'Alive', 'The Fenlands'],
  ['Isolde Cinder', 'Embertail', 'Alive', 'Cinder Peak'],
  ['Jory Windfall', 'Cloudsinger', 'Alive', 'Skyreach'],
  ['Kestrel Dusk', 'Glimmerfox', 'Deceased', 'The Silver Valley'],
  ['Lumi Frostbloom', 'Cloudsinger', 'Alive', 'Skyreach'],
].map(([name, species, status, origin], i) => ({
  id: String(i + 1),
  name,
  species,
  status,
  origin,
  image: art(name.split(' ')[0], 20 + i * 28, 300, 300),
  episodes: [...new Set([1 + (i % 4), 2 + (i % 5), 5 + (i % 7)])],
}))

const MEMES = [
  ['Surprised Cat', 20],
  ['Thinking Robot', 200],
  ['Happy Dog', 95],
  ['Tired Developer', 260],
  ['Confused Penguin', 170],
  ['Excited Potato', 40],
].map(([name, hue], i) => ({ id: String(i + 1), name, url: art(name, hue, 500, 500), width: 500, height: 500 }))

const MEALS = [
  ['Lemon Herb Chicken', 'Chicken', 'Mediterranean', 'Roast the chicken with lemon, garlic and herbs until golden.'],
  ['Mushroom Risotto', 'Vegetarian', 'Italian', 'Stir arborio rice slowly with stock and mushrooms until creamy.'],
  ['Spicy Chickpea Stew', 'Vegan', 'Moroccan', 'Simmer chickpeas with tomatoes, cumin and chilli.'],
  ['Garlic Butter Shrimp', 'Seafood', 'American', 'Fry shrimp in garlic butter and finish with parsley.'],
  ['Pumpkin Soup', 'Vegetarian', 'British', 'Blend roasted pumpkin with onion and stock.'],
  ['Beef Goulash', 'Beef', 'Hungarian', 'Slow-cook beef with onions and paprika until tender.'],
  ['Sesame Noodles', 'Vegan', 'Chinese', 'Toss cold noodles with sesame, soy and spring onions.'],
  ['Apple Crumble', 'Dessert', 'British', 'Bake sliced apples under a buttery oat crumble.'],
].map(([name, category, area, instructions], i) => ({ id: String(i + 1), name, category, area, instructions, image: art(name, 10 + i * 40, 400, 300) }))

const SKY = [
  ['A Spiral Galaxy at Dusk', 'Billions of stars wheel slowly around a bright, dusty core.', 'image'],
  ['The Ringed Giant', 'A gas giant and its thin rings, with a tiny moon casting a shadow.', 'image'],
  ['A Comet Over the Mountains', 'A comet’s tail stretches across a clear winter sky.', 'image'],
  ['Time-lapse: a Night of Stars', 'A video of the sky turning above a quiet observatory.', 'video'],
  ['The Pillars of Cold Gas', 'Towers of gas and dust where new stars are being born.', 'image'],
  ['An Eclipse in Four Frames', 'The Moon slides across the Sun, shown frame by frame.', 'image'],
  ['Time-lapse: the Moon Rising', 'A video of a full Moon climbing above the horizon.', 'video'],
]

const dayNumber = (date) => Math.floor(new Date(`${date}T00:00:00Z`).getTime() / 86400000)
const isoDate = (d) => d.toISOString().slice(0, 10)

function apod(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(dayNumber(date))) return null
  const today = isoDate(new Date())
  if (date > today) return null
  const n = dayNumber(date)
  const [title, explanation, media_type] = SKY[((n % SKY.length) + SKY.length) % SKY.length]
  const url = media_type === 'image' ? art(title, (n * 37) % 360, 800, 500) : null
  return { date, title, explanation, media_type, url }
}

const CITIES = { Budapest: [11, 'cloudy'], London: [10, 'rain'], Tokyo: [16, 'sunny'], 'New York': [13, 'windy'], Sydney: [22, 'sunny'], Oslo: [3, 'snow'] }

function weather(city) {
  const found = Object.keys(CITIES).find((c) => c.toLowerCase() === words(city ?? ''))
  if (!found) return null
  const [temp, sky] = CITIES[found]
  const today = new Date()
  const SKIES = ['sunny', 'cloudy', 'rain', 'windy', 'snow']
  const forecast = Array.from({ length: 5 }, (_, i) => {
    const d = new Date(today.getTime() + (i + 1) * 86400000)
    const n = dayNumber(isoDate(d)) + found.length
    return { date: isoDate(d), temp: temp + ((n % 7) - 3), sky: SKIES[n % SKIES.length] }
  })
  return { city: found, current: { temp, sky, humidity: 55 + (found.length % 5) * 7, wind: 8 + (found.length % 6) * 3 }, forecast }
}

// ── Your own collections (saved in localStorage) ───────────────────────────────

const store = {
  read(name) {
    try {
      const raw = localStorage.getItem(`fakeApi:${name}`)
      return raw ? JSON.parse(raw) : (seeds[name] ?? [])
    } catch {
      return seeds[name] ?? []
    }
  },
  write(name, items) {
    try {
      localStorage.setItem(`fakeApi:${name}`, JSON.stringify(items))
    } catch {
      // storage full or private mode: nothing is saved
    }
  },
}
const seeds = {}

function collection(method, name, id, body, query) {
  const items = store.read(name)
  const i = id === undefined ? -1 : items.findIndex((x) => String(x.id) === id)
  if (method === 'GET' && id === undefined) {
    const q = query.get('q')
    return [200, q ? items.filter((x) => matches(q, JSON.stringify(x))) : items]
  }
  if (method === 'POST' && id === undefined) {
    const item = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), ...body }
    store.write(name, [...items, item])
    return [201, item]
  }
  if (i === -1) return [404, { message: 'Not found.' }]
  if (method === 'GET') return [200, items[i]]
  if (method === 'DELETE') {
    store.write(name, items.filter((_, j) => j !== i))
    return [200, { ok: true }]
  }
  if (method === 'PUT' || method === 'PATCH') {
    const item = { ...(method === 'PUT' ? { id: items[i].id } : items[i]), ...body, updatedAt: new Date().toISOString() }
    items[i] = item
    store.write(name, items)
    return [200, item]
  }
  return [405, { message: 'Method not allowed.' }]
}

// ── The router ─────────────────────────────────────────────────────────────────

function route(method, parts, query, body) {
  const [name, id] = parts
  const one = (list) => {
    const item = list.find((x) => x.id === id)
    return item ? [200, item] : [404, { message: 'Not found.' }]
  }
  const read = method === 'GET'
  const page = Math.max(1, Number(query.get('page')) || 1)
  const q = query.get('q')

  if (read && name === 'rates') {
    const base = (query.get('base') ?? 'EUR').toUpperCase()
    if (!PER_EUR[base]) return [400, { message: `Unknown currency: ${base}.` }]
    const rates = Object.fromEntries(Object.entries(PER_EUR).filter(([c]) => c !== base).map(([c, v]) => [c, +(v / PER_EUR[base]).toFixed(4)]))
    return [200, { base, date: isoDate(new Date()), rates }]
  }
  if (read && name === 'apod') {
    const data = apod(query.get('date') ?? isoDate(new Date()))
    return data ? [200, data] : [400, { message: 'Use a date like 2025-03-01, not in the future.' }]
  }
  if (read && name === 'movies') return id ? one(MOVIES) : [200, pageOf(MOVIES.filter((m) => matches(q, m.title, m.overview)), page)]
  if (read && name === 'books') return id ? one(BOOKS) : [200, { results: BOOKS.filter((b) => matches(q, b.title, b.author, b.genre)) }]
  if (read && name === 'characters') {
    if (id) return one(CHARACTERS)
    const list = CHARACTERS.filter((c) => matches(q, c.name) && (!query.get('species') || c.species === query.get('species')) && (!query.get('status') || c.status === query.get('status')))
    return [200, { ...pageOf(list, page), species: SPECIES }]
  }
  if (read && name === 'memes') return [200, { results: MEMES }]
  if (read && name === 'weather') {
    const data = weather(query.get('city'))
    return data ? [200, data] : [404, { message: `City not found. Try: ${Object.keys(CITIES).join(', ')}.` }]
  }
  if (read && name === 'meals') return id ? one(MEALS) : [200, { results: MEALS.filter((m) => matches(q, m.name, m.category, m.area)) }]
  if (!name) return [404, { message: 'Not found.' }]
  return collection(method, name, id, body, query)
}

export async function fakeFetch(input, options = {}) {
  const url = new URL(String(input), 'http://fake.local')
  const method = (options.method ?? 'GET').toUpperCase()
  const [min, max] = settings.latency
  await wait(min + Math.random() * (max - min))
  if (Math.random() < settings.failRate) return json(503, { message: 'The server is not responding. Please try again.' })
  const parts = url.pathname.replace(/^\/api\/?/, '').split('/').filter(Boolean).map(decodeURIComponent)
  let body = {}
  try {
    body = options.body ? JSON.parse(options.body) : {}
  } catch {
    return json(400, { message: 'The request body is not valid JSON.' })
  }
  return json(...route(method, parts, url.searchParams, body))
}

const json = (status, data) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } })

export const fakeApi = {
  config: (next) => Object.assign(settings, next),
  seed: (name, items) => {
    seeds[name] = items
  },
  reset: () => {
    try {
      Object.keys(localStorage).filter((k) => k.startsWith('fakeApi:')).forEach((k) => localStorage.removeItem(k))
    } catch {
      // nothing to forget
    }
  },
}

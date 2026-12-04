// Made-up users for the table. A tiny seeded random generator gives the same list on every load.
const FIRST = ['Aria', 'Brom', 'Cleo', 'Dax', 'Elowen', 'Fennick', 'Garrick', 'Hana', 'Isolde', 'Jory', 'Kestrel', 'Lumi', 'Mara', 'Nilo', 'Orla', 'Pip', 'Quill', 'Rowan', 'Sana', 'Tilda']
const LAST = ['Mossglen', 'Ashdown', 'Thistle', 'Emberfall', 'Brightwater', 'Dune', 'Stoneheart', 'Wispwood', 'Cinder', 'Windfall', 'Dusk', 'Frostbloom', 'Harrow', 'Vale', 'Finch', 'Okafor', 'Lindqvist', 'Arai', 'Brandt', 'Kovac']

export const ROLES = ['admin', 'editor', 'viewer']
export const STATUSES = ['active', 'invited', 'suspended']

const makeRandom = (seed) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296
  return seed / 4294967296
}

export const makeUsers = (count) => {
  const random = makeRandom(7)
  const pick = (list) => list[Math.floor(random() * list.length)]
  return Array.from({ length: count }, (_, i) => {
    const first = pick(FIRST)
    const last = pick(LAST)
    const day = new Date(Date.UTC(2024, 0, 1) + Math.floor(random() * 700) * 86400000)
    return {
      id: i + 1,
      name: `${first} ${last}`,
      email: `${first}.${last}${i + 1}@example.com`.toLowerCase(),
      role: random() < 0.05 ? 'admin' : random() < 0.4 ? 'editor' : 'viewer',
      status: random() < 0.7 ? 'active' : random() < 0.6 ? 'invited' : 'suspended',
      joined: day.toISOString().slice(0, 10),
    }
  })
}

export const USERS = makeUsers(3000)

// Five board games (made up for this lesson) to review, and a few reviews so that the lists are not empty at the start.
export const ITEMS = [
  { id: 'lantern-race', name: 'Lantern Race', blurb: 'Carry your paper lantern across the night market before the candle burns out.' },
  { id: 'moss-and-stone', name: 'Moss & Stone', blurb: 'A quiet game of building a garden wall, one tile at a time.' },
  { id: 'tiny-tides', name: 'Tiny Tides', blurb: 'Ride the tide, collect shells, and try not to get your feet wet.' },
  { id: 'cloud-bakery', name: 'Cloud Bakery', blurb: 'Bake cakes that float. Deliver them before they drift away.' },
  { id: 'night-orchestra', name: 'Night Orchestra', blurb: 'Every player is an instrument, and nobody may speak.' },
]

export const SEED_REVIEWS = [
  { id: 's1', itemId: 'lantern-race', author: 'Mira', stars: 5, text: 'Tense and very funny. We played three rounds in a row.', helpful: 4 },
  { id: 's2', itemId: 'lantern-race', author: 'Ben', stars: 4, text: 'Great with four players, a bit long with two.', helpful: 1 },
  { id: 's3', itemId: 'moss-and-stone', author: 'Lena', stars: 3, text: 'Calm and pretty, but there is not much to decide.', helpful: 2 },
  { id: 's4', itemId: 'tiny-tides', author: 'Omar', stars: 5, text: 'My favorite of the year.', helpful: 3 },
  { id: 's5', itemId: 'tiny-tides', author: 'Mira', stars: 4, text: 'Easy to learn, kids love the shells.', helpful: 0 },
  { id: 's6', itemId: 'cloud-bakery', author: 'Ben', stars: 2, text: 'The idea is lovely, the rules are fiddly.', helpful: 1 },
]

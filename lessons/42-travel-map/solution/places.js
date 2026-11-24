// The places of the bucket list: { id, name, x, y, status, note, photo }.
// x and y are map units (see world.js), status is 'been' (been there) or 'want' (want to go),
// photo is a small JPEG as a data URL, or null.

export const STATUSES = ['been', 'want']

export const localeOf = (lang) => (lang === 'hu' ? 'hu-HU' : 'en-GB')

// Sample names and notes are bilingual ({ en, hu }) until the user edits them; the user's own text is a plain string.
export const localize = (value, lang) =>
  value && typeof value === 'object' ? (value[lang] ?? value.en ?? '') : (value ?? '')

export const createId = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`

const isNumber = (n) => typeof n === 'number' && Number.isFinite(n)

// What comes back from localStorage is checked before the app trusts it.
export const isPlaceList = (value) =>
  Array.isArray(value) &&
  value.every((p) => p && typeof p.id === 'string' && isNumber(p.x) && isNumber(p.y) && STATUSES.includes(p.status))

// The same place twice: the same name (in any letter case) almost on the same spot.
export const isSamePlace = (a, b, lang) =>
  localize(a.name, lang).trim().toLowerCase() === localize(b.name, lang).trim().toLowerCase() &&
  Math.hypot(a.x - b.x, a.y - b.y) < 10

export const samplePlaces = () => {
  const place = (name, x, y, status, note) => ({ id: createId(), name, x, y, status, note, photo: null })
  return [
    place({ en: 'Plumage Point', hu: 'Tollazat-fok' }, 170, 140, 'been', {
      en: 'Watched the lighthouse send its colours out at dusk.',
      hu: 'Alkonyatkor néztük, ahogy a világítótorony szétküldi a színeit.',
    }),
    place({ en: 'Sky Harbour', hu: 'Égi kikötő' }, 452, 88, 'want', {
      en: 'Ride a cloudwhale ferry to the Upper Isles.',
      hu: 'Felhőbálna-komppal a Felső-szigetekre.',
    }),
    place({ en: 'Violet Vale', hu: 'Ibolya-völgy' }, 752, 158, 'want', {
      en: 'Hear the glowmoths’ night choir.',
      hu: 'Meghallgatni a fénymolyok éjszakai kórusát.',
    }),
    place({ en: 'Marigold Market', hu: 'Körömvirág-piac' }, 325, 340, 'been', {
      en: 'Bought a jar of bottled sunset. Worth every coin.',
      hu: 'Vettem egy üveg palackozott naplementét. Minden fillért megért.',
    }),
    place({ en: 'Tangerine Terraces', hu: 'Mandarin-teraszok' }, 548, 322, 'been', {
      en: 'Tea on the top terrace, above the clouds.',
      hu: 'Tea a legfelső teraszon, a felhők fölött.',
    }),
    place({ en: 'Cobalt Cliffs', hu: 'Kobalt-sziklák' }, 832, 338, 'want', {
      en: 'The bluest view in all the isles, they say.',
      hu: 'Azt mondják, innen a legkékebb a kilátás a szigeteken.',
    }),
    place({ en: 'Lemon Lagoon', hu: 'Citrom-lagúna' }, 152, 452, 'been', {
      en: 'Cheered at the regatta from a lemon-yellow boat.',
      hu: 'Citromsárga csónakból szurkoltam a regattán.',
    }),
    place({ en: 'Crayon Caverns', hu: 'Zsírkréta-barlangok' }, 372, 556, 'want', {
      en: 'Walls that change colour as you walk past.',
      hu: 'Falak, amelyek színt váltanak, ahogy elsétálsz mellettük.',
    }),
    place({ en: 'Rosepetal Reef', hu: 'Rózsaszirom-zátony' }, 866, 548, 'want', {
      en: 'Snorkel through the pink clouds at sunrise.',
      hu: 'Búvárkodás a rózsaszín felhők között napfelkeltekor.',
    }),
    place({ en: 'Indigo Deeps', hu: 'Indigó-mélység' }, 505, 668, 'want', {
      en: 'Dive below the cloud sea, where the old whales sing.',
      hu: 'Lemerülni a felhőtenger alá, ahol az öreg bálnák énekelnek.',
    }),
  ]
}

// The catalogue of the pretend photo service: 10 scenes × 5 color moods = 50 pictures.
// Every picture has an id like "sea-amber", a made-up photographer, a description in both
// languages and search words in both languages. The pictures themselves are drawn in scenes.js.
import { MOOD_COLORS } from './scenes.js'

const SCENES = [
  {
    key: 'sea',
    size: [1200, 800],
    author: 'Mira Solé',
    title: { en: 'Calm sea', hu: 'Csendes tenger' },
    tags: 'sea ocean water waves beach boat summer nature travel tenger óceán víz hullám part strand hajó nyár természet utazás',
  },
  {
    key: 'mountains',
    size: [1200, 800],
    author: 'Tomi Kertész',
    title: { en: 'Snowy mountains', hu: 'Havas hegyek' },
    tags: 'mountain mountains peak snow hiking winter nature travel hegy hegyek csúcs hó túra tél természet utazás',
  },
  {
    key: 'forest',
    size: [960, 1200],
    author: 'Ada Lind',
    title: { en: 'Misty pine forest', hu: 'Ködös fenyőerdő' },
    tags: 'forest trees woods pine mist nature erdő fák fenyő köd természet',
  },
  {
    key: 'desert',
    size: [1200, 800],
    author: 'Noel Park',
    title: { en: 'Desert dunes', hu: 'Sivatagi dűnék' },
    tags: 'desert sand dunes sun hot birds travel nature sivatag homok dűne nap forróság madár utazás természet',
  },
  {
    key: 'city',
    size: [1200, 800],
    author: 'Zsófi Bárány',
    title: { en: 'City skyline', hu: 'Városi látkép' },
    tags: 'city buildings skyline street urban lights windows travel város épületek házak látkép utca fények ablakok utazás',
  },
  {
    key: 'flowers',
    size: [1000, 1000],
    author: 'Bence Varga',
    title: { en: 'Garden flowers', hu: 'Kerti virágok' },
    tags: 'flowers flower garden spring bloom petals nature virág virágok kert tavasz virágzás szirom természet',
  },
  {
    key: 'fields',
    size: [1200, 800],
    author: 'Lina Hart',
    title: { en: 'Rolling fields', hu: 'Dombos mezők' },
    tags: 'fields countryside hills meadow tree farm nature mező rét vidék domb dombok fa tanya természet',
  },
  {
    key: 'space',
    size: [1000, 1000],
    author: 'Kai Moreno',
    title: { en: 'Planet among the stars', hu: 'Bolygó a csillagok között' },
    tags: 'space stars planet galaxy universe night sky űr világűr csillag csillagok bolygó galaxis univerzum égbolt',
  },
  {
    key: 'coffee',
    size: [1000, 1000],
    author: 'Réka Szabó',
    title: { en: 'Coffee on the table', hu: 'Kávé az asztalon' },
    tags: 'coffee cup cafe morning table notebook cozy kávé csésze kávézó reggel asztal jegyzetfüzet otthonos',
  },
  {
    key: 'abstract',
    size: [960, 1200],
    author: 'Jun Ito',
    title: { en: 'Abstract shapes', hu: 'Absztrakt formák' },
    tags: 'abstract shapes circles geometric art minimal poster absztrakt formák körök geometrikus művészet minimál plakát',
  },
]

const MOODS = [
  { key: 'rose', tone: { en: 'soft pink tones', hu: 'lágy rózsaszín tónusok' }, tags: 'pink rose pastel soft rózsaszín pasztell lágy' },
  { key: 'sky', tone: { en: 'cool blue tones', hu: 'hűvös kék tónusok' }, tags: 'blue cool fresh day kék hűvös friss nappal' },
  {
    key: 'amber',
    tone: { en: 'warm orange tones', hu: 'meleg narancs tónusok' },
    tags: 'orange gold warm sunset narancs narancssárga arany meleg naplemente',
  },
  { key: 'mint', tone: { en: 'fresh green tones', hu: 'friss zöld tónusok' }, tags: 'green mint calm zöld menta nyugodt' },
  {
    key: 'dusk',
    tone: { en: 'deep violet tones', hu: 'mély lila tónusok' },
    tags: 'purple violet dark night evening lila ibolya sötét éjszaka este',
  },
]

// "Erdő" and "erdo" should find the same pictures: lower case, accents removed.
export const normalize = (text) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')

export const PHOTOS = SCENES.flatMap((scene) =>
  MOODS.map((mood) => ({
    id: `${scene.key}-${mood.key}`,
    scene: scene.key,
    mood: mood.key,
    width: scene.size[0],
    height: scene.size[1],
    author: scene.author,
    color: MOOD_COLORS[mood.key].layers[1], // the main color, shown while the picture loads
    description: { en: `${scene.title.en}, ${mood.tone.en}`, hu: `${scene.title.hu}, ${mood.tone.hu}` },
    words: normalize(`${scene.tags} ${mood.tags}`).split(' '),
  })),
)

// Every word of the query must match the start of a search word ("flow" finds "flowers"),
// or a search word must be the start of the query word ("virágos" finds "virág").
export const searchPhotos = (query) => {
  const words = normalize(query)
    .split(/[\s,]+/)
    .filter((w) => w.length > 1)
  if (words.length === 0) return []
  return PHOTOS.filter((photo) => words.every((w) => photo.words.some((tag) => tag.startsWith(w) || (tag.length > 2 && w.startsWith(tag)))))
}

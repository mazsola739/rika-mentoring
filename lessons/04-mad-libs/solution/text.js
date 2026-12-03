export const TEXT = {
  hu: {
    title: 'Mad Libs',
    fields: { name: 'Egy név', animal: 'Egy állat', verb: 'Egy tevékenység (pl. úszás)', place: 'Egy hely', food: 'Egy étel' },
    hint: (missing) => `Még ${missing} szó hiányzik a történethez.`,
    story: 'Történet',
    surprise: 'Meglepetés',
    copy: 'Másolás',
    copied: 'Kimásolva!',
    reset: 'Újrakezdés',
    stories: [
      {
        title: 'A nagy kaland',
        text: 'Egy napsütéses reggelen {name} útra kelt. Úticélja ez volt: {place}. Az úton egy óriási állat bukkant fel, a neve: {animal}. {name} nem szaladt el, hanem inkább ezt csinálta: {verb}, és átnyújtott egy tányér ételt: {food}. {animal} annyira szerette, hogy életre szóló barátok lettek.',
      },
      {
        title: 'A furcsa recept',
        text: 'A világ leghíresebb szakácsa, {name}, ma különleges ebédet főz. A titkos hozzávaló: {food}. A konyha helye: {place}. Amikor megérkezett a vendég, {animal}, mindenki ezt kezdte csinálni: {verb}. Az étterem azóta is zsúfolt.',
      },
      {
        title: 'Rendkívüli hír',
        text: 'Rendkívüli hír innen: {place}! {name} szerint egy {animal} ellopta az ebédjét, ez volt: {food}. A szemtanúk szerint a tettes közben ezt csinálta: {verb}. A rendőrség nyomoz.',
      },
    ],
  },
  en: {
    title: 'Mad Libs',
    fields: { name: 'A name', animal: 'An animal', verb: 'A verb ending in -ing', place: 'A place', food: 'A food' },
    hint: (missing) => `${missing} more ${missing === 1 ? 'word' : 'words'} to go before the story appears.`,
    story: 'Story',
    surprise: 'Surprise me',
    copy: 'Copy',
    copied: 'Copied!',
    reset: 'Start over',
    stories: [
      {
        title: 'The Big Adventure',
        text: 'One sunny morning, {name} set off for {place}. On the way a giant {animal} appeared. Instead of running away, {name} started {verb} and handed over a plate of {food}. The {animal} loved it, and they were best friends ever after.',
      },
      {
        title: 'The Strange Recipe',
        text: 'The most famous chef in the world, {name}, is cooking a special lunch in {place} today. The secret ingredient is {food}. When the guest arrived, a {animal}, everybody started {verb}. The restaurant has been full ever since.',
      },
      {
        title: 'Breaking News',
        text: 'Breaking news from {place}! {name} says a {animal} stole their lunch: {food}. Witnesses say the thief was {verb} the whole time. The police are investigating.',
      },
    ],
  },
}

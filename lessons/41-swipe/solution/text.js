export const TEXT = {
  en: {
    // The deck and the buttons
    no: 'No',
    yes: 'Yes',
    undo: 'Undo',
    noStamp: 'No',
    yesStamp: 'Yes',
    deckLabel: 'Show cards',
    rating: (value) => `Rating: ${value} out of 10`,
    hint: 'Drag the card left or right, use the buttons, or press ← and →.',
    progress: (seen, total) => `${seen} of ${total} seen`,
    yesMsg: (name) => `Yes to ${name}.`,
    noMsg: (name) => `No to ${name}.`,
    undoneMsg: (name) => `${name} is back on top.`,

    // Loading, errors and the end of the deck
    loading: 'Loading shows…',
    errorTitle: 'The shows did not load',
    errorText: 'The TV API did not answer. Please try again.',
    retry: 'Try again',
    doneTitle: 'That’s every show!',
    doneText: (n) => (n === 1 ? 'You said yes to 1 show.' : `You said yes to ${n} shows.`),
    genreDone: 'No more shows in this genre.',
    showAll: 'Show all genres',
    startOver: 'Start over',
    startOverConfirm: 'Clear your choices and start the deck again?',

    // Filter
    genre: 'Genre',
    allGenres: 'All genres',

    // Liked shows
    liked: 'Liked shows',
    noLikes: 'The shows you say yes to appear here.',
    removeLike: (name) => `Remove ${name} from liked shows`,

    // The shared room
    roomTitle: 'Swipe together',
    roomIntro:
      'Pick a show with a friend: you both join the same room, here and in a second tab of this browser. When you both say yes to a show, it’s a match.',
    yourName: 'Your name',
    roomCode: 'Room code',
    join: 'Join the room',
    nameMissing: 'Type your name.',
    codeInvalid: 'The room code is 3 to 12 letters or digits.',
    roomFull: (code) => `Room ${code} already has two people. Choose another code.`,
    room: 'Room',
    you: (name) => `You: ${name}`,
    waiting: (code) => `Waiting for a friend. Open this page in another tab and join room ${code} there.`,
    openTab: 'Open a second tab',
    partnerHere: (name, n) => `${name} is here and said yes to ${n === 1 ? '1 show' : `${n} shows`} so far.`,
    matches: 'Matches',
    noMatches: 'No match yet. Keep swiping!',
    leaveRoom: 'Leave the room',
    roomNote: 'The room connects the tabs of this browser. A real app would connect two phones through its server.',
    noChannel: 'This browser cannot connect its tabs, so rooms do not work here.',

    // The match banner
    matchTitle: 'It’s a match!',
    matchText: (partner, show) => `You and ${partner} both said yes to ${show}.`,
    keepSwiping: 'Keep swiping',

    credit: 'The shows and posters are made up for this lesson and come from its own API, running in your browser.',
  },
  hu: {
    no: 'Nem',
    yes: 'Igen',
    undo: 'Visszavonás',
    noStamp: 'Nem',
    yesStamp: 'Igen',
    deckLabel: 'Sorozatkártyák',
    rating: (value) => `Értékelés: ${value} / 10`,
    hint: 'Húzd a kártyát balra vagy jobbra, használd a gombokat, vagy nyomd meg a ← és a → billentyűt.',
    progress: (seen, total) => `${seen} / ${total} sorozat eldöntve`,
    yesMsg: (name) => `Igen: ${name}.`,
    noMsg: (name) => `Nem: ${name}.`,
    undoneMsg: (name) => `${name} visszakerült a pakli tetejére.`,

    loading: 'Sorozatok betöltése…',
    errorTitle: 'Nem jöttek meg a sorozatok',
    errorText: 'A sorozat-API nem válaszolt. Próbáld újra!',
    retry: 'Újrapróbálás',
    doneTitle: 'Ez volt az összes sorozat!',
    doneText: (n) => `${n} sorozatra mondtál igent.`,
    genreDone: 'Ebben a műfajban nincs több sorozat.',
    showAll: 'Minden műfaj mutatása',
    startOver: 'Újrakezdés',
    startOverConfirm: 'Törlöd a döntéseidet, és elölről kezded a paklit?',

    genre: 'Műfaj',
    allGenres: 'Minden műfaj',

    liked: 'Kedvelt sorozatok',
    noLikes: 'Itt jelennek meg a sorozatok, amelyekre igent mondasz.',
    removeLike: (name) => `${name} törlése a kedvelt sorozatok közül`,

    roomTitle: 'Válasszatok együtt',
    roomIntro:
      'Válassz sorozatot egy barátoddal: mindketten beléptek ugyanabba a szobába, itt és a böngésző egy másik lapján. Ha mindketten igent mondtok egy sorozatra, az közös találat.',
    yourName: 'A neved',
    roomCode: 'Szobakód',
    join: 'Belépés a szobába',
    nameMissing: 'Írd be a neved.',
    codeInvalid: 'A szobakód 3–12 betű vagy számjegy.',
    roomFull: (code) => `Ebben a szobában (${code}) már ketten vannak. Válassz másik kódot.`,
    room: 'Szoba',
    you: (name) => `Te: ${name}`,
    waiting: (code) =>
      `Várakozás a barátodra. Nyisd meg ezt az oldalt egy másik lapon, és ott is lépj be a szobába ezzel a kóddal: ${code}.`,
    openTab: 'Második lap megnyitása',
    partnerHere: (name, n) => `${name} belépett, és eddig ${n} sorozatra mondott igent.`,
    matches: 'Közös találatok',
    noMatches: 'Még nincs közös találat. Lapozz tovább!',
    leaveRoom: 'Kilépés a szobából',
    roomNote: 'A szoba ennek a böngészőnek a lapjait köti össze. Egy igazi app a szerverén keresztül kötne össze két telefont.',
    noChannel: 'Ez a böngésző nem tudja összekötni a lapjait, ezért itt nem működnek a szobák.',

    matchTitle: 'Közös találat!',
    matchText: (partner, show) => `${partner} is igent mondott erre: ${show}.`,
    keepSwiping: 'Folytatom',

    credit: 'A sorozatok és a plakátok kitaláltak; a lecke saját API-ja szolgálja ki őket, itt, a böngésződben.',
  },
}

// The API's genre names are English; these are the Hungarian labels.
const GENRES_HU = {
  Action: 'Akció',
  Adventure: 'Kaland',
  Anime: 'Anime',
  Children: 'Gyerek',
  Comedy: 'Vígjáték',
  Crime: 'Krimi',
  DIY: 'Barkács',
  Drama: 'Dráma',
  Espionage: 'Kém',
  Family: 'Családi',
  Fantasy: 'Fantasy',
  Food: 'Gasztro',
  History: 'Történelmi',
  Horror: 'Horror',
  Legal: 'Jogi',
  Medical: 'Orvosi',
  Music: 'Zenés',
  Mystery: 'Rejtély',
  Nature: 'Természet',
  Romance: 'Romantikus',
  'Science-Fiction': 'Sci-fi',
  Sports: 'Sport',
  Supernatural: 'Természetfeletti',
  Thriller: 'Thriller',
  Travel: 'Utazás',
  War: 'Háborús',
  Western: 'Western',
}

export const genreLabel = (genre, lang) => (lang === 'hu' ? (GENRES_HU[genre] ?? genre) : genre)

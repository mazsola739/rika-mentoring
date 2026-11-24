// Texts can be plain strings (what the visitor typed) or { en, hu } pairs (the sample board).
export const inLang = (value, lang) => (typeof value === 'string' ? value : (value?.[lang] ?? ''))

const enNumber = new Intl.NumberFormat('en-GB')
const huNumber = new Intl.NumberFormat('hu-HU')

export const TEXT = {
  en: {
    // boards
    boards: 'Boards',
    untitled: (n) => `Board ${n}`,
    newBoard: '+ New board',
    boardName: 'Board name',
    deleteBoard: 'Delete board',
    confirmDelete: (name) => `Delete “${name}” with all its items?`,
    yes: 'Yes, delete',
    no: 'Cancel',
    lastBoard: 'You need at least one board.',
    storageFull: 'Storage is full, so the last change could not be saved. Remove some uploaded pictures to free up space.',

    // the board and its items
    item: 'board item',
    note: 'Note',
    tile: 'Color tile',
    colorTile: (name) => `Color tile: ${name}`,
    picture: 'Picture',
    upload: 'Uploaded picture',
    credit: (name) => `Picture by ${name}`,
    notePlaceholder: 'Write something…',
    newNote: 'New idea',
    resize: 'Resize',
    emptyBoard: 'This board is empty. Write a note, upload a picture or find one below, then drag things where you like.',
    help: 'Arrow keys move the item (Shift for bigger steps), + and − resize it, Delete removes it, Enter edits a note.',
    tip: 'Drag items to move them, pull the round corner handle to resize, select a picture to see its colors. Everything is saved in this browser.',

    // selection toolbar
    selected: 'Selected',
    noteColor: 'Note color',
    tileColor: 'Tile color',
    colorName: (name) => `Color: ${name}`,
    edit: 'Edit text',
    done: 'Done',
    front: 'Bring to front',
    remove: 'Delete',
    paletteTitle: 'Colors in this picture',
    paletteLoading: 'Reading the colors…',
    paletteFailed: 'The colors could not be read.',
    pinPalette: 'Pin palette under the picture',

    // adding by hand
    add: 'Add to the board',
    addNote: 'Add note',
    uploadImages: 'Upload pictures',
    uploading: 'Preparing pictures…',
    notImage: (n) => (n === 1 ? '1 file skipped: not a picture.' : `${n} files skipped: not pictures.`),
    uploadFailed: 'A picture could not be read.',
    tiles: 'Color tiles',
    addTile: (name) => `Add color tile: ${name}`,

    // picture search
    searchTitle: 'Find pictures',
    searchNote: 'From the lesson’s own picture service: every picture is drawn in code.',
    searchLabel: 'Search for',
    searchPlaceholder: 'sea, flowers, blue…',
    searchButton: 'Search',
    ideas: 'Ideas',
    ideaWords: ['sea', 'mountains', 'flowers', 'city', 'space', 'coffee', 'pink'],
    searching: 'Searching…',
    found: (n, query) => (n === 1 ? `1 picture for “${query}”.` : `${n} pictures for “${query}”.`),
    noResults: (query) => `No pictures for “${query}”. Try sea, forest or blue.`,
    rateLimited: (s) => `Too many searches in a short time. Try again in ${s} seconds.`,
    searchFailed: 'The picture service did not answer.',
    retry: 'Try again',
    addPicture: (alt, name) => `Add to the board: ${alt} (picture by ${name})`,
    pictureAdded: (alt) => `Added to the board: ${alt}.`,
    morePictures: 'More pictures',

    // share link
    share: 'Share link',
    shareTitle: 'Share this board',
    shareExplain:
      'The whole board travels inside the link, after the # sign. No server stores it: the part after # is never even sent to one.',
    makingLink: 'Making the link…',
    shareLinkLabel: 'Link to this board',
    copy: 'Copy link',
    copied: 'Link copied.',
    copyFailed: 'The browser did not allow copying. The link is selected: press Ctrl+C (⌘+C on a Mac).',
    openInNewTab: 'Try it in a new tab',
    newTab: 'opens in a new tab',
    linkLength: (n, max) => `${enNumber.format(n)} of about ${enNumber.format(max)} characters`,
    linkFits: 'Short enough to send anywhere.',
    linkTooLong:
      'Long link. Browsers open it, but chat apps, e-mail programs and QR codes may cut links over about 2,000 characters. Fewer notes make it shorter.',
    leftOut: (n) =>
      n === 1
        ? '1 uploaded picture stays out of the link: a photo alone would be tens of thousands of characters.'
        : `${n} uploaded pictures stay out of the link: a photo alone would be tens of thousands of characters.`,
    close: 'Close',
    sharedLoading: 'Opening the shared board…',
    sharedName: 'Shared board',
    sharedReady: (name, n) => `Someone shared a board with you: “${name}” (${n === 1 ? '1 item' : `${n} items`}).`,
    sharedAccept: 'Add to my boards',
    sharedDismiss: 'Not now',
    sharedBroken: 'This share link is damaged or incomplete, so the board could not be opened.',
    ok: 'OK',

    // PNG export
    exportPng: 'Save as PNG',
    exporting: 'Drawing the picture…',
    exported: (file) => `Saved: ${file}`,
    exportFailed: 'The picture could not be made.',
  },
  hu: {
    // táblák
    boards: 'Táblák',
    untitled: (n) => `${n}. tábla`,
    newBoard: '+ Új tábla',
    boardName: 'A tábla neve',
    deleteBoard: 'Tábla törlése',
    confirmDelete: (name) => `Törlöd ezt a táblát az összes elemével együtt: „${name}”?`,
    yes: 'Igen, törlöm',
    no: 'Mégse',
    lastBoard: 'Legalább egy táblának maradnia kell.',
    storageFull: 'Megtelt a tárhely, ezért az utolsó változást nem sikerült menteni. Törölj néhány feltöltött képet, hogy legyen hely.',

    // a tábla és az elemei
    item: 'táblaelem',
    note: 'Jegyzet',
    tile: 'Színfolt',
    colorTile: (name) => `Színfolt: ${name}`,
    picture: 'Kép',
    upload: 'Feltöltött kép',
    credit: (name) => `Fotó: ${name}`,
    notePlaceholder: 'Írj ide valamit…',
    newNote: 'Új ötlet',
    resize: 'Átméretezés',
    emptyBoard: 'Ez a tábla még üres. Írj jegyzetet, tölts fel képet, vagy keress egyet lent, aztán húzd őket oda, ahová szeretnéd.',
    help: 'A nyilakkal mozgathatod az elemet (Shifttel nagyobbat lép), a + és − gombbal átméretezheted, a Delete törli, az Enter szerkeszti a jegyzetet.',
    tip: 'Húzással mozgathatod az elemeket, a kerek sarokfogóval átméretezheted őket, egy képre kattintva látod a színeit. Minden ebben a böngészőben mentődik.',

    // kijelölés
    selected: 'Kijelölve',
    noteColor: 'A jegyzet színe',
    tileColor: 'A színfolt színe',
    colorName: (name) => `Szín: ${name}`,
    edit: 'Szöveg szerkesztése',
    done: 'Kész',
    front: 'Előrehozás',
    remove: 'Törlés',
    paletteTitle: 'A kép színei',
    paletteLoading: 'Színek kiolvasása…',
    paletteFailed: 'Nem sikerült kiolvasni a színeket.',
    pinPalette: 'Paletta kitűzése a kép alá',

    // hozzáadás kézzel
    add: 'Hozzáadás a táblához',
    addNote: 'Jegyzet hozzáadása',
    uploadImages: 'Képek feltöltése',
    uploading: 'Képek előkészítése…',
    notImage: (n) => `${n} fájl kihagyva: nem kép.`,
    uploadFailed: 'Egy képet nem sikerült beolvasni.',
    tiles: 'Színfoltok',
    addTile: (name) => `Színfolt hozzáadása: ${name}`,

    // képkeresés
    searchTitle: 'Képkeresés',
    searchNote: 'A lecke saját képszolgáltatásából: minden képet kód rajzol.',
    searchLabel: 'Mit keresel?',
    searchPlaceholder: 'tenger, virág, kék…',
    searchButton: 'Keresés',
    ideas: 'Ötletek',
    ideaWords: ['tenger', 'hegyek', 'virágok', 'város', 'űr', 'kávé', 'rózsaszín'],
    searching: 'Keresés…',
    found: (n, query) => `${n} kép erre: „${query}”.`,
    noResults: (query) => `Erre nincs kép: „${query}”. Próbáld ezekkel: tenger, erdő vagy kék.`,
    rateLimited: (s) => `Túl sok keresés rövid idő alatt. Próbáld újra ${s} másodperc múlva.`,
    searchFailed: 'A képszolgáltatás nem válaszolt.',
    retry: 'Újra',
    addPicture: (alt, name) => `Hozzáadás a táblához: ${alt} (fotó: ${name})`,
    pictureAdded: (alt) => `Felkerült a táblára: ${alt}.`,
    morePictures: 'További képek',

    // megosztás
    share: 'Megosztási link',
    shareTitle: 'A tábla megosztása',
    shareExplain:
      'Az egész tábla magában a linkben utazik, a # jel után. Szerver nem tárolja: a # utáni részt a böngésző el sem küldi a szervernek.',
    makingLink: 'A link készül…',
    shareLinkLabel: 'Link a táblához',
    copy: 'Link másolása',
    copied: 'A link a vágólapra került.',
    copyFailed: 'A böngésző nem engedte a másolást. A link ki van jelölve: nyomd meg a Ctrl+C-t (Macen a ⌘+C-t).',
    openInNewTab: 'Kipróbálom új lapon',
    newTab: 'új lapon nyílik meg',
    linkLength: (n, max) => `${huNumber.format(n)} karakter a nagyjából ${huNumber.format(max)}-ből`,
    linkFits: 'Elég rövid ahhoz, hogy bárhová elküldd.',
    linkTooLong:
      'Hosszú link. A böngészők megnyitják, de a csevegőappok, a levelezőprogramok és a QR-kódok a kb. 2000 karakternél hosszabb linkeket levághatják. Kevesebb jegyzettel rövidebb lesz.',
    leftOut: (n) => `${n} feltöltött kép kimarad a linkből: egyetlen fotó is több tízezer karakter lenne.`,
    close: 'Bezárás',
    sharedLoading: 'A megosztott tábla megnyitása…',
    sharedName: 'Megosztott tábla',
    sharedReady: (name, n) => `Valaki megosztott veled egy táblát: „${name}” (${n} elem).`,
    sharedAccept: 'Hozzáadom a tábláimhoz',
    sharedDismiss: 'Most nem',
    sharedBroken: 'Ez a megosztási link sérült vagy hiányos, ezért a táblát nem sikerült megnyitni.',
    ok: 'Rendben',

    // PNG-mentés
    exportPng: 'Mentés PNG-képként',
    exporting: 'A kép készül…',
    exported: (file) => `Elmentve: ${file}`,
    exportFailed: 'Nem sikerült elkészíteni a képet.',
  },
}

# Mit építünk?

Egy szójáték: beírsz egy nevet, egy állatot, egy tevékenységet és még néhány szót, az oldal pedig vicces történetet ír
belőlük. Jó terep az űrlapmezők gyakorlására, és megtanulod, hogyan áll össze egy szöveg
darabokból: szövegsablonok, a szöveg részeinek cseréje, és az, hogy valamit csak akkor mutassunk, ha egy feltétel teljesül.

:::levels
- Öt mező, amely kitölt egy történetet; a történet akkor jelenik meg, ha mind ki van töltve. | kb. 1,5 óra
- Több történet közül lehet választani, és van „Meglepetés” gomb. | kb. 1 óra
- A beírt szavak kiemelve látszanak a történetben, és ki lehet másolni. | kb. 1 óra
:::

**Mielőtt nekikezdesz, kell:** az Alapok. Jól jön, de nem feltétel, ha ismered a komponenseket, a propokat, az állapotot
és a vezérelt mezőket.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 04-mad-libs/start https://github.com/mazsola739/rika-mentoring.git mad-libs
cd mad-libs
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `mad-libs` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldalon a „Mad Libs” cím látszik. Az `src/App.css` kész, és a lenti kódban használt osztályneveket stílusozza (`ml`,
`ml__field`, `ml__story`, …).
:::

### A mezők

A szavak, amelyeket a játékos beír, adatok, ezért egyszer, egy listában írjuk le őket, és abból építjük a mezőket. Hozd létre
a `src/fields.js` fájlt:

```js file=src/fields.js mark=1-7
export const FIELDS = [
  { key: 'name', label: 'Egy név' },
  { key: 'animal', label: 'Egy állat' },
  { key: 'verb', label: 'Egy tevékenység (pl. úszás)' },
  { key: 'place', label: 'Egy hely' },
  { key: 'food', label: 'Egy étel' },
]
```

Minden elem egy [[objektum]] egy `key`-vel (a név, amelyet a kódban használunk) és egy `label`-lel (amit a játékos olvas). Ha később
hatodik szót is akarsz, egy sort adsz ide. Minden mező egyformán néz ki, ezért komponens. Hozd létre a
`src/components/Field.jsx` fájlt:

```jsx file=src/components/Field.jsx mark=1-8,10
function Field({ label, value, onChange }) {
  return (
    <label className="ml__field">
      {label}
      <input type="text" value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  )
}

export default Field
```

A `Field` [[propokat|props]] kap: ezeket az értékeket a szülő írja a címkéjére (`label`, `value`, `onChange`).
[[Vezérelt|controlled]] mező: csak a kapott értéket mutatja, és minden leütött betű az `onChange`-en megy ki, egy
függvényen, amelyet a React minden változásnál meghív. Sima szöveget adunk fel (`event.target.value`), így a szülőnek nem kell tudnia az eseményekről. Az `App` pedig az
összes szót egyetlen állapotobjektumban tartja:

```jsx file=src/App.jsx mark=1,3-4,6,9,11,16-25
import { useState } from 'react'
import './App.css'
import Field from './components/Field.jsx'
import { FIELDS } from './fields.js'

const EMPTY = Object.fromEntries(FIELDS.map((field) => [field.key, '']))

function App() {
  const [words, setWords] = useState(EMPTY)

  const setWord = (key, value) => setWords({ ...words, [key]: value })

  return (
    <main className="ml">
      <h1 className="ml__title">Mad Libs</h1>
      <form className="ml__form" onSubmit={(event) => event.preventDefault()}>
        {FIELDS.map((field) => (
          <Field
            key={field.key}
            label={field.label}
            value={words[field.key]}
            onChange={(value) => setWord(field.key, value)}
          />
        ))}
      </form>
    </main>
  )
}

export default App
```

A `FIELDS.map(…)` minden elemből `[key, '']` párt csinál, az `Object.fromEntries` pedig ezekből építi a `{ name: '', animal: '', … }`
objektumot: ez az üres kezdőállapot. Az [[állapot|state]] egy érték, amelyet a React megjegyez a komponensnek: a
`useState(EMPTY)` visszaadja a jelenlegi értéket (`words`) és a függvényt, amely megváltoztatja (`setWords`), mire a
React újrarajzol. A `setWord` az objektum másolatát készíti el (a három pont, `...words`, átmásolja a régi értékeket),
egy lecserélt szóval, mert a React csak az új objektumot veszi észre. A JSX-ben a `map` elemenként egy `Field`-et
csinál, és mindegyiknek kell egy `key`, egyedi név, amelyből a React megkülönbözteti őket. Az ++Enter++
egy űrlapban elküldené azt, és újratöltené az oldalt, ezért az `event.preventDefault()` ezt megakadályozza.

:::check Ellenőrzés
Öt mező jelenik meg. Mindegyikbe lehet írni, és a szöveg ott marad: minden mezőt a `words` táplál.
:::

:::mistake Gyakori hiba
A `setWords({ [key]: value })` írása a `...words` rész nélkül. Ekkor az objektumban csak az utoljára beírt mező marad, a másik
négy eltűnik. Mindig másold előbb a régi objektum többi részét.
:::

### A történet, sablonból

A történet lyukas szöveg. A JavaScriptnek erre van [[template literal|sablonszöveg]]e: visszaidézőjelek (`` ` ``) között lévő szöveg,
amelybe a `${…}` bármilyen értéket beletesz. Hozd létre a `src/story.js` fájlt:

```js file=src/story.js mark=1-3
export function makeStory(words) {
  return `Egy napsütéses reggelen ${words.name} útra kelt. Úticélja ez volt: ${words.place}. Az úton egy óriási állat bukkant fel, a neve: ${words.animal}. ${words.name} nem szaladt el, hanem inkább ezt csinálta: ${words.verb}, és átnyújtott egy tányér ételt: ${words.food}. ${words.animal} annyira szerette, hogy életre szóló barátok lettek.`
}
```

Mutasd az űrlap alatt. Az üres lyukakkal a történet így hangzana: „Úticélja ez volt: . Az úton”, ezért csak akkor jelenhet meg, ha
minden mező ki van töltve. Ha különböző helyzetekben különböző dolgot mutatunk, az a [[feltételes megjelenítés|conditional rendering]]: a
JSX-ben feltételes kifejezést használunk, `feltétel ? ez : az` alakban:

```jsx file=src/App.jsx mark=2,5,8-12
import { FIELDS } from './fields.js'
import { makeStory } from './story.js'

// …az App-ban, a return fölött:
const missing = FIELDS.filter((field) => words[field.key].trim() === '').length

// …a JSX-ben, az űrlap alatt:
{missing === 0 ? (
  <p className="ml__story">{makeStory(words)}</p>
) : (
  <p className="ml__hint">Még {missing} szó hiányzik a történethez.</p>
)}
```

A `trim()` mindkét végéről levágja a szóközöket, így a csak szóközt tartalmazó mező is üresnek számít. A `missing` az állapotból
**származtatott** érték: minden rajzoláskor újraszámoljuk, ahelyett hogy egy második példányt tartanánk, amely eltérhetne.

:::check Ellenőrzés
Töltsd ki egyenként a mezőket: a megjegyzés visszaszámol, és amikor az utolsó mezőbe is kerül egy betű, megjelenik a történet.
Töröld ki az egyik mezőt: a történet újra eltűnik.
:::

### Újrakezdés

Egy gomb, amely kiüríti a mezőket: az állapot visszamegy `EMPTY`-re.

```jsx file=src/App.jsx mark=3-5
// …a JSX-ben, a történet bekezdése után (ugyanabban a fragmentben):
<div className="ml__actions">
<button type="button" className="ml__button ml__button--ghost" onClick={() => setWords(EMPTY)}>
  Újrakezdés
</button>
</div>
```

A történet bekezdése és az új gombsor most összetartozik, ezért tedd őket egy fragmentbe, `<>…</>`: a feltétel így is egyetlen
dolgot ad vissza, a fragment pedig nem tesz elemet az oldalra.

:::check Ellenőrzés
Kattints az „Újrakezdés” gombra: minden mező üres, és megint a megjegyzés látszik. A kezdő szint kész: commitold
(`git add .`, `git commit -m "Beginner level done"`).
:::

## Közép szint {level=2}

### Több történet

Egy történet unalmas. A történeteket adatban tartjuk, a lyukakat `{name}` alakban, kapcsos zárójelben írva, és egy kis
függvény tölti ki őket. Hozd létre a `src/stories.js` fájlt (ez váltja a `story.js`-t, amelyet törölhetsz):

```js file=src/stories.js mark=1-14,17-19
export const STORIES = [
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
]

// A lyukak kitöltése a játékos szavaival.
export function fillStory(text, words) {
  return text.replace(/\{(\w+)\}/g, (_, key) => words[key])
}
```

A `replace` egy mintát keres a szövegben: a `/\{(\w+)\}/g` egy [[reguláris kifejezés|regular expression]], jelentése „egy nyitó kapcsos zárójel, egy
vagy több betű, egy záró kapcsos zárójel”, a szövegben mindenhol (`g`). A megadott függvényt minden találatra meghívja, az
eredménye pedig a találat helyére kerül: a `key` a minta zárójelezett része (`name`, `animal`, …), ezért a játékos szavára
cserélődik. Az `App`-nak most tudnia kell, melyik történet van kiválasztva:

```jsx file=src/App.jsx mark=2,5-6,9-22,25
import { FIELDS } from './fields.js'
import { STORIES, fillStory } from './stories.js'

// …az App-ban:
const [storyIndex, setStoryIndex] = useState(0)
const story = STORIES[storyIndex]

// …a JSX-ben, az űrlap és a történet között:
<div className="ml__actions">
  <select
    className="ml__select"
    aria-label="Történet"
    value={storyIndex}
    onChange={(event) => setStoryIndex(Number(event.target.value))}
  >
    {STORIES.map((item, index) => (
      <option key={item.title} value={index}>
        {item.title}
      </option>
    ))}
  </select>
</div>

// …és maga a történet:
<p className="ml__story">{fillStory(story.text, words)}</p>
```

A `<select>` pontosan úgy vezérelt, mint a szövegmező: `value` be, `onChange` ki. Az állapotban a történet **sorszámát** tartjuk,
magát a történetet a listából keressük elő.

:::check Ellenőrzés
Válassz másik történetet a listából: ugyanazok a szavak egy másik szövegbe kerülnek, és a történet rögtön megváltozik.
:::

### Meglepetés

Egy gomb, amely véletlen történetet választ. A `Math.random() * STORIES.length` 0-tól (a hosszig, de azt nem érve el) ad számot; a
`Math.floor` lefelé kerekíti egész sorszámra.

```jsx file=src/App.jsx mark=2-8
// …az „ml__actions” divben, a select után:
<button
  type="button"
  className="ml__button ml__button--ghost"
  onClick={() => setStoryIndex(Math.floor(Math.random() * STORIES.length))}
>
  Meglepetés
</button>
```

:::try Próbáld ki
Adj egy negyedik történetet a `STORIES`-hoz. Kell az `App`-hoz nyúlnod? Nem: a lista, a történetválasztó és a véletlen gomb mind a
`STORIES`-t olvassa. Ezért tartjuk adatban a tartalmat.
:::

## Haladó szint {level=3}

### A szavak kiemelése

A játékosok szeretik látni, hová kerültek a szavaik. A kiemeléshez már nem elég egy sima szöveg: minden szóhoz egy JSX-darab
kell. A `split` egy rögzítőcsoportos mintával a lyukaknál vágja el a szöveget, és megtartja közöttük a neveket: a `'Hello
{name}!'` ebből lesz: `['Hello ', 'name', '!']`, és minden második darab (a páratlan helyeken) név. Add hozzá a
`src/stories.js` fájlhoz:

```js file=src/stories.js mark=2-4
// A történet darabolása: a rögzítőcsoport miatt minden második darab egy lyuk neve.
export function splitStory(text) {
  return text.split(/\{(\w+)\}/)
}
```

és rajzold ki a darabokat az `App`-ban: a szövegdarabot úgy, ahogy van, a lyukat pedig `<mark>`-ként a játékos szavával.

```jsx file=src/App.jsx mark=1,4-8
import { STORIES, fillStory, splitStory } from './stories.js'

// …a történet bekezdése ez lesz:
<p className="ml__story">
  {splitStory(story.text).map((part, index) =>
    index % 2 === 1 ? <mark key={index}>{words[part]}</mark> : part,
  )}
</p>
```

Az `index % 2 === 1` a páratlan helyeken igaz (a `%` az osztás maradéka). A `key` itt a sorszám: biztonságos, mert a listát
a szövegből építjük újra, és sosem rendezzük át.

:::check Ellenőrzés
A történet újra megjelenik, most minden beírt szó sárga háttérrel.
:::

### A történet másolása

A kiemelt változat elemekből áll, ezért a vágólapra a `fillStory` sima szövegét tesszük.
A `navigator.clipboard.writeText` egy pillanatig tart, ezért egy `async` függvényben `await`tel megvárjuk; a
`try … catch` kezeli a hibát, a `setTimeout` pedig néhány ezredmásodperc múlva visszaállítja a „Kimásolva!” feliratot:

```jsx file=src/App.jsx mark=2,4-12,15-17
// …az App-ban:
const [copied, setCopied] = useState(false)

const copy = async () => {
  try {
    await navigator.clipboard.writeText(fillStory(story.text, words))
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  } catch {
    setCopied(false)
  }
}

// …a gombok között, az „Újrakezdés” mellett:
<button type="button" className="ml__button" onClick={copy}>
  {copied ? 'Kimásolva!' : 'Másolás'}
</button>
```

:::check Ellenőrzés
Kattints a „Másolás” gombra, és illeszd be a történetet bármelyik szövegmezőbe: a sima történet van ott, kiemelés nélkül.
:::

:::try Próbáld ki
Hadd szerkessze a játékos a történetet: a legördülő lista helyére tegyél egy `<textarea>`-t saját állapottal, hogy a saját,
`{name}`-szerű lyukaival írhasson történetet. Azok a szavak lesznek értelmesek, amelyeket a `fields.js` felsorol.
:::

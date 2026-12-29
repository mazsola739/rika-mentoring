# Mit építünk?

Egy kis otthon a szobanövényeidnek: mindegyiknek van neve és fotója, **öntözési ritmusa** (3 naponta, 2 hetente), és egy kártyája,
ami megmondja, mikor **szomjas**. Egy gomb naplózza az öntözést, a böngésző pedig emlékeztethet. Az új ötletek: az **időtől**
függő logika (hány napja volt?), egy **képfájl kiválasztása** a gépről és kicsinyítése, és az egész mentése a böngészőben.

:::levels
- Növények rácsa névvel és a gépről kiválasztott fotóval. | kb. 1,5 óra
- Öntözési ritmus, „szomjas vagyok!” jelzés, öntözés gomb és öntözési napló. | kb. 2 óra
- Növényfajták gondozási tippekkel, és értesítés a szomjas növényekről. | kb. 1 óra
:::

**Jó, ha előtte ismered** (ajánlott, de nem kötelező): komponensek, állapot, listák, űrlapok, dátumok, `localStorage`.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 29-plant-care/start https://github.com/mazsola739/rika-mentoring.git plant-care
cd plant-care
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `plant-care` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldal a „Plant Care Tracker” címet mutatja. A `src/App.css` kész (osztályok: `plants`, `plants__grid`, `plants__plant`, …). A
feladatban ott van a `src/useLocalStorage.js` (kész hook: olyan, mint a `useState`, de az érték megmarad a böngészőben) és a `src/plantTypes.js` (gondozási adatok, a
haladó szinten használjuk). A minta szövegei angolok, nyugodtan fordítsd le őket.
:::

### Fotó kiválasztása

Az `<input type="file">` fájlt választat a felhasználóval; az `onChange` a fájlt az `event.target.files[0]`-ban adja. Hogy képet
mutassunk, szöveggé kell alakítani, amit az `<img>` ért: ez a **data URL** (`data:image/jpeg;base64,…`), egy telefonfotó pedig
sok megabájt lehet, jóval több, mint amit a `localStorage` befogad. Ezért előbb kicsinyítjük: egy kis **canvasra** rajzoljuk, és JPEG-ként
olvassuk vissza. Hozd létre a `src/photo.js` fájlt:

```js file=src/photo.js
// Beolvas egy képfájlt, legfeljebb 240 px-esre kicsinyíti, és kis JPEG szövegként (data URL) adja, hogy elférjen a localStorage-ban.
export const readPhoto = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = reject
    reader.onload = () => {
      const image = new Image()
      image.onerror = reject
      image.onload = () => {
        const scale = Math.min(1, 240 / Math.max(image.width, image.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(image.width * scale)
        canvas.height = Math.round(image.height * scale)
        canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.8))
      }
      image.src = reader.result
    }
    reader.readAsDataURL(file)
  })
```

A fájl beolvasása időbe telik, ezért a függvény egy **Promise-t** ad: a hívó `await`-elheti. A `FileReader` data URL-lé alakítja a
fájlt, az `Image` betölti, hogy tudjuk a méretét, a canvas pedig kisebbre rajzolja (a `scale` legfeljebb 1: a kis képet nem nagyítjuk).
A `toDataURL('image/jpeg', 0.8)` 80%-os minőségben adja az eredményt.

### Az űrlap

Az űrlapon egy név és a fájlmező van. A komponenseket itt nyílfüggvényként írjuk (`const PlantForm = (…) => { … }`, ugyanaz a feladata, mint a `function PlantForm(…) { … }`-nek); a mezőiket **állapotban** tartják (`useState`, a változás újrarajzolja őket), az `onAdd` pedig egy **prop**, függvény, amit a szülő ad át. Hozd létre a `src/components/PlantForm.jsx` fájlt:

```jsx file=src/components/PlantForm.jsx
import { useState } from 'react'
import { readPhoto } from '../photo.js'

const PlantForm = ({ onAdd }) => {
  const [name, setName] = useState('')
  const [photo, setPhoto] = useState(null)

  const choosePhoto = async (event) => {
    const file = event.target.files[0]
    setPhoto(file ? await readPhoto(file) : null)
  }

  const submit = (event) => {
    event.preventDefault()
    if (name.trim() === '') return
    onAdd({ name: name.trim(), photo })
    setName('')
    setPhoto(null)
    event.target.reset()
  }

  return (
    <form className="plants__form" onSubmit={submit}>
      <input className="plants__input" value={name} onChange={(event) => setName(event.target.value)} placeholder="A növény neve" aria-label="A növény neve" />
      <input className="plants__file" type="file" accept="image/*" onChange={choosePhoto} aria-label="Fotó" />
      <button type="submit" className="plants__button">
        Hozzáad
      </button>
    </form>
  )
}

export default PlantForm
```

A fájlmező nem lehet [[vezérelt|controlled]] (egy oldal nem állíthatja be, melyik fájl van kiválasztva), ezért az űrlap csak a kész
`photo`-t tartja, hozzáadás után pedig az `event.target.reset()` üríti a mezőt. Az `accept="image/*"` miatt a fájlablak csak képeket
mutat. Fotó nélkül a `photo` `null`.

### Növény fotó nélkül

Nem minden növénynek van még fotója, ezért egy rajz lép a helyébe: egy levél [[SVG]]-ként. Hozd létre a `src/components/Leaf.jsx` fájlt:

```jsx file=src/components/Leaf.jsx
const Leaf = () => (
  <svg className="plants__photo" viewBox="0 0 100 100" role="img" aria-hidden="true">
    <rect width="100" height="100" fill="#e8f5ec" />
    <path d="M50 82 C50 82 20 66 24 38 C26 24 40 16 50 14 C60 16 74 24 76 38 C80 66 50 82 50 82 Z" fill="#017b6b" />
    <path d="M50 78 V30" stroke="#e8f5ec" strokeWidth="3" strokeLinecap="round" />
  </svg>
)

export default Leaf
```

Az a komponens, ami csak egy kép, nem kér `return`-t és kapcsos zárójelet: a nyílfüggvény törzse a zárójel, az értéke pedig a JSX. Az
`App`-ban a növényeket a `useLocalStorage` menti, és kártyákként mutatjuk (a kártyák `key`-e egyedi azonosító, amiből a React megkülönbözteti őket):

```jsx file=src/App.jsx
import './App.css'
import Leaf from './components/Leaf.jsx'
import PlantForm from './components/PlantForm.jsx'
import { useLocalStorage } from './useLocalStorage.js'

const App = () => {
  const [plants, setPlants] = useLocalStorage('plants', [])

  const addPlant = (plant) => setPlants([...plants, { id: crypto.randomUUID(), ...plant }])
  const removePlant = (id) => setPlants(plants.filter((plant) => plant.id !== id))

  return (
    <main className="plants">
      <h1 className="plants__title">Növénygondozó</h1>
      <PlantForm onAdd={addPlant} />

      {plants.length === 0 ? (
        <p className="plants__empty">Még nincs növényed. Adj hozzá egyet fotóval!</p>
      ) : (
        <ul className="plants__grid">
          {plants.map((plant) => (
            <li key={plant.id} className="plants__plant">
              {plant.photo ? <img className="plants__photo" src={plant.photo} alt={plant.name} /> : <Leaf />}
              <span className="plants__name">
                {plant.name}
                <button type="button" className="plants__icon" aria-label={`Törlés: ${plant.name}`} onClick={() => removePlant(plant.id)}>
                  ×
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}

export default App
```

:::check Ellenőrzés
Add hozzá a „Páfrány”-t fotó nélkül: egy zöld levelű kártya jelenik meg. Add hozzá a „Bazsalikom”-ot, és válassz egy képet: az lesz a
kártya fotója. Frissíts: mindkettő megvan, a fotóval együtt. A kezdő szint kész: commitold.
:::

:::mistake Gyakori hiba
Az eredeti fotó adatának mentése a `localStorage`-ba. Az egész oldalra csak kb. 5 MB fér bele, és egyetlen telefonfotó betölti: a mentés
hibával elbukik. Ezért kicsinyíti a `readPhoto` előbb a képet.
:::

## Közép szint {level=2}

### Öntözési ritmus

A növénynek két újabb adat kell: az `every` (N naponta kell öntözni) és a `last` (az utolsó öntözés dátuma, `'2026-03-14'` alakban). A
másodikat a növény hozzáadásakor állítjuk be. Két kis dátumsegéd kerül a `src/dates.js` fájlba:

```js file=src/dates.js
// A mai nap „2026-03-14” alakban, helyi időzónában (a svéd formátum véletlenül év-hónap-nap).
export const today = () => new Date().toLocaleDateString('sv-SE')

// Hány egész napja volt az a dátum?
export const daysSince = (isoDate) => {
  const then = new Date(`${isoDate}T00:00:00`)
  const now = new Date(`${today()}T00:00:00`)
  return Math.round((now - then) / 86400000)
}
```

Mindkét dátumot éjfélre vesszük, így a különbség mindig egész számú nap (a `Math.round` a nyári időszámítás miatti eltérő órától
véd). Az űrlap kap egy szám mezőt, az `App` pedig kitölti a `last`-ot:

```jsx file=src/components/PlantForm.jsx
// …a PlantForm-ban, a többi állapot mellett:
const [every, setEvery] = useState(7)

// …a submitban:
onAdd({ name: name.trim(), every: Number(every) || 7, photo })

// …az űrlapban, a fájlmező előtt:
<input className="plants__input plants__days" type="number" min="1" value={every} onChange={(event) => setEvery(event.target.value)} aria-label="Öntözés (nap)" title="Öntözés (nap)" />
```

```jsx file=src/App.jsx
import { today } from './dates.js'

// …az App-ban, a régi addPlant sor helyett:
const addPlant = (plant) => setPlants([...plants, { id: crypto.randomUUID(), last: today(), ...plant }])
```

### A „szomjas vagyok!” kártya

A növény szomjas, ha az utolsó öntözés óta eltelt napok elérik a ritmusát. Ez **származtatott**: a mentett adatban nincs olyan, hogy
„szomjas”, minden alkalommal a `last`-ból és az `every`-ből számoljuk, így holnap ugyanaz az adat más választ ad. A kártyát külön
komponensbe tesszük, `src/components/PlantCard.jsx`, az állapottal és egy gombbal, ami felfelé jelzi az öntözést:

```jsx file=src/components/PlantCard.jsx
import { daysSince } from '../dates.js'
import Leaf from './Leaf.jsx'

const PlantCard = ({ plant, onWater, onRemove }) => {
  const since = daysSince(plant.last)
  const thirsty = since >= plant.every

  return (
    <li className={thirsty ? 'plants__plant is-thirsty' : 'plants__plant'}>
      {plant.photo ? <img className="plants__photo" src={plant.photo} alt={plant.name} /> : <Leaf />}
      <span className="plants__name">
        {plant.name}
        <button type="button" className="plants__icon" aria-label={`Törlés: ${plant.name}`} onClick={onRemove}>
          ×
        </button>
      </span>
      <span className={thirsty ? 'plants__status is-thirsty' : 'plants__status'}>
        {thirsty ? 'Szomjas vagyok!' : `${since} napja locsolva · ${plant.every - since} nap múlva`}
      </span>
      <button type="button" className="plants__button" onClick={onWater}>
        Meglocsolom
      </button>
    </li>
  )
}

export default PlantCard
```

Az `App`-ban a lista a kártyát használja, az öntözés pedig a `last`-ot mára állítja (a `map` új listát ad, amiben csak az az egy növény változik):

```jsx file=src/App.jsx
import PlantCard from './components/PlantCard.jsx'

const waterPlant = (plant) => setPlants(plants.map((item) => (item.id === plant.id ? { ...item, last: today() } : item)))

// …a listában:
{plants.map((plant) => (
  <PlantCard key={plant.id} plant={plant} onWater={() => waterPlant(plant)} onRemove={() => removePlant(plant.id)} />
))}
```

:::check Ellenőrzés
Adj hozzá egy növényt „1 naponta” ritmussal: ma nem szomjas. Hogy várakozás nélkül láss egy szomjasat, nyisd meg a fejlesztői
eszközöket (++F12++) → **Application** → **Local Storage**, szerkeszd a `plants`-et, állítsd egy növény `last` értékét régi dátumra, és frissítsd az oldalt (++F5++): a
kártya kékre vált, és „Szomjas vagyok!”-ot ír. Kattints a „Meglocsolom”-ra: a kártya visszaáll.
:::

:::mistake Gyakori hiba
A kezdő szinten felvett növényeknek még nincs `every` és `last` adata, ezért a kártyájukon `NaN` áll. Töröld őket a × gombbal, és vedd fel újra.
:::

### Az öntözési napló

Minden öntözés egy naplóba is bekerül: ki és mikor, legfrissebb elöl, csak az utolsó 20. A napló egy önálló mentett lista:

```jsx file=src/App.jsx
// …az App-ban (a `waterPlant` a régit váltja le):
const [log, setLog] = useLocalStorage('plant-log', [])

const waterPlant = (plant) => {
  setPlants(plants.map((item) => (item.id === plant.id ? { ...item, last: today() } : item)))
  setLog([{ id: crypto.randomUUID(), name: plant.name, date: today() }, ...log].slice(0, 20))
}

// …a JSX-ben, a végén:
<section className="plants__card">
  <h2 className="plants__heading">Öntözési napló</h2>
  {log.length === 0 ? (
    <p className="plants__tip">Még nem locsoltál.</p>
  ) : (
    <ul className="plants__log">
      {log.map((entry) => (
        <li key={entry.id}>
          {entry.date}: {entry.name}
        </li>
      ))}
    </ul>
  )}
</section>
```

A napló a növény akkori **nevét** tárolja, nem hivatkozást a növényre, így egy növény törlése nem rontja el a régi sorokat. A
`slice(0, 20)` az első húszat tartja meg, így a lista sosem nő a végtelenségig.

:::check Ellenőrzés
Locsolj meg két növényt: két sor jelenik meg a napló tetején, a legfrissebb elöl. Frissíts: a napló és a növények megmaradnak. A
középső szint kész: commitold.
:::

## Haladó szint {level=3}

### Növényfajták gondozási adatokkal

A páfrány és a kaktusz nem ugyanannyit iszik. A `src/plantTypes.js` hat növényhez tartalmazza az öntözési ritmust és egy tippet. Az
űrlap kap egy választót; egy fajta kiválasztása kitölti a ritmust (de átírhatod):

```jsx file=src/components/PlantForm.jsx
import { plantTypes } from '../plantTypes.js'

// …a PlantForm-ban:
const [type, setType] = useState('custom')

const chooseType = (value) => {
  setType(value)
  if (value !== 'custom') setEvery(plantTypes[value].every)
}

// …a submitban: onAdd({ name: name.trim(), type, every: Number(every) || 7, photo })

// …az űrlapban, a név mezője után:
<select className="plants__select" value={type} onChange={(event) => chooseType(event.target.value)} aria-label="Fajta">
  <option value="custom">Egyéb</option>
  {Object.keys(plantTypes).map((key) => (
    <option key={key} value={key}>
      {plantTypes[key].name}
    </option>
  ))}
</select>
```

Az `Object.keys` adja a kulcsokat (`cactus`, `fern`, …) a bejáráshoz, és minden kulcs megtalálja a bejegyzését a `plantTypes`-ban. A
kártyán mutasd a tippet, ha a növény fajtája ismert:

```jsx file=src/components/PlantCard.jsx
import { plantTypes } from '../plantTypes.js'

// …a JSX-ben, az állapotot kiíró <span> alatt:
{plantTypes[plant.type] && <p className="plants__tip">{plantTypes[plant.type].tip}</p>}
```

### Emlékeztető a szomjas növényekről

A böngésző mutathat egy kis rendszerértesítést, de csak egy engedélyt kérő kattintás után. Először a szomjas
növények listája az `App`-ban, aztán a gomb és egy effekt, ami egyszer lefut, amikor bekapcsoljuk az emlékeztetőt. (A `useEffect` olyan kód, ami a komponens kirajzolása után fut, és újra, ha a felsorolt értékek változnak.)

```jsx file=src/App.jsx
import { useEffect, useState } from 'react'
// …ez a sor a régi `import { today } …` helyére kerül:
import { daysSince, today } from './dates.js'

// …az App-ban:
const [remind, setRemind] = useState(false)
const thirsty = plants.filter((plant) => daysSince(plant.last) >= plant.every)

const askForReminders = async () => {
  if (!('Notification' in window)) return
  if ((await Notification.requestPermission()) === 'granted') setRemind(true)
}

useEffect(() => {
  if (remind && thirsty.length > 0) new Notification('Szomjas növények', { body: thirsty.map((plant) => plant.name).join(', ') })
}, [remind])

// …a JSX-ben, a lista alatt:
<button type="button" className="plants__button plants__button--ghost" onClick={askForReminders} disabled={remind}>
  {remind ? 'Az értesítések bekapcsolva' : 'Értesítést kérek'}
</button>
```

:::check Ellenőrzés
Tegyél szomjassá egy növényt (szerkeszd a `last`-ját, mint előbb), és kattints az „Értesítést kérek” gombra: engedélyezd, és egy értesítés
megnevezi a növényt. Olyan böngészőben, ami nem tud értesítést, nem történik semmi, és semmi sem romlik el: a `'Notification' in window`
ellenőrzés védi. A lecke kész: commitold.
:::

:::try Próbáld ki
Rendezd a kártyákat úgy, hogy a szomjasak legyenek elöl (előbb másold a tömböt, aztán `sort`). Vagy tedd az oldalt **telepíthetővé**: egy
PWA (progresszív webapp) egy `manifest.webmanifest` fájlt kér névvel és ikonokkal, az `index.html`-ből hivatkozva, meg egy kis
service workert. Keress rá a „PWA manifest”-re, és próbáld ki először csak a manifesttel: a böngészők ilyenkor felkínálják a
„Telepítés” lehetőséget.
:::

# Mit építünk?

Egy fotógaléria: képek rácsa, kattintásra egy nagy nézet (egy „lightbox”) Előző és Következő gombbal, nyílbillentyűkkel és diavetítéssel, a végén pedig a saját
képeidet is hozzáadhatod a gépedről. Ez az **időben futó és a Reacten kívüli dolgok** leckéje: időzítők, a billentyűzet, a böngésző párbeszédablaka és a fájlok. Mindegyiknek ugyanaz a gondosság kell:
állítsd be egy effektben, és takaríts magad után.

:::levels
- Képek rácsa, kattintásra nagy nézet egy modális párbeszédablakban. | kb. 1,5 óra
- Előző és Következő gomb, nyílbillentyűk, és diavetítés időzítővel. | kb. 1,5 óra
- Saját képek feltöltése a gépedről. | kb. 1 óra
:::

**Jó, ha ismered (ajánlott, nem kötelező):** komponensek, állapot, listák, `useEffect`. Mindegyiket elmagyarázzuk, amikor először előkerül.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 12-image-gallery/start https://github.com/mazsola739/rika-mentoring.git image-gallery
cd image-gallery
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `image-gallery` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldalon az „Image Gallery” cím látszik. A feladat hozza az `src/App.css` fájlt (kész `gallery`, `gallery__grid`, `gallery__dialog`, … osztályokkal) és az
`src/images.js` fájlt: tizenkét **kóddal rajzolt** képet, így a galériának nem kellenek fotófájlok és internet. Nyisd meg: minden kép egy kis SVG (egy égbolt, egy nap, két domb), amelyet az
`encodeURIComponent` olyan szöveges címmé alakít, amelyet az `<img src>` elfogad. Az `IMAGES` `{ id, title, src }` elemek tömbje: bármikor lecserélheted a saját fotóidra.
:::

### A rács

Minden kép egy gomb lesz, amelyben ott a kép: gomb, hogy a billentyűzet elérje, és ne csak egy `<img>`-re kattintás. Az `alt` szöveg azoknak írja le a képet, akik nem látják. Azt, hogy melyik kép van megnyitva, a
**helye** alapján jegyezzük meg a listában, a `null` pedig „egyik sem”: a nagy nézet csak akkor látszik, ha van szám. Ez a hely [[állapot|state]] (`useState`): egy érték, amelyet a komponens megjegyez, és ha megváltozik, a képernyő újrarajzolódik.

```jsx file=src/App.jsx mark=1,3,6,11-24
import { useState } from 'react'
import './App.css'
import { IMAGES } from './images.js'

function App() {
  const [index, setIndex] = useState(null) // a megnyitott kép, vagy null, ha a lightbox zárva van

  return (
    <main className="gallery">
      <h1 className="gallery__title">Image Gallery</h1>
      <ul className="gallery__grid">
        {IMAGES.map((image, position) => (
          <li key={image.id} className="gallery__item">
            <button
              type="button"
              className="gallery__thumb"
              aria-label={`Megnyitás: ${image.title}`}
              onClick={() => setIndex(position)}
            >
              <img src={image.src} alt={image.title} loading="lazy" />
            </button>
          </li>
        ))}
      </ul>
    </main>
  )
}

export default App
```

A `map` a függvényének átadja az elemet és második értékként a helyét (`position`). A `loading="lazy"` azt mondja a böngészőnek, hogy a képet csak akkor töltse le,
amikor már majdnem látszik, ami igazi fotóknál számít. A `key` egyedi érték, amelyről a React megkülönbözteti a lista elemeit.

:::check Ellenőrzés
Tizenkét színes kép egy rácsban, amelyek kicsit nagyítanak, ha az egér fölöttük van. Még semmi sem nyílik meg. A ++Tab++ képről képre lép.
:::

### Nagy nézet egy párbeszédablakban

A nagy nézet modális: eltakarja az oldalt, a többi szürke és nem kattintható, az ++Esc++ bezárja. A böngészőnek erre pontosan van egy eleme, a `<dialog>`, és a nehéz részeket elvégzi: a fókuszt bent tartja, és kezeli az Esc-et. A React nem tud a „nyitott”
állapotáról, ezért egy [[ref]]en át érjük el a valódi elemet, és mi hívjuk meg a `showModal()`-t, egyszer, miután az oldalon van:
ez az [[useEffect]] dolga, amely azután futtatja a kódodat, hogy a React kirajzolta a képernyőt (a végén az üres `[]` lista azt jelenti: csak először). A refet a `useRef` adja: egy doboz, amelynek a `.current` értékébe a React azt az elemet teszi, amelyen a `ref={…}` van. Alább az `image` és az `onClose` [[prop|props]]: bemenetek, amelyeket az `App` ad a komponensnek. Hozd létre a `src/components/Lightbox.jsx` fájlt:

```jsx file=src/components/Lightbox.jsx mark=1,3-4,7-10,12-33,35
import { useEffect, useRef } from 'react'

function Lightbox({ image, onClose }) {
  const dialogRef = useRef(null)

  // Egyszer megnyitjuk modális ablakként. (A React fejlesztői módja kétszer futtatja az effekteket, ezért az ellenőrzés.)
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog.open) dialog.showModal()
  }, [])

  return (
    <dialog
      ref={dialogRef}
      className="gallery__dialog"
      aria-label={image.title}
      onClose={onClose}
      onClick={(event) => event.target === dialogRef.current && dialogRef.current.close()}
    >
      <figure className="gallery__figure">
        <img src={image.src} alt={image.title} />
        <figcaption className="gallery__caption">
          <span>{image.title}</span>
        </figcaption>
      </figure>
      <div className="gallery__controls">
        <button type="button" className="gallery__button" onClick={() => dialogRef.current.close()}>
          Bezárás
        </button>
      </div>
    </dialog>
  )
}

export default Lightbox
```

A `<dialog>` `close` eseményt küld, valahányszor bezárul, Esc-re vagy a gombra; a React ezt `onClose`-nak hívja, és ott mondjuk meg az `App`-nak, hogy felejtse el a képet. A kép körüli sötét területre kattintás
magán a dialogon landol (`event.target`), ezért ilyenkor bezárjuk; egy képre vagy gombra kattintásnak más a célja. Most használd az `App`-ban:

```jsx file=src/App.jsx mark=1,4
import Lightbox from './components/Lightbox.jsx'

// …a JSX-ben, a rács után:
{index !== null && <Lightbox image={IMAGES[index]} onClose={() => setIndex(null)} />}
```

:::check Ellenőrzés
Kattints egy képre: nagyban nyílik meg, sötét háttéren, a címével. Az ++Esc++, a Bezárás gomb és a kattintás kívülre mind bezárja. Nyiss meg egy másikat: újrakezdődik. A kezdő szint kész: commitold.
:::

:::mistake Gyakori hiba
A `showModal()` kétszeri hívása hibát dob a böngészőben („already open”). Fejlesztés közben a React szándékosan kétszer futtat minden effektet a gondok elkapására, ezért kell az
`if (!dialog.open)` ellenőrzés.
:::

## Közép szint {level=2}

### Előző, Következő és a nyílbillentyűk

A lightbox egy képet mutat, az `App` pedig tudja a helyét, ezért a lépés a szám változtatása: `+1` vagy `-1`, a végeken körbeérve: a `%` az osztás maradéka, így a `(current + change + length) % length` mindig 0 és `length - 1` közé esik. A lépés függvénye a `setIndex` **frissítő alakját** használja: a `setIndex((current) => …`)
a legutóbbi értéket kapja, ami biztonságosabb, ha időzítőkből és figyelőkből hívják, amelyek egy régit jegyezhetnek meg. Az `App`-ban:

```jsx file=src/App.jsx mark=2,5-11
// …az App-ban, az állapot után:
const step = (change) => setIndex((current) => (current + change + IMAGES.length) % IMAGES.length)

// …a Lightbox pedig több propot kap:
<Lightbox
  image={IMAGES[index]}
  position={index + 1}
  total={IMAGES.length}
  onStep={step}
  onClose={() => setIndex(null)}
/>
```

A `Lightbox`-ban vedd át az új propokat, a feliratban mutasd a „3 / 12”-t, és add hozzá a két gombot. A billentyűzet a Reacten kívül van (a `window` eseménye), ezért egy effekt adja hozzá a figyelőt, a
visszaadott függvénye pedig leveszi. A `[onStep]` függőségi lista azt mondja: ha az `onStep` új függvény, vedd le a régi figyelőt, és tegyél fel egy frisset, így sosem a régi változatot hívja.

```jsx file=src/components/Lightbox.jsx mark=1,5-12
function Lightbox({ image, position, total, onStep, onClose }) {
  // …

  // A nyílbillentyűk lépkednek a képek között.
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'ArrowRight') onStep(1)
      if (event.key === 'ArrowLeft') onStep(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onStep])

}
```

A JSX-ben a felirat a cím mellé kapja a helyet, a vezérlők pedig két gombot a Bezárás előtt:

```jsx file=src/components/Lightbox.jsx mark=1,3-8
<span>{position} / {total}</span>
// …
<button type="button" className="gallery__button gallery__button--ghost" onClick={() => onStep(-1)}>
  Előző
</button>
<button type="button" className="gallery__button gallery__button--ghost" onClick={() => onStep(1)}>
  Következő
</button>
```

:::check Ellenőrzés
Nyiss meg egy képet, és nyomd meg a Következő gombot, majd a ++→++ és ++←++ billentyűt: a képek váltanak, a számláló követi, és a tizenkettedik után az első jön újra.
:::

### Diavetítés

A „Lejátszás” három másodpercenként menjen a következő képre. A `setInterval(függvény, ms)` újra és újra meghív egy függvényt; azonosítót ad vissza, a `clearInterval(id)` pedig leállítja. Ha a leállítást elfelejtjük, az
időzítő a dialog bezárása után is él, és egy bezárt galéria olyan képet vált, amelyet senki sem lát. Ezért egy effekt indítja az időzítőt, és **a takarítása leállítja**. Adj egy
`playing` állapotot és az effektet a `Lightbox`-hoz:

```jsx file=src/components/Lightbox.jsx mark=1,3,6,9-13,16-18
import { useEffect, useRef, useState } from 'react'

const SLIDE_MS = 3000

// …a Lightbox-ban:
const [playing, setPlaying] = useState(false)

// A diavetítés: amíg megy, pár másodpercenként tovább lép. A takarítás leállítja az időzítőt.
useEffect(() => {
  if (!playing) return
  const id = setInterval(() => onStep(1), SLIDE_MS)
  return () => clearInterval(id)
}, [playing, onStep])

// …a vezérlők között:
<button type="button" className="gallery__button gallery__button--ghost" onClick={() => setPlaying(!playing)}>
  {playing ? 'Szünet' : 'Diavetítés'}
</button>
```

A `[playing, onStep]` listának két függősége van. Amikor a `playing` hamissá válik, a React lefuttatja a takarítást (az időzítő leáll), az effekt pedig rögtön visszatér. Az `onStep` pedig minden rajzolás után új függvény, ezért az időzítő minden
képváltás után újraindul: a három másodperc az **utolsó váltástól** számít, akkor is, ha kézzel léptél. Pontosan ezt várja az ember.

:::check Ellenőrzés
Nyiss meg egy képet, és nyomd meg a „Diavetítés” gombot: a képek három másodpercenként váltanak, a gomb „Szünet”-et mutat. Nyomd meg: a vetítés leáll. Indítsd el, és zárd be a dialogot az ++Esc++-szel: az időzítő vele együtt eltűnik (a háttérben semmi sem vált).
:::

:::mistake Gyakori hiba
A takarítás elfelejtése: a régi időzítők halmozódnak, és a diavetítés minden újraindításnál gyorsul. Minden `setInterval`, `addEventListener` vagy `setTimeout`, amelyet egy effekt indít, megkívánja a párját, a „leállítást”, az effekt által visszaadott függvényben.
:::

## Haladó szint {level=3}

### Saját képek

A böngésző engedi, hogy egy oldal beolvassa a felhasználó által választott fájlokat, az `<input type="file">`-on át. Semmit sem töltünk fel szerverre: a `URL.createObjectURL(file)` ideiglenes címet ad a fájlnak a böngésző memóriájában, amelyet az `<img src>` meg tud mutatni. Ezt a memóriát a
`URL.revokeObjectURL(cím)` szabadítja fel, ezért egy kép eltávolításakor meghívjuk. A feltöltött képek külön állapotok, amelyek a kész képek mögé kerülnek, és az oldal bezárásáig léteznek. Az `App`-ban:

```jsx file=src/App.jsx mark=2,4,6-15,17-20
// …az App-ban, a többi állapot mellett:
const [uploads, setUploads] = useState([])

const images = [...IMAGES, ...uploads]

const addFiles = (event) => {
  const added = Array.from(event.target.files).map((file) => ({
    id: crypto.randomUUID(),
    title: file.name,
    src: URL.createObjectURL(file),
    uploaded: true,
  }))
  setUploads([...uploads, ...added])
  event.target.value = '' // hogy ugyanazt a fájlt újra lehessen választani
}

const removeUpload = (image) => {
  URL.revokeObjectURL(image.src)
  setUploads(uploads.filter((item) => item.id !== image.id))
}
```

Az `App`-ban mindenhol, ahol az `IMAGES` szerepelt (a rács, a lightbox, a `step`), használd mostantól az `images`-t, az összevont listát. Utána add hozzá a fájlmezőt a rács elé, és egy eltávolító gombot a feltöltött képekhez:

```jsx file=src/App.jsx mark=1-6,9-13
<div className="gallery__bar">
  <label className="gallery__upload">
    <span className="gallery__button gallery__button--ghost">Saját képek hozzáadása</span>
    <input type="file" accept="image/*" multiple onChange={addFiles} />
  </label>
</div>

// …minden rácselemben, a képgomb után:
{image.uploaded && (
  <button type="button" className="gallery__remove" aria-label={`Eltávolítás: ${image.title}`} onClick={() => removeUpload(image)}>
    ×
  </button>
)}
```

Az `event.target.files` a választott fájlok listája, az `Array.from` pedig igazi tömböt csinál belőle, hogy a `map` működjön. Az `accept="image/*"` a fájlválasztót csak képek ajánlására készteti, a `multiple` pedig több fájl kiválasztását engedi. A láthatatlan fájlmező a szép címkét takarja, így bárhová kattintva megnyílik a választó, a billentyűzet pedig így is eléri.

:::check Ellenőrzés
Nyomd meg a „Saját képek hozzáadása” gombot, és válassz két fotót a gépedről: csatlakoznak a rácshoz, megnyílnak a lightboxban, és részt vesznek a diavetítésben. A rajtuk lévő × eltávolítja őket. Frissítsd az oldalt: eltűnnek (csak a memóriában élnek), a kész képek megmaradnak.
:::

:::try Próbáld ki
Tartsd meg a feltöltött képeket frissítés után is: a fájlok túl nagyok a `localStorage`-nak, de mindegyiket beolvashatod adatcímként a `FileReader.readAsDataURL`-lel, és ezeket a szövegeket mentheted (csak kis képeknél). Vagy adj a rács fölé egy címet, amely cím szerint szűr.
:::

# Mit építünk?

Egy videólejátszó **saját vezérlőkkel**: lejátszás gomb, tekerősáv, hangerő, sebesség, teljes képernyő, billentyűparancsok, felirat és
lejátszási lista. A böngészőnek már van videólejátszója (a `controls` attribútum), akkor minek építeni? Mert ez a legjobb módja két dolog
megtanulásának: hogyan **beszélj közvetlenül az oldal egy elemével** (a `<video>`-nak vannak olyan metódusai, mint a `play()`, amiket nem
leírni kell a JSX-ben, hanem meghívni), és hogyan tartsd a képernyődet **szinkronban valamivel, ami a Reacten kívül él**, a videóval,
aminek saját órája és saját állapota van.

A három klip egy programmal rajzolt (`public/clips/*.mp4`), így nincs szerzői jogi gond, a feliratok pedig kis `.vtt` szövegfájlok.

:::levels
- Egy videó saját lejátszás / szünet gombbal. | kb. 1,5 óra
- Idő és tekerősáv, hangerő és némítás, lejátszási sebesség, teljes képernyő és billentyűparancsok. | kb. 2,5 óra
- Lejátszási lista, felirat, folytatás ott, ahol abbahagytad, és kép a képben. | kb. 2 óra
:::

**Jó, ha ismered (ajánlott, nem kötelező):** komponensek, props, állapot, `useRef`, `useEffect`. Mindegyiket elmagyarázzuk, amikor először előkerül.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 18-video-player/start https://github.com/mazsola739/rika-mentoring.git video-player
cd video-player
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `video-player` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldal a "Video Player" címet mutatja. A `src/App.css` kész (osztályok: `video`, `video__screen`, `video__controls`, …). A
`src/clips.js` három klipet sorol fel; maguk a fájlok a `public/clips/` mappában vannak (a `public` mappát változtatás nélkül, az oldal
gyökeréből szolgálja ki a szerver, így a címük `/clips/aurora.mp4`), a `public/poster.svg` pedig a kép, amit a videó indulása előtt látni. A `src/useLocalStorage.js` egy kész hook, amely egy értéket a böngészőben tart meg (a haladó szinten használjuk).
:::

### A video elem

A `<video>` olyan elem, mint az `<img>`: van `src`-je és `poster`-e (a kép, amit az indulásig mutat). A `controls` attribútum nélkül semmilyen
gombot nem mutat, csak a képet: a gombok a mieink lesznek. A `clip` egy [[prop|props]]: bemenet, amelyet a komponens az `App`-tól kap. Hozd létre a `src/components/Player.jsx` fájlt:

```jsx file=src/components/Player.jsx
import { POSTER } from '../clips.js'

function Player({ clip }) {
  return (
    <div className="video__player">
      <video className="video__screen" src={clip.src} poster={POSTER} />
    </div>
  )
}

export default Player
```

És a `src/App.jsx`-ben:

```jsx file=src/App.jsx mark=2-3,8
import './App.css'
import Player from './components/Player.jsx'
import { CLIPS } from './clips.js'

function App() {
  return (
    <main className="video">
      <h1 className="video__title">Videólejátszó</h1>
      <Player clip={CLIPS[0]} />
    </main>
  )
}

export default App
```

:::check Ellenőrzés
Egy sötét doboz jelenik meg a poszterrel: egy kerek lejátszás jel egy zöld színátmeneten. A kattintás nem csinál semmit: még nincs mire kattintani.
:::

### Saját lejátszás gomb

A videó tud lejátszani, de a JSX-ben nem mondhatod azt, hogy "játszd": ez egy **művelet**, a `video.play()`. Ehhez a valódi elem kell, és
a `useRef` megadja: tedd a `ref={videoRef}`-et az elemre, és a React kitölti vele a `videoRef.current`-et (a ref egy doboz, amely megmarad a rajzolások között; a változtatása nem rajzol újra). A gomb aztán a
`videoRef.current.play()`-t hívja.

Tartsunk egy `playing` [[állapot|state]]-ot (`useState`: megjegyzett érték, amelynek változása újrarajzolja a képernyőt), hogy a gomb "Lejátszás"-t vagy "Szünet"-et mutasson? Igen, de vigyázz, ki a főnök. A videó az: magától is
megállhat a végén, vagy ha valami más szünetelteti. Ha az állapotunk lenne a főnök, nem értenének egyet. A videó ezért
**szól nekünk** az eseményeivel (`onPlay`, `onPause`), az állapot pedig csak tükrözi, amit mondott:

```jsx file=src/components/Player.jsx
import { useRef, useState } from 'react'
import { POSTER } from '../clips.js'

function Player({ clip }) {
  const videoRef = useRef(null)
  const [playing, setPlaying] = useState(false)

  const toggle = () => (videoRef.current.paused ? videoRef.current.play() : videoRef.current.pause())

  return (
    <div className="video__player">
      <video
        ref={videoRef}
        className="video__screen"
        src={clip.src}
        poster={POSTER}
        onClick={toggle}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <div className="video__controls">
        <button type="button" className="video__control" onClick={toggle}>
          {playing ? 'Szünet' : 'Lejátszás'}
        </button>
      </div>
    </div>
  )
}

export default Player
```

A `paused` a videó elem tulajdonsága: igaz, ha nem játszik. Egyetlen `toggle` szolgálja ki a gombot és a képre kattintást is, ahogy a nagy
lejátszóknál.

:::check Ellenőrzés
A "Lejátszás" hanggal elindítja a klipet, és a gomb "Szünet"-et mutat; a képre kattintás is kapcsol. A klip végén (6 másodperc) a gomb
**magától** visszaáll "Lejátszás"-ra, mert a videó `pause`-t jelzett: ez a haszna annak, hogy a videó a főnök. Commitold a kezdő szintet.
:::

:::mistake Gyakori hiba
Az `onClick={() => { video.play(); setPlaying(true) }}` írása: úgy állítja az állapotot, hogy nem tudja, tényleg elindult-e a videó (a böngésző
megtagadhatja, vagy a fájl még töltődik). Hagyd, hogy az esemény mondja meg, mi történt.
:::

## Középső szint {level=2}

### Idő és tekerősáv

A videó az `onTimeUpdate`-tel jelzi a helyzetét (másodpercenként kb. négyszer), a hosszát pedig, amint tudja, az `onLoadedMetadata`-val. Egy
csúszka mutatja a helyzetet, és amikor a felhasználó húzza, a `currentTime`-ot állítjuk: ez egy olyan tulajdonság, amit a `paused`-dal ellentétben
**írhatsz** is, hogy egy másik pillanatra ugorj.

```jsx file=src/components/Player.jsx
const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`

// …a Player-ben:
const [time, setTime] = useState(0)
const [duration, setDuration] = useState(0)

// …a <video> elemen:
onLoadedMetadata={() => setDuration(videoRef.current.duration)}
onTimeUpdate={() => setTime(videoRef.current.currentTime)}

// …a vezérlők között, a gomb előtt:
<input
  className="video__seek"
  type="range"
  min="0"
  max={duration}
  step="0.1"
  value={time}
  aria-label="Tekerés"
  onChange={(event) => (videoRef.current.currentTime = Number(event.target.value))}
/>

// …a gomb után:
<span className="video__time">
  {clock(time)} / {clock(duration)}
</span>
```

A `clock` másodpercekből `0:04`-et csinál: egész percek, aztán a maradék másodperc vezető nullával (`padStart(2, '0')`).

:::check Ellenőrzés
Lejátszás közben a sáv mozog és az idő számol. Húzd a sávot: a videó oda ugrik, szünetelés közben is (látod az új képkockát).
:::

### Hangerő, némítás és sebesség

Ugyanaz a minta még háromszor: a videó tulajdonságát írjuk felhasználói művelet hatására, és az **eseményekből** olvassuk, hogyan frissítsük a képernyőt.
A `volume` 0 és 1 között van, a `muted` logikai érték, a `playbackRate` a sebesség. Egyetlen `onVolumeChange` esemény lefedi a hangerőt és a némítást is.

```jsx file=src/components/Player.jsx
const SPEEDS = [0.5, 1, 1.5, 2]

// …állapot:
const [volume, setVolume] = useState(1)
const [muted, setMuted] = useState(false)
const [rate, setRate] = useState(1)

// …a <video> elemen:
onVolumeChange={() => { setVolume(videoRef.current.volume); setMuted(videoRef.current.muted) }}
onRateChange={() => setRate(videoRef.current.playbackRate)}

// …a vezérlők között:
<button type="button" className="video__control" aria-pressed={muted} onClick={() => (videoRef.current.muted = !muted)}>
  {muted ? 'Hang be' : 'Némítás'}
</button>
<input
  className="video__volume"
  type="range"
  min="0"
  max="1"
  step="0.05"
  value={muted ? 0 : volume}
  aria-label="Hangerő"
  onChange={(event) => {
    videoRef.current.muted = false
    videoRef.current.volume = Number(event.target.value)
  }}
/>
<select className="video__select" value={rate} aria-label="Sebesség" onChange={(event) => (videoRef.current.playbackRate = Number(event.target.value))}>
  {SPEEDS.map((speed) => (
    <option key={speed} value={speed}>{speed}×</option>
  ))}
</select>
```

A hangerőcsúszka mozgatása a némítást is feloldja: ezt várják az emberek. Az `aria-pressed` megmondja a képernyőolvasónak, hogy a gomb egy
kapcsoló, ami épp be vagy ki van kapcsolva.

:::check Ellenőrzés
A hangerőcsúszka a hangerőt változtatja, a "Némítás" elnémítja a videót és nullára viszi a csúszkát, a "Hang be" visszahozza. 2×-nél a klip kétszer
olyan gyorsan fut (és a hangmagasság nő).
:::

### Teljes képernyő

A teljes lejátszót tesszük teljes képernyőre (nem csak a videót), hogy a vezérlőink látszódjanak. A böngésző hívása az
`element.requestFullscreen()`, a `document.exitFullscreen()` pedig kilép. A felhasználó az ++Esc++-cel is kiléphet, amit nem kattintásként látunk, ezért az
állapot a dokumentum `fullscreenchange` eseményét követi, egy effektben ([[useEffect]]: a rajzolás után futó kód), amely felveszi a figyelőt, és visszaad egy takarító függvényt, ami leveszi:

```jsx file=src/components/Player.jsx
const boxRef = useRef(null)
const [fullscreen, setFullscreen] = useState(false)

const toggleFullscreen = () => (document.fullscreenElement ? document.exitFullscreen() : boxRef.current.requestFullscreen())

useEffect(() => {
  const onChange = () => setFullscreen(document.fullscreenElement === boxRef.current)
  document.addEventListener('fullscreenchange', onChange)
  return () => document.removeEventListener('fullscreenchange', onChange)
}, [])

// …a külső div megkapja a ref={boxRef}-et, a vezérlők közé pedig:
<button type="button" className="video__control" aria-pressed={fullscreen} onClick={toggleFullscreen}>
  {fullscreen ? 'Kilépés' : 'Teljes képernyő'}
</button>
```

(Add a `useEffect`-et a `react` importhoz.)

:::check Ellenőrzés
A "Teljes képernyő" a lejátszóval és a vezérlőivel tölti ki a képernyőt; az ++Esc++ kilép, és a gomb visszaáll "Teljes képernyő"-re.
:::

### Billentyűparancsok

A videólejátszóknak közös nyelvük van: a szóköz lejátszik, a nyilak tekernek, az M némít, az F teljes képernyő. A billentyűket a lejátszó dobozán kezeljük, és
a dobozt fókuszálhatóvá tesszük a `tabIndex={0}`-val (a képre kattintás is fókuszálja). Az `event.target !== event.currentTarget` ellenőrzés azt éri el,
hogy a parancsok csak akkor működnek, ha **maga a doboz** van fókuszban: ha egy gomb vagy csúszka van, a szóköz és a nyilak már a saját
dolgukat csinálják, és mi kétszer tennénk meg. Egy kis objektum rendeli a billentyűket a műveletekhez:

```jsx file=src/components/Player.jsx
const nudge = (seconds) => (videoRef.current.currentTime = Math.min(Math.max(videoRef.current.currentTime + seconds, 0), duration))
const louder = (step) => (videoRef.current.volume = Math.min(Math.max(videoRef.current.volume + step, 0), 1))

// …
const onKeyDown = (event) => {
  if (event.target !== event.currentTarget) return // csak ha maga a lejátszó van fókuszban
  const actions = {
    ' ': toggle,
    k: toggle,
    m: () => (videoRef.current.muted = !videoRef.current.muted),
    f: toggleFullscreen,
    ArrowLeft: () => nudge(-5),
    ArrowRight: () => nudge(5),
    ArrowUp: () => louder(0.1),
    ArrowDown: () => louder(-0.1),
  }
  const action = actions[event.key.length === 1 ? event.key.toLowerCase() : event.key]
  if (action) {
    event.preventDefault() // a szóköz és a nyilak ne görgessék az oldalt
    action()
  }
}

// …a külső div: <div className="video__player" ref={boxRef} tabIndex={0} onKeyDown={onKeyDown}>
```

A `Math.min(Math.max(x, 0), limit)` egy számot 0 és egy határ között tart ("befogás"). Egy műveletet a billentyű neve alapján egy objektumban megkeresni
egy hosszú `if`-lánc helyett való.

:::check Ellenőrzés
Kattints a képre (elindul, és a doboz zöld keretet kap), aztán: a szóköz szünetel, a ← és → 5 másodpercet ugrik, a ↑ és ↓ a hangerőt
változtatja, az M némít, az F teljes képernyőre vált. Tabulálj a hangerőcsúszkára, és nyomd a ←-t: a csúszkát mozgatja, nem a videót. Commit.
:::

## Haladó szint {level=3}

### Lejátszási lista

Három klip, egy lista a választáshoz, és ha az egyik véget ér, a következő indul. Az aktuális klip állapot az `App`-ban; a lejátszó
`key={clip.id}`-t kap: egy másik `key` miatt a React **új** lejátszóként kezeli, így minden benne (idő, sebesség, ...) frissen indul az
új klipnél, anélkül hogy bármit nullázó kód kellene. Az `onEnded` egy prop, amit a lejátszó hív, így a lejátszónak nem kell tudnia a listákról.

```jsx file=src/App.jsx
import { useState } from 'react'

// …az App-ban:
const [index, setIndex] = useState(0)
const [autoPlay, setAutoPlay] = useState(false) // az első klip kattintásra vár; a következők maguktól indulnak

const choose = (next) => {
  setIndex(next)
  setAutoPlay(true)
}

// …a JSX-ben:
<Player key={CLIPS[index].id} clip={CLIPS[index]} autoPlay={autoPlay} onEnded={() => index < CLIPS.length - 1 && choose(index + 1)} />

<ul className="video__list">
  {CLIPS.map((clip, i) => (
    <li key={clip.id}>
      <button type="button" className="video__item" aria-current={i === index} onClick={() => choose(i)}>
        {clip.title}
      </button>
    </li>
  ))}
</ul>
```

A `Player`-ben fogadd a propokat, `function Player({ clip, autoPlay, onEnded })`, és add át a videónak: `autoPlay={autoPlay}` és
`onEnded={onEnded}`. Az `aria-current` megjelöli az aktuális elemet a képernyőolvasóknak; a CSS a kinézethez is használja.

:::check Ellenőrzés
Kattints a "Sunset"-re: azonnal elindul. Hagyd véget érni az "Aurora"-t: a "Sunset" magától kezdődik, és az utolsó után megáll.
:::

### Felirat

A felirat a videón belüli **sáv** (track): `<track kind="subtitles" src="…vtt" srclang="en" label="English" default />`. A `.vtt` fájl sima
szöveg: egy felirat egy időtartomány és egy sor (nyisd meg a `public/clips/aurora.vtt` fájlt és olvasd el). A böngésző rajzolja ki őket; a mi dolgunk egy gomb a
be- és kikapcsoláshoz, a videó `textTracks` listáján át, és egy effekt, ami érvényesíti az állapotot:

```jsx file=src/components/Player.jsx
const [captions, setCaptions] = useState(true)

useEffect(() => {
  const track = videoRef.current.textTracks[0]
  if (track) track.mode = captions ? 'showing' : 'hidden'
}, [captions, clip])

// …a <video> elemen belül:
<track kind="subtitles" src={clip.subtitles} srcLang="en" label="English" default />

// …a vezérlők között:
<button type="button" className="video__control" aria-pressed={captions} onClick={() => setCaptions(!captions)}>
  Felirat
</button>
```

:::check Ellenőrzés
Játssz le egy klipet: alul egy sor változik kétmásodpercenként. A "Felirat" elrejti és megmutatja őket.
:::

### Folytatás, és kép a képben

Ha a néző a közepén távozik és visszajön, a klipnek onnan kell folytatódnia. Minden klip helyzetét az `id`-ja szerint mentjük a
`localStorage`-ba az `onTimeUpdate`-ből, és akkor használjuk fel, amikor a klip kész (`onLoadedMetadata`), kivéve, ha majdnem végig nézték:

```jsx file=src/components/Player.jsx
const [progress, setProgress] = useLocalStorage('video-progress', {})

// …a <video> két kezelője így alakul:
const onLoadedMetadata = () => {
  setDuration(videoRef.current.duration)
  const saved = progress[clip.id]
  if (saved && saved < videoRef.current.duration - 1) videoRef.current.currentTime = saved
}
const onTimeUpdate = () => {
  setTime(videoRef.current.currentTime)
  setProgress((old) => ({ ...old, [clip.id]: videoRef.current.currentTime }))
}

// …a <video> elemen a két korábbi nyílfüggvény helyére pedig:
onLoadedMetadata={onLoadedMetadata}
onTimeUpdate={onTimeUpdate}
```

(Importáld a `useLocalStorage`-et a `../useLocalStorage.js` fájlból: úgy működik, mint a `useState`, de az értéket a megadott néven a böngészőbe is elmenti.) Az utolsó funkció a **kép a képben**: egy kis lebegő ablak, ami a többi
ablak fölött marad. Egyetlen böngészőmetódus, a `requestPictureInPicture()`, és egy gomb, ami csak ott létezik, ahol a böngésző támogatja:

```jsx file=src/components/Player.jsx
{document.pictureInPictureEnabled && (
  <button type="button" className="video__control" onClick={() => videoRef.current.requestPictureInPicture()}>
    Kép a képben
  </button>
)}
```

:::check Ellenőrzés
Nézd meg az "Ocean" felét, frissíts, és kattints újra az "Ocean"-re a listában: nagyjából ott folytatódik, ahol abbahagytad. Egy végigjátszott klip az elejéről kezdődik. Ahol a
kép a képben támogatott, a gomb kis ablakba emeli ki a videót.
:::

:::try Próbáld ki
Adj hozzá számbillentyűket: az 1–9 a klip 10–90%-ára ugrik, mint a nagy lejátszóknál (még egy bejegyzés az `actions` objektumban, a
`videoRef.current.duration` felhasználásával). Vagy adj egy "Ismétlés" gombot, ami a videó `loop` tulajdonságát állítja, vagy egy bélyegképsort a
lejátszási listához a poszterrel. A lejátszó alatti sor a billentyűparancsokkal segít az új látogatóknak.
:::

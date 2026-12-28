# Mit építünk?

Egy pénznemváltó: beírsz egy összeget, kiválasztasz két pénznemet, és látod, mennyit ér. Kis appnak látszik, de ez az első, ahol az
oldalad egy **szerverrel** beszélget: az árfolyamok nincsenek a kódodban, valahonnan máshonnan jönnek, és ez a "valahonnan"
lehet lassú, elromolhat, vagy mást mondhat, mint vártad. Itt tanulod meg a `fetch`-et, a "betöltés" és a "hiba" állapotát, és a
saját `useFetch` hookodat.

A szerver kamu: a `src/fakeApi.js` úgy válaszol, mint egy igazi árfolyamszolgáltatás, késleltetéssel és néha hibával, és az egész a
böngésződben fut. A `fakeFetch`-csel hívod meg, ami pontosan úgy használható, mint a `fetch`, így abban a pillanatban, amikor igazi
szolgáltatásra váltasz, csak a cím változik.

:::levels
- Két pénznem, egy összeg, és átváltás fix árfolyamtáblával. | kb. 1,5 óra
- Élő árfolyamok a szerverről saját `useFetch` hookkal, betöltés és hiba állapot, csere gomb. | kb. 2 óra
- Az utolsó ismert árfolyam mentése arra az esetre, ha a szerver hibázik, és kedvenc pénznempárok. | kb. 1,5 óra
:::

**Jó, ha ismered (ajánlott, nem kötelező):** komponensek, props, állapot, `useEffect`, adatmentés `localStorage`-ba. Mindegyiket elmagyarázzuk, amikor először előkerül.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 14-currency-converter/start https://github.com/mazsola739/rika-mentoring.git currency-converter
cd currency-converter
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `currency-converter` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldal a "Currency Converter" címet mutatja. A `src/App.css` kész, és az alább használt osztályneveket (`currency`,
`currency__card`, …) formázza. A `src/currencies.js` egy pénznemtáblát tartalmaz; a `src/fakeApi.js` a kamu szerver, a
`src/useLocalStorage.js` pedig egy kész [[hook]], amely úgy működik, mint a `useState`, de az értéket a böngészőbe is elmenti. Az utolsó kettőt a magasabb szinteken használjuk.
:::

### Az összeg és a pénznemek

Három adat változik, ahogy a felhasználó gépel: az összeg, a pénznem, **amiből** váltunk, és az, **amibe**. Mindegyik egy-egy
[[állapot|state]]: `useState`-tel készült érték, amelyet a komponens megjegyez, és ha megváltozik, a képernyő újrarajzolódik. Az összeget szövegként tartjuk: gépelés közben a mező lehet `""` vagy `"1."`, és egy szám ezt nem tudja
kifejezni. A két pénznemmező ugyanaz a legördülő, ezért csinálunk hozzá egy kis komponenst. Hozd létre a
`src/components/CurrencySelect.jsx` fájlt:

```jsx file=src/components/CurrencySelect.jsx
import { CURRENCIES } from '../currencies.js'

function CurrencySelect({ label, value, onChange }) {
  return (
    <label className="currency__field">
      {label}
      <select className="currency__input" value={value} onChange={(event) => onChange(event.target.value)}>
        {CURRENCIES.map((code) => (
          <option key={code} value={code}>
            {code}
          </option>
        ))}
      </select>
    </label>
  )
}

export default CurrencySelect
```

A komponens semmit sem tud az átváltásról: megkapja az aktuális `value`-t és egy `onChange` függvényt, amit az új kóddal hív
meg. Ez a kettő [[prop|props]]: bemenet, amelyet a komponens attól kap, aki használja. Ez egy **vezérelt** legördülő: a kapott értéket mutatja, és minden változást jelez. Az `<option>`-ök `key`-e egyedi érték, amelyről a React megkülönbözteti a lista elemeit. Használd az `App`-ban:

```jsx file=src/App.jsx mark=1,3,6-8,13-25
import { useState } from 'react'
import './App.css'
import CurrencySelect from './components/CurrencySelect.jsx'

function App() {
  const [amount, setAmount] = useState('100')
  const [from, setFrom] = useState('EUR')
  const [to, setTo] = useState('HUF')

  return (
    <main className="currency">
      <h1 className="currency__title">Pénznemváltó</h1>
      <div className="currency__card">
        <label className="currency__field">
          Összeg
          <input
            className="currency__input"
            type="number"
            min="0"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
          />
        </label>
        <div className="currency__row">
          <CurrencySelect label="Ebből" value={from} onChange={setFrom} />
          <CurrencySelect label="Ebbe" value={to} onChange={setTo} />
        </div>
      </div>
    </main>
  )
}

export default App
```

:::check Ellenőrzés
Megjelenik két legördülő és egy összegmező. Változtasd őket: reagálnak, de még nem váltunk át semmit.
:::

### Az átváltás

A `src/currencies.js` táblája azt mondja meg, mennyit ér **egy euró** minden pénznemben (`HUF: 392` azt jelenti: 1 EUR = 392 HUF).
Bármelyik pénznemből bármelyikbe az eurón keresztül jutunk: osztunk azzal, amennyit egy euró az "ebből" pénznemben ér, és szorzunk az
"ebbe" pénznem értékével. Az eredményt nem tesszük állapotba: a már meglévő három értékből mindig kiszámolható, ezért minden
rajzoláskor egyszerűen kiszámoljuk. (Ami más állapotból kiszámolható érték, az **származtatott**; ha azt is tárolnánk, két dolgot
kellene szinkronban tartanunk.)

```jsx file=src/App.jsx
import { PER_EUR } from './currencies.js'

// …az App-ban, a három useState sor után:

const rate = PER_EUR[to] / PER_EUR[from]
const result = Number(amount) * rate

// …a JSX-ben, a kártyán belül, a legördülők sora után:
<p className="currency__result">
  {result.toLocaleString(undefined, { maximumFractionDigits: 2 })} {to}
</p>
<p className="currency__note">
  1 {from} = {rate.toFixed(4)} {to}
</p>
```

A `toLocaleString` úgy írja ki a számot, ahogy a látogató böngészője szereti (ezres tagolás, tizedesvessző vagy pont), a
`maximumFractionDigits: 2` pedig legfeljebb két tizedest hagy.

:::check Ellenőrzés
100 EUR HUF-ban 39 200 HUF-ot mutat. Változtasd az összeget és a pénznemeket: a válasz azonnal követi. Válaszd mindkét oldalon
ugyanazt a pénznemet: az árfolyam 1. Ürítsd ki az összeget: a válasz 0 (az üres szövegből 0 szám lesz).
:::

:::mistake Gyakori hiba
Az összeget az elejétől számként tartani, `useState(100)`, és `setAmount(Number(event.target.value))`-t írni. A mező ekkor nem
lehet üres, miközben újraírod: az üres szövegből `0` lesz, és a `0` visszaugrik a mezőbe. Tartsd a szöveget az állapotban, és
csak ott alakítsd számmá, ahol számolsz.
:::

A kezdő szint kész: commitold.

## Középső szint {level=2}

### Kérdezzük a szervert

Egy fix tábla másnapra elavul. A valódi árfolyamok változnak, ezért szerverről kell jönniük. A `fetch` kér valamit egy szervertől, és
egy **ígéretet** (promise) ad vissza: egy értéket, ami később érkezik meg. Mi a `fakeFetch`-et használjuk, ami ugyanez, kamu
szerverrel a háttérben. Először próbáld ki kísérletként (az `App.jsx`-ben, aztán töröld):

```jsx file=src/App.jsx
import { fakeFetch } from './fakeApi.js'

// …az App-ban, egy pillanatra:
fakeFetch('/api/rates?base=EUR')
  .then((res) => res.json())
  .then((data) => console.log(data))
```

Nyisd meg a konzolt (++F12++): egy pillanat múlva ilyen objektumot látsz: `{ base: 'EUR', date: '…', rates: { USD: 1.08, … } }`. Két
dolgot vegyél észre. A válasz nem azonnali: egy ideig **nincs** mit mutatni, ezért az appnak kell egy "betöltés" állapot. És el is
romolhat, ezért kell egy "hiba" állapot. Minden szerverrel beszélő képernyőnek van három állapota: betöltés, hiba, kész.

:::concept API-kulcs és a környezet
A valódi szolgáltatások gyakran **API-kulcsot** kérnek: egy hosszú titkos szöveget, ami megmondja, ki kérdez. A kulcsot soha ne
írd a kódba: a kód GitHubra kerül, és a böngészőben futó oldal mindenkinek megmutatja a kulcsát. A szokásos hely egy `.env`
nevű fájl, ami kimarad a gitből, és `import.meta.env.VITE_RATES_KEY` néven olvasható. Még így is csak a repóból van elrejtve a
kulcs, a látogatók elől nem. Ennek a leckének a szervere nem kér kulcsot, így nincs mit rejteni.
:::

### Egy `useFetch` hook

Minden adatot töltő képernyő ugyanazt ismétli: elindítja a betöltést, megjegyzi a választ vagy a hibát, és figyelmen kívül hagyja a
túl későn érkező választ. Ahelyett, hogy újra meg újra megírnánk, tegyük egy [[saját hook|custom hook]]ba. Hozd létre a
`src/useFetch.js` fájlt:

```jsx file=src/useFetch.js
import { useEffect, useState } from 'react'
import { fakeFetch } from './fakeApi.js'

// Betölt egy JSON-t az `url`-ről, és megmondja, tart-e még a betöltés vagy hibázott.
// Ha az url null, nem tölt be semmit. A `reload()` újra kérdez.
export function useFetch(url) {
  const [state, setState] = useState({ data: null, loading: url !== null, error: null })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (url === null) {
      setState({ data: null, loading: false, error: null })
      return
    }
    let ignore = false // igaz lesz, ha a válasz előtt megváltozott az url
    setState((old) => ({ ...old, loading: true, error: null }))
    fakeFetch(url)
      .then(async (res) => {
        const body = await res.json()
        if (!res.ok) throw new Error(body.message)
        return body
      })
      .then((data) => {
        if (!ignore) setState({ data, loading: false, error: null })
      })
      .catch((error) => {
        if (!ignore) setState({ data: null, loading: false, error: error.message })
      })
    return () => {
      ignore = true
    }
  }, [url, attempt])

  return { ...state, reload: () => setAttempt((n) => n + 1) }
}
```

Olvasd el lassan, ebben van az egész lecke. A saját hook egy `use`-zal kezdődő nevű függvény, amely más hookokat használ. A [[useEffect]] a rajzolás után futtat kódot; itt akkor fut, amikor az `url` változik (és amikor az `attempt`, így működik a
`reload`: egy szám megváltoztatásával kérdez újra). A válasz `ok` értéke `false` hibás státusznál (400, 404, 503), és a `fetch`
ilyenkor **nem** dob hibát, ezért magunk ellenőrizzük a `res.ok`-ot, és dobjuk a szerver üzenetét. A `.catch` egy helyen gyűjti
az összes hibát.

Az `ignore` jelző egy versenyhelyzetet kezel: kiválasztod az USD-t, aztán gyorsan a GBP-t. Két kérés fut, és az USD válasza
érkezhet a GBP-é **után**. Amikor az `url` változik, a React előbb lefuttatja a takarító függvényt (`ignore = true`), így a régi
kérés válasza kidobódik.

:::check Ellenőrzés
A képernyőn még nem változik semmi, a hookot nem használjuk. Győződj meg róla, hogy nincs piros hiba a konzolon.
:::

### Betöltés, hiba és valódi árfolyamok

Cseréld le a fix táblát a szerver árfolyamaira. A kérés alap-pénzneme az "ebből" pénznem, így a szerver azt válaszolja, mennyit ér
egy `from` az összes többi pénznemben, vagyis az árfolyam `data.rates[to]`. Változtasd az `App`-ot:

```jsx file=src/App.jsx
import { useFetch } from './useFetch.js'

// …az App-ban, a PER_EUR sorok helyett:
const { data, loading, error, reload } = useFetch(`/api/rates?base=${from}`)
const rates = data?.base === from ? data.rates : null
const rate = from === to ? 1 : rates?.[to]
const result = rate === undefined || rate === null ? null : Number(amount) * rate
```

A `data?.base === from` azt biztosítja, hogy az árfolyamok az **most** választott pénznemhez tartoznak: amíg egy új kérés tölt, a `data`
még a régi válasz. A szerver nem sorolja fel magát az alap-pénznemet (1 EUR = 1 EUR), ezért az azonos pénznem esetét kézzel
kezeljük. A JSX-ben az eredmény része most háromféle lehet:

```jsx file=src/App.jsx mark=1-6,7-12
{error && (
  <p className="currency__error">
    Nem sikerült az árfolyamokat betölteni: {error}{' '}
    <button type="button" className="currency__chip" onClick={reload}>Újra</button>
  </p>
)}
{result === null && loading && <p className="currency__status">Árfolyamok betöltése…</p>}
{result !== null && (
  <>
    <p className="currency__result">{result.toLocaleString(undefined, { maximumFractionDigits: 2 })} {to}</p>
    <p className="currency__note">1 {from} = {rate.toFixed(4)} {to}</p>
  </>
)}
```

Hogy a hibaállapotot lásd anélkül, hogy a balszerencsére várnál, tedd a kamu szervert gyakran hibássá. Írd ezt az `src/App.jsx` legelejére,
az importok alá, és **utána töröld**:

```jsx file=src/App.jsx
import { fakeApi } from './fakeApi.js'

fakeApi.config({ failRate: 0.5 }) // a kérések fele 503-as hibával elbukik
```

:::check Ellenőrzés
Töltsd újra az oldalt: egy pillanatra "Árfolyamok betöltése…", aztán a válasz. Válts pénznemet: újabb rövid betöltés, és a régi
szám nem látszik az új pénznemnél. A `failRate: 0.5` mellett gyakran látod a piros dobozt, és az "Újra" újra kérdez. Ha végeztél,
töröld a `fakeApi.config` sort.
:::

:::mistake Gyakori hiba
A `res.ok` elfelejtése. A `fetch` csak akkor bukik el magától, ha nincs hálózat. A 404-es vagy 503-as válasz egy "sikeres" kérés hibás
tartalommal, és az app az üzenet helyett `undefined`-ot mutatna. Mindig ellenőrizd a `res.ok`-ot (vagy tedd egyszer a hookba, ahogy mi
tettük).
:::

### Csere

Az emberek folyton meg akarják fordítani az irányt. Egy gomb, ami felcseréli a két pénznemet, két állapotfrissítés egy
eseménykezelőben:

```jsx file=src/App.jsx mark=1-4,8-10
const swap = () => {
  setFrom(to)
  setTo(from)
}

// …a JSX-ben, a két select között:
<div className="currency__row">
  <CurrencySelect label="Ebből" value={from} onChange={setFrom} />
  <button type="button" className="currency__swap" aria-label="Pénznemek cseréje" onClick={swap}>
    ⇄
  </button>
  <CurrencySelect label="Ebbe" value={to} onChange={setTo} />
</div>
```

A `setFrom(to)` és a `setTo(from)` is **ennek** a rajzolásnak az értékeit olvassa, ezért jól cserélnek (az állapotfrissítések a
kezelő végén együtt érvényesülnek). Az `aria-label` nevet ad a csak jelből álló gombnak a képernyőolvasóknak.

:::check Ellenőrzés
Kattints a ⇄ gombra: az EUR → HUF HUF → EUR lesz, az új alap-pénznemnél rövid betöltéssel. Commitold a középső szintet.
:::

## Haladó szint {level=3}

### Az utolsó ismert árfolyam

Egy váltó, ami semmit sem mutat, ha a szerver akadozik, rossz váltó. Jobbat is tudunk: minden jó választ elmentünk a böngészőben,
és ha a szerver hibázik (vagy még tölt), a mentettet mutatjuk, jól láthatóan megjelölve. Tegyük egy saját hookba, hogy az `App`
egyszerű maradjon. Hozd létre a `src/useRates.js` fájlt:

```jsx file=src/useRates.js mark=1-3,8-9,11-13,15-23
import { useEffect } from 'react'
import { useFetch } from './useFetch.js'
import { useLocalStorage } from './useLocalStorage.js'

// Egy alap-pénznem árfolyamai. Minden jó választ elmentünk a böngészőben;
// amíg a szerver lassú vagy hibázik, az utolsó mentett választ használjuk.
export function useRates(base) {
  const { data, loading, error, reload } = useFetch(`/api/rates?base=${base}`)
  const [saved, setSaved] = useLocalStorage('currency-last-rates', {})
  const fresh = data?.base === base ? data : null

  useEffect(() => {
    if (fresh) setSaved((old) => ({ ...old, [base]: fresh }))
  }, [fresh, base, setSaved])

  const shown = fresh ?? saved[base] ?? null
  return {
    rates: shown?.rates ?? null,
    date: shown?.date ?? null,
    loading,
    stale: !fresh && shown !== null,
    error: shown ? null : error,
    reload,
  }
}
```

A `saved` egy objektum alap-pénznemenként egy bejegyzéssel (`{ EUR: {…}, USD: {…} }`). Egy hook használhat más hookokat: a `useRates`
a `useFetch`-ből és a `useLocalStorage`-ból épül. A `fresh ?? saved[base] ?? null` azt jelenti: "az új válasz, vagy ha az nincs, a
mentett, vagy ha az sincs, semmi". Csak akkor jelzünk `error`-t, ha egyáltalán nincs mit mutatni. Az `App`-ban egy sor váltja a
`useFetch`-et és a `rates` sort, az eredmény alatti megjegyzés pedig megmondja, honnan van a szám:

```jsx file=src/App.jsx mark=1,3,6-8
import { useRates } from './useRates.js'

// …az App-ban, a useFetch és a rates sorok helyett:
const { rates, date, loading, stale, error, reload } = useRates(from)

// …a JSX-ben, az árfolyam-megjegyzés alatt:
{date && (
  <p className="currency__note">{stale ? `Mentett árfolyam (${date}), amíg a szerver nem válaszol.` : `Árfolyam: ${date}`}</p>
)}
```

:::check Ellenőrzés
Használj egy párt (EUR → USD), hagyd betölteni. Töltsd újra az oldalt, és tedd vissza egy pillanatra a
`fakeApi.config({ failRate: 1 })` sort: az eredmény továbbra is látszik, a "Mentett árfolyam" megjegyzéssel, piros doboz nélkül.
Válassz egy alap-pénznemet, amit még sosem töltöttél be: most megjelenik a hibadoboz, mert nincs mentve semmi. Ezután töröld a
`config` sort.
:::

### Kedvenc párok

Aki minden nap EUR-t vált HUF-ra, nem akar minden alkalommal két legördülőt beállítani. A böngészőben tárolt kedvenc párok listája
egy kattintásra adja. Egy pár egy rövid szöveg, `"EUR-HUF"`, a lista tehát szövegek tömbje. Az `App`-ban:

```jsx file=src/App.jsx
import { useLocalStorage } from './useLocalStorage.js'

// …az App-ban:
const [favorites, setFavorites] = useLocalStorage('currency-favorites', [])
const pair = `${from}-${to}`
const isFavorite = favorites.includes(pair)

const saveFavorite = () => setFavorites([...favorites, pair])
const applyPair = (value) => {
  const [a, b] = value.split('-')
  setFrom(a)
  setTo(b)
}
```

A `split('-')` a `"EUR-HUF"`-ot `['EUR', 'HUF']`-ra vágja, a két darabot pedig rögtön szétbontjuk az `a` és `b` változóba. Aztán a kártya
alatt egy második kártya mutatja a listát:

```jsx file=src/App.jsx
<section className="currency__card">
  <h2 className="currency__note">Kedvenc párok</h2>
  <div className="currency__favorites">
    {favorites.length === 0 && <span className="currency__note">Még nincs kedvenc pár.</span>}
    {favorites.map((value) => (
      <button key={value} type="button" className="currency__chip" onClick={() => applyPair(value)}>
        {value.replace('-', ' → ')}
      </button>
    ))}
  </div>
  <button type="button" className="currency__button currency__button--ghost" disabled={isFavorite || from === to} onClick={saveFavorite}>
    {isFavorite ? 'Mentve' : 'Pár mentése'}
  </button>
</section>
```

Maga a pár a `key`: egyedi a listában, mert a "Mentés" gomb le van tiltva, ha a pár már ott van.

:::check Ellenőrzés
Mentsd az EUR → HUF párt, majd az USD → JPY-t. Kattints az első gombra: mindkét legördülő átáll. Töltsd újra az oldalt: a gombok még
ott vannak. A mentés gomb "Mentve"-t mutat egy már listában lévő párnál, és le van tiltva, ha mindkét oldalon ugyanaz a pénznem.
:::

:::try Próbáld ki
Egy gomb a kedvenc törlésére (a `filter` egy nélküle lévő új listát ad). Vagy mutasd meg az eredményt egyszerre öt pénznemben egyetlen
kérésből: a válasz már az alap összes árfolyamát tartalmazza, elég egy `useRates` hívás. Egy valódi 30 napos grafikonhoz olyan szerver
kell, ami múltbeli árfolyamot is ad; igazi szolgáltatással még egy `useFetch` hívást adnál hozzá, és a pontokat kis oszlopokként
rajzolnád ki.
:::

# Mit építünk?

Egy **többlépéses űrlap**: egy hosszú mezőhalmaz helyett egy rövid jelentkezést lépésekre bontunk (rólad, a csomagod, befejezés), Vissza és Tovább gombokkal, előrehaladásjelzővel és egy
összegzéssel a végén, küldés előtt. A hosszú űrlapok elriasztják az embereket, a rövid lépések nem, ezért ez nagyon gyakori minta. Fejlesztőként a lecke arról szól, hol **él** az adat, hogyan **ellenőrizd**
lépésenként, és hogyan végzi el a munka nagy részét két könyvtár, a React Hook Form és a Zod.

Az űrlap egy képzeletbeli klubba jelentkezik. A végén a kurzus kamu szerverének küldi az adatot (`/api/signups`).

:::levels
- Három lépés Vissza / Tovább gombokkal, az összes válasz egy helyen, és egy összegzés a végén. | kb. 2 óra
- Minden lépés ellenőrzése, mielőtt tovább lehet menni, hibaüzenetek és egy előrehaladásjelző. | kb. 2 óra
- Ugyanez az űrlap React Hook Form-mal és Zoddal, egy mező, ami csak bizonyos csomagoknál jelenik meg, egy mentett piszkozat és a szervernek küldés. | kb. 2,5 óra
:::

**Jó, ha előtte ismered** (ajánlott, de nem kötelező): vezérelt mezők, állapot, `useEffect` és `fetch`.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 22-multi-step-form/start https://github.com/mazsola739/rika-mentoring.git multi-step-form
cd multi-step-form
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `multi-step-form` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldal a "Multi-Step Form" címet mutatja. A `src/App.css` kész (osztályok: `steps`, `steps__card`, `steps__progress`, …). A
feladat `package.json` fájlja felsorolja a `react-hook-form`-ot, a `zod`-ot és a `@hookform/resolvers`-t; az `npm install` letöltötte őket, a haladó szinten használjuk.
A `src/fakeApi.js` (a kamu szerver) és a `src/useLocalStorage.js` is ott van.
:::

### Az összes válasz egy helyen

Az űrlapnak hat válasza van: `name`, `email`, `plan`, `guests`, `notes` és `agree`. A felhasználó lépések között mozog, és az 1. lépésben adott válasznak meg kell maradnia, amikor az 1. lépés nincs a
képernyőn. A válaszok tehát nem élhetnek egy lépés **belsejében**: ha egy lépés már nem látszik, az állapota elmegy. A **szülőben**, az `App`-ban élnek, egy objektumban, az aktuális lépés számával együtt; a lépések
csak az értékeket és egy függvényt kapnak az egyik megváltoztatására. (Az **állapot** olyan adat, amire a komponens emlékszik, a `useState` hozza létre; ha változik, a React újrarajzol. Amit a szülő a gyereknek átad, az a gyerek **propjai**.)

```jsx file=src/App.jsx mark=1-2,4-5,7-8,10-11,13-14
import { useState } from 'react'
import './App.css'

const EMPTY = { name: '', email: '', plan: 'basic', guests: 1, notes: '', agree: false }

function App() {
  const [step, setStep] = useState(0) // a 0, 1, 2 a mezők, a 3 az összegzés
  const [data, setData] = useState(EMPTY)

  // Egy választ változtat, a többit megtartja: { ...data, name: 'Ann' }.
  const update = (field, value) => setData({ ...data, [field]: value })

  return (
    <main className="steps">
      <h1 className="steps__title">Többlépéses űrlap</h1>
    </main>
  )
}

export default App
```

A `[field]: value` **számított tulajdonság**: a tulajdonság neve nincs kiírva, hanem a `field` változó értéke, így egyetlen függvény bármelyik választ módosíthatja.

### Három lépés

Minden lépés egy kis komponens a mezőivel. **Vezéreltek**: az érték a `data`-ból jön, a változás az `onChange`-en át megy fel. Először a `src/components/Steps.jsx` az első kettővel:

```jsx file=src/components/Steps.jsx
export function AboutStep({ data, onChange }) {
  return (
    <fieldset className="steps__fields">
      <label className="steps__field">
        Név
        <input className="steps__input" value={data.name} onChange={(event) => onChange('name', event.target.value)} />
      </label>
      <label className="steps__field">
        E-mail
        <input className="steps__input" type="email" value={data.email} onChange={(event) => onChange('email', event.target.value)} />
      </label>
    </fieldset>
  )
}

const PLANS = { basic: 'Alap: ingyenes', plus: 'Plusz: havi hírlevél', pro: 'Pro: hírlevél és meghívók' }

export function PlanStep({ data, onChange }) {
  return (
    <fieldset className="steps__fields">
      <legend className="steps__field">Csomag</legend>
      <div className="steps__plans">
        {Object.keys(PLANS).map((name) => (
          <label key={name} className="steps__plan">
            <input type="radio" name="plan" value={name} checked={data.plan === name} onChange={() => onChange('plan', name)} />
            {PLANS[name]}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
```

A `fieldset` összetartozó mezőket csoportosít, a `legend` pedig megnevezi a csoportot, ami a rádiógombok helyes jelölése (a képernyőolvasó minden opció előtt felolvassa, hogy "Csomag"). Ugyanebben a fájlban az utolsó lépés
egy textarea-val és egy jelölőnégyzettel (aminek a vezérelt propja a `checked`, nem a `value`), és az összegzés:

```jsx file=src/components/Steps.jsx
export function FinishStep({ data, onChange }) {
  return (
    <fieldset className="steps__fields">
      <label className="steps__field">
        Megjegyzés (nem kötelező)
        <textarea className="steps__input" rows={3} value={data.notes} onChange={(event) => onChange('notes', event.target.value)} />
      </label>
      <label className="steps__check">
        <input type="checkbox" checked={data.agree} onChange={(event) => onChange('agree', event.target.checked)} />
        Elfogadom a klub szabályait
      </label>
    </fieldset>
  )
}

export function Summary({ data }) {
  return (
    <dl className="steps__summary">
      <dt>Név</dt>
      <dd>{data.name}</dd>
      <dt>E-mail</dt>
      <dd>{data.email}</dd>
      <dt>Csomag</dt>
      <dd>{PLANS[data.plan]}</dd>
      <dt>Megjegyzés</dt>
      <dd>{data.notes || '-'}</dd>
    </dl>
  )
}
```

(A `guests` válasz a haladó szinten csatlakozik.) A `dl` (definíciós lista) a "címke: érték" párok megfelelő eleme.

### Vissza, Tovább és Küldés

Az `App` választja ki a mutatott lépést, a gombok pedig a lépésszámot változtatják. Az utolsó lépésben a gomb "Elküldés", küldés után pedig egy köszönet:

```jsx file=src/App.jsx
import { AboutStep, FinishStep, PlanStep, Summary } from './components/Steps.jsx'

// …az App-ban, még egy állapot:
const [sent, setSent] = useState(false)

// …a JSX-ben, a cím után:
<form className="steps__card" onSubmit={(event) => { event.preventDefault(); setSent(true) }}>
  {sent ? (
    <p className="steps__done">Köszönjük! Megkaptuk a jelentkezésedet.</p>
  ) : (
    <>
      {step === 0 && <AboutStep data={data} onChange={update} />}
      {step === 1 && <PlanStep data={data} onChange={update} />}
      {step === 2 && <FinishStep data={data} onChange={update} />}
      {step === 3 && <Summary data={data} />}
      <div className="steps__nav">
        <button type="button" className="steps__button steps__button--ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>
          Vissza
        </button>
        {step < 3 ? (
          <button key="next" type="button" className="steps__button" onClick={() => setStep(step + 1)}>Tovább</button>
        ) : (
          <button key="send" type="submit" className="steps__button">Elküldés</button>
        )}
      </div>
    </>
  )}
</form>
```

Figyeld a gombok **típusát**: a Vissza és a Tovább `type="button"` (csak a lépést váltják), és csak az utolsó `type="submit"`. Egy űrlapban lévő típus nélküli gomb
elküldené az űrlapot. A két `key` azért kell, hogy a React ne ugyanazt a gombot alakítsa át: nélkülük a 3. lépés "Tovább" gombja még a kattintás közben "Elküldés" gombbá válna, és az összegzés kimaradna.

:::check Ellenőrzés
Írj be egy nevet és e-mailt, kattints a Tovább gombra, válassz csomagot, Tovább, pipáld be a jelölőnégyzetet, Tovább: az összegzés mindent mutat. Kattints kétszer a Vissza gombra: a név és az e-mail még a mezőkben van (a válaszok az `App`-ban élnek).
Az "Elküldés" a köszönetet mutatja. Commitold a kezdő szintet.
:::

:::mistake Gyakori hiba
Minden lépésnek saját `useState`-et adni a mezőihez. Működik, amíg meg nem nyomod a Vissza gombot: a lépés **eltűnik** az oldalról, amikor elhagyod, és vele együtt az állapota. Aminek túl kell élnie egy lépésváltást,
az egy olyan szülőbe való, ami marad.
:::

## Középső szint {level=2}

### Egy lépés ellenőrzése

Most egy üres név egészen az összegzésig eljut. Minden lépésnek szabályok kellenek, amiket **ellenőrzünk, mielőtt tovább lehetne menni**. A szabályok egy sima függvény, ami megkapja a lépést és az
adatot, és egy problémaobjektumot ad vissza (`{}`, ha minden rendben). Hozd létre a `src/validate.js` fájlt:

```jsx file=src/validate.js
// Egy lépés problémái, { mező: 'üzenet' } alakban. Az üres objektum azt jelenti: minden rendben.
export function validate(step, data) {
  const errors = {}
  if (step === 0) {
    if (data.name.trim().length < 2) errors.name = 'Legalább 2 karakter kell.'
    if (!/^\S+@\S+\.\S+$/.test(data.email)) errors.email = 'Adj meg egy érvényes e-mail-címet.'
  }
  if (step === 2 && !data.agree) errors.agree = 'A folytatáshoz el kell fogadnod.'
  if (step === 2 && data.notes.length > 200) errors.notes = 'Legfeljebb 200 karakter.'
  return errors
}
```

Az e-mail ellenőrzés egy durva [[reguláris kifejezés|regular expression]]: valami, egy `@`, valami, egy pont, valami, szóközök nélkül. A valódi címek nagyon sokfélék, ezért csak a tipikus elírásokat fogjuk el.
Az `App`-ban a "Tovább" gomb lefuttatja az ellenőrzést, a problémákat állapotban tartja, és csak akkor lép tovább, ha nincs; a "Vissza" törli őket:

```jsx file=src/App.jsx mark=1,3-4,6-11,13-15
import { validate } from './validate.js'

// …az App-ban:
const [errors, setErrors] = useState({})

const next = () => {
  const problems = validate(step, data)
  setErrors(problems)
  if (Object.keys(problems).length === 0) setStep(step + 1)
}
const back = () => {
  setErrors({})
  setStep(step - 1)
}

// …a Vissza az onClick={back}-et, a Tovább az onClick={next}-et használja, a lépések pedig megkapják a problémákat: <AboutStep … errors={errors} />
```

Minden lépés a mezője alatt mutatja az üzenetet. Például az `AboutStep`-ben, a név mező után: `{errors.name && <span className="steps__error">{errors.name}</span>}`, ugyanígy az e-mail alatt, és
a jelölőnégyzet és a textarea alatt a `FinishStep`-ben (add az `errors`-t a három lépés propjaihoz).

:::check Ellenőrzés
Kattints a Tovább gombra üres névvel: piros üzenetek jelennek meg, és maradsz. Írj be egy betűt: ugyanaz. Javítsd ki mindkettőt, és a Tovább halad; Vissza és újra előre: nincsenek régi üzenetek. Az utolsó mezőlépésben a Tovább
jelölőnégyzet nélkül azt mutatja: "A folytatáshoz el kell fogadnod."
:::

### Előrehaladásjelző

Hol vagyok, és hány lépés van hátra? A felhasználónak mindig tudnia kell. Egy rendezett lista mutatja a lépések nevét, az aktuálisnak és a kész lépéseknek osztályt adva (a CSS rajzolja a színes csíkokat).
Az `aria-current="step"` megmondja a képernyőolvasónak, melyik az aktuális:

```jsx file=src/App.jsx mark=1,3-9
const STEPS = ['Rólad', 'Csomag', 'Befejezés', 'Összegzés']

// …az űrlapban, a lépéskomponensek előtt:
<ol className="steps__progress" aria-label="Előrehaladás">
  {STEPS.map((label, i) => (
    <li key={label} className={i === step ? 'is-current' : i < step ? 'is-done' : ''} aria-current={i === step ? 'step' : undefined}>
      {label}
    </li>
  ))}
</ol>
```

:::check Ellenőrzés
Négy csík névvel: az aktuális sötét és félkövér, a mögötted lévők zöldek. Commitold a középső szintet.
:::

## Haladó szint {level=3}

### React Hook Form és Zod

A saját változatunk működik, de nézd meg, mit írtunk: egy állapotobjektumot, egy `update` függvényt, egy vezérelt `value`/`onChange` párt minden mezőre, és egy ellenőrző függvényt. Nagyobb űrlapoknál ez rengeteg
kód, és az egész űrlap újrarajzolása minden billentyűleütésre pazarló. Két könyvtár átveszi:

- A **React Hook Form** maga tartja az értékeket (a mezők szinte "nem vezéreltek" maradnak, így a gépelés nem rajzol újra mindent), és ad egy `register`-t, ami egyetlen sorban köti a mezőt hozzá.
- A **Zod** egy helyen írja le az adat **alakját és szabályait**, egy **sémát**, és olvasható hibákat ad. A `@hookform/resolvers` köti össze a kettőt.

Először a séma, a `src/schema.js` fájlban:

```jsx file=src/schema.js
import { z } from 'zod'

export const PLANS = ['basic', 'plus', 'pro']

export const DEFAULTS = { name: '', email: '', plan: 'basic', guests: 1, notes: '', agree: false }

// Minden lépés mezői: a `trigger` csak ezeket ellenőrzi, amikor a "Tovább" gombot nyomod.
export const STEP_FIELDS = [['name', 'email'], ['plan', 'guests'], ['notes', 'agree']]

export const schema = z.object({
  name: z.string().trim().min(2, 'Legalább 2 karakter kell.'),
  email: z.email('Adj meg egy érvényes e-mail-címet.'),
  plan: z.enum(PLANS),
  guests: z.number({ error: 'A vendégek száma 1 és 10 közötti egész szám legyen.' }).int().min(1).max(10),
  notes: z.string().max(200, 'Legfeljebb 200 karakter.'),
  agree: z.literal(true, { error: 'A folytatáshoz el kell fogadnod.' }),
})
```

Olvasd leírásként: a `name` legalább 2 karakteres szöveg (vágás után), az `email` e-mail, a `plan` háromból az egyik, az `agree` pedig pontosan `true` kell legyen. A `validate.js` fájlra már nincs
szükség (töröld). Az `App` most a `useForm`-ot használja, azzal a resolverrel, ami a sémát az űrlap szabályaivá alakítja:

```jsx file=src/App.jsx
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { DEFAULTS, STEP_FIELDS, schema } from './schema.js'

// …az App-ban, a data állapot, az `update`, a `validate` és az `errors` helyett:
const {
  register,
  handleSubmit,
  trigger,
  watch,
  getValues,
  formState: { errors, isSubmitting },
} = useForm({ resolver: zodResolver(schema), defaultValues: DEFAULTS, mode: 'onTouched' })

// A "Tovább" csak az aktuális lépés mezőit ellenőrzi.
const next = async () => {
  if (await trigger(STEP_FIELDS[step])) setStep(step + 1)
}
```

A `trigger(['name', 'email'])` **csak** ezeket a mezőket ellenőrzi a séma szerint, és `true`-t ad, ha rendben vannak, a többi lépés mezői csendben maradnak, így az 1. lépést nem szidjuk azért, amit a 3. lépés
tartalmaz. A `mode: 'onTouched'` azt jelenti: egy mezőt akkor ellenőriz, amikor elhagyod, aztán minden változásnál. A lépések sokkal rövidebbek lesznek. Cseréld le a `src/components/Steps.jsx` fájlt olyan változatokra, amik
`register`-t és `errors`-t kapnak (a `register('name')` a `name`, `onChange`, `onBlur` és `ref` propokat adja vissza, amik az inputot összekötik, és a `{...}` rászórja őket):

```jsx file=src/components/Steps.jsx mark=1-2,6-8,13-14
import { PLANS } from '../schema.js'

// Minden lépés a saját mezőit mutatja. A `register` köti a mezőt az űrlaphoz, az `errors` tartja az üzeneteket.
export function AboutStep({ register, errors }) {
  return (
    <fieldset className="steps__fields">
      <label className="steps__field">
        Név
        <input className="steps__input" autoComplete="name" {...register('name')} />
        <span className="steps__error">{errors.name?.message}</span>
      </label>
      <label className="steps__field">
        E-mail
        <input className="steps__input" type="email" autoComplete="email" {...register('email')} />
        <span className="steps__error">{errors.email?.message}</span>
      </label>
    </fieldset>
  )
}
```

A csomag- és befejező lépés ugyanezt a mintát követi: `{...register('plan')}` minden rádiógombon, `{...register('notes')}` a textarea-n, `{...register('agree')}` a jelölőnégyzeten, mindegyik a saját
`errors.xxx?.message` sorával. Az összegzés a `getValues()`-zal olvassa az értékeket: `<Summary values={getValues()} />` (nevezd át a propot a komponensben). A képernyőn nem lévő mezők értékei az űrlapban maradnak,
így a Vissza továbbra is működik.

Így néz ki a teljes `Steps.jsx` és `App.jsx`:

```jsx file=src/components/Steps.jsx
import { PLANS } from '../schema.js'

const PLAN_LABELS = { basic: 'Alap: ingyenes', plus: 'Plusz: havi hírlevél', pro: 'Pro: hírlevél és meghívók' }

// Minden lépés a saját mezőit mutatja. A `register` köti a mezőt az űrlaphoz, az `errors` tartja az üzeneteket.
export function AboutStep({ register, errors }) {
  return (
    <fieldset className="steps__fields">
      <label className="steps__field">
        Név
        <input className="steps__input" autoComplete="name" {...register('name')} />
        <span className="steps__error">{errors.name?.message}</span>
      </label>
      <label className="steps__field">
        E-mail
        <input className="steps__input" type="email" autoComplete="email" {...register('email')} />
        <span className="steps__error">{errors.email?.message}</span>
      </label>
    </fieldset>
  )
}

export function PlanStep({ register }) {
  return (
    <fieldset className="steps__fields">
      <legend className="steps__field">Csomag</legend>
      <div className="steps__plans">
        {PLANS.map((name) => (
          <label key={name} className="steps__plan">
            <input type="radio" value={name} {...register('plan')} />
            {PLAN_LABELS[name]}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export function FinishStep({ register, errors }) {
  return (
    <fieldset className="steps__fields">
      <label className="steps__field">
        Megjegyzés (nem kötelező)
        <textarea className="steps__input" rows={3} {...register('notes')} />
        <span className="steps__error">{errors.notes?.message}</span>
      </label>
      <label className="steps__check">
        <input type="checkbox" {...register('agree')} />
        Elfogadom a klub szabályait
      </label>
      <span className="steps__error">{errors.agree?.message}</span>
    </fieldset>
  )
}

export function Summary({ values }) {
  return (
    <dl className="steps__summary">
      <dt>Név</dt>
      <dd>{values.name}</dd>
      <dt>E-mail</dt>
      <dd>{values.email}</dd>
      <dt>Csomag</dt>
      <dd>{PLAN_LABELS[values.plan]}</dd>
      <dt>Megjegyzés</dt>
      <dd>{values.notes || '-'}</dd>
    </dl>
  )
}
```

```jsx file=src/App.jsx
import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import './App.css'
import { AboutStep, FinishStep, PlanStep, Summary } from './components/Steps.jsx'
import { DEFAULTS, STEP_FIELDS, schema } from './schema.js'

const STEPS = ['Rólad', 'Csomag', 'Befejezés', 'Összegzés']

function App() {
  const [step, setStep] = useState(0)
  const [sent, setSent] = useState(false)
  const {
    register,
    handleSubmit,
    trigger,
    watch,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: DEFAULTS, mode: 'onTouched' })

  // A "Tovább" csak az aktuális lépés mezőit ellenőrzi.
  const next = async () => {
    if (await trigger(STEP_FIELDS[step])) setStep(step + 1)
  }

  return (
    <main className="steps">
      <h1 className="steps__title">Többlépéses űrlap</h1>
      <form className="steps__card" onSubmit={handleSubmit(() => setSent(true))} noValidate>
        <ol className="steps__progress" aria-label="Előrehaladás">
          {STEPS.map((label, i) => (
            <li key={label} className={i === step ? 'is-current' : i < step ? 'is-done' : ''} aria-current={i === step ? 'step' : undefined}>
              {label}
            </li>
          ))}
        </ol>
        {sent ? (
          <p className="steps__done">Köszönjük! Megkaptuk a jelentkezésedet.</p>
        ) : (
          <>
            {step === 0 && <AboutStep register={register} errors={errors} />}
            {step === 1 && <PlanStep register={register} />}
            {step === 2 && <FinishStep register={register} errors={errors} />}
            {step === 3 && <Summary values={getValues()} />}
            <div className="steps__nav">
              <button type="button" className="steps__button steps__button--ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>
                Vissza
              </button>
              {step < 3 ? (
                <button key="next" type="button" className="steps__button" onClick={next}>Tovább</button>
              ) : (
                <button key="send" type="submit" className="steps__button">Elküldés</button>
              )}
            </div>
          </>
        )}
      </form>
    </main>
  )
}

export default App
```

:::check Ellenőrzés
Minden úgy viselkedik, mint korábban, ugyanazokkal az üzenetekkel (most a sémából). A React eszközeiben látod, hogy egy mezőbe gépelés már nem rajzolja újra az `App`-ot. Kattints a Tovább gombra üres névvel: piros üzenet, maradsz.
Töröld a `validate.js` fájlt, és az űrlap még mindig működik.
:::

### Egy mező, ami csak bizonyos csomagoknál jelenik meg

A vendégek a Plusz és Pro csomagnál értelmesek, az Alapnál nem. A `watch('plan')` egy mező aktuális értékét adja, és újrarajzol, ha változik, így az extra mezőt a csomag lépésén mutathatjuk,
`valueAsNumber`-rel, ami a `'3'` szöveg helyett a 3 számot adja (a séma számot vár):

```jsx file=src/components/Steps.jsx mark=1,4-10
export function PlanStep({ register, errors, plan }) {

  // …a rádiógombok után:
  {plan !== 'basic' && (
    <label className="steps__field">
      Vendégek száma
      <input className="steps__input" type="number" {...register('guests', { valueAsNumber: true })} />
      <span className="steps__error">{errors.guests?.message}</span>
    </label>
  )}
}
```

Az `App`-ban: `<PlanStep register={register} errors={errors} plan={watch('plan')} />`. Az összegzés a fizetős csomagoknál mutatja a vendégeket, az Alapnál `-`-t. (Egy Alap felhasználó rejtett `guests` értéke az alapértékekből `1`, így mindig
átmegy a sémán, akkor is, ha a mező nincs a képernyőn.)

A teljes `Steps.jsx` a vendégekkel:

```jsx file=src/components/Steps.jsx mark=23,35-41,72-73
import { PLANS } from '../schema.js'

const PLAN_LABELS = { basic: 'Alap: ingyenes', plus: 'Plusz: havi hírlevél', pro: 'Pro: hírlevél és meghívók' }

// Minden lépés a saját mezőit mutatja. A `register` köti a mezőt az űrlaphoz, az `errors` tartja az üzeneteket.
export function AboutStep({ register, errors }) {
  return (
    <fieldset className="steps__fields">
      <label className="steps__field">
        Név
        <input className="steps__input" autoComplete="name" {...register('name')} />
        <span className="steps__error">{errors.name?.message}</span>
      </label>
      <label className="steps__field">
        E-mail
        <input className="steps__input" type="email" autoComplete="email" {...register('email')} />
        <span className="steps__error">{errors.email?.message}</span>
      </label>
    </fieldset>
  )
}

export function PlanStep({ register, errors, plan }) {
  return (
    <fieldset className="steps__fields">
      <legend className="steps__field">Csomag</legend>
      <div className="steps__plans">
        {PLANS.map((name) => (
          <label key={name} className="steps__plan">
            <input type="radio" value={name} {...register('plan')} />
            {PLAN_LABELS[name]}
          </label>
        ))}
      </div>
      {plan !== 'basic' && (
        <label className="steps__field">
          Vendégek száma
          <input className="steps__input" type="number" {...register('guests', { valueAsNumber: true })} />
          <span className="steps__error">{errors.guests?.message}</span>
        </label>
      )}
    </fieldset>
  )
}

export function FinishStep({ register, errors }) {
  return (
    <fieldset className="steps__fields">
      <label className="steps__field">
        Megjegyzés (nem kötelező)
        <textarea className="steps__input" rows={3} {...register('notes')} />
        <span className="steps__error">{errors.notes?.message}</span>
      </label>
      <label className="steps__check">
        <input type="checkbox" {...register('agree')} />
        Elfogadom a klub szabályait
      </label>
      <span className="steps__error">{errors.agree?.message}</span>
    </fieldset>
  )
}

export function Summary({ values }) {
  return (
    <dl className="steps__summary">
      <dt>Név</dt>
      <dd>{values.name}</dd>
      <dt>E-mail</dt>
      <dd>{values.email}</dd>
      <dt>Csomag</dt>
      <dd>{PLAN_LABELS[values.plan]}</dd>
      <dt>Vendégek száma</dt>
      <dd>{values.plan === 'basic' ? '-' : values.guests}</dd>
      <dt>Megjegyzés</dt>
      <dd>{values.notes || '-'}</dd>
    </dl>
  )
}
```

### Egy mentett piszkozat, és a küldés

Ha egy hosszú űrlap közepén bezárod a fület, nem szabad elveszni a válaszoknak. A `watch` **függvényt** is elfogad, amit minden változáskor meghív; az értékeket a `useLocalStorage`-zal mentjük, és az űrlapot a mentett piszkozatból
indítjuk. (A `useLocalStorage`, ami készen ott van a `src/useLocalStorage.js`-ben, úgy működik, mint a `useState`, de az értéket a böngészőben is megőrzi. A `useEffect` a komponens kirajzolása után futtat kódot; a visszaadott függvény, a **takarítás**, akkor fut, amikor a komponens eltűnik.)

```jsx file=src/App.jsx
const [draft, setDraft] = useLocalStorage('signup-draft', DEFAULTS)
// …és useForm({ …, defaultValues: draft })

// Piszkozat: az űrlap minden változása mentődik, így egy frissítés nem veszíti el.
useEffect(() => {
  const subscription = watch((values) => setDraft(values))
  return () => subscription.unsubscribe()
}, [watch, setDraft])
```

A feliratkozás egy `unsubscribe` metódust ad vissza, és a takarító azt hívja. Végül a küldés. A `handleSubmit(callback)` a callbacket **csak akkor** futtatja, ha az egész séma átmegy, így minden még egyszer ellenőrzésre kerül. Egy
`POST` kérést küldünk a kamu szervernek, hibánál problémát mutatunk, siker esetén pedig töröljük a piszkozatot. (A `fakeFetch` úgy működik, mint a böngésző `fetch`-e: elküld egy kérést, és az `await` után megkapod a választ.)

```jsx file=src/App.jsx mark=1-2,4-14
import { fakeFetch } from './fakeApi.js'

// …az App-ban:
const send = handleSubmit(async (values) => {
  setSendError('')
  try {
    const res = await fakeFetch('/api/signups', { method: 'POST', body: JSON.stringify(values) })
    const body = await res.json()
    if (!res.ok) throw new Error(body.message)
    setDone(body.id.slice(0, 8))
    setDraft(DEFAULTS)
  } catch (error) {
    setSendError(error.message)
  }
})
```

Az űrlap `onSubmit`-ja a `send`; a `done` és a `sendError` még két állapot (`useState(null)` és `useState('')`). Az `isSubmitting` (a `formState`-ből) `true`, amíg az aszinkron callback fut, így a gomb
mondhat "Küldés…"-t, és lehet letiltva. A kamu szerver a választ a böngészőben tárolja `signups` nevű gyűjteményként, és ad neki egy `id`-t.

A kész `App.jsx`:

```jsx file=src/App.jsx mark=1,7-8,13,15-16,24,26-30,37-48,53,61-62,66,69,77-79
import { useEffect, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import './App.css'
import { AboutStep, FinishStep, PlanStep, Summary } from './components/Steps.jsx'
import { DEFAULTS, STEP_FIELDS, schema } from './schema.js'
import { useLocalStorage } from './useLocalStorage.js'
import { fakeFetch } from './fakeApi.js'

const STEPS = ['Rólad', 'Csomag', 'Befejezés', 'Összegzés']

function App() {
  const [draft, setDraft] = useLocalStorage('signup-draft', DEFAULTS)
  const [step, setStep] = useState(0)
  const [done, setDone] = useState(null)
  const [sendError, setSendError] = useState('')
  const {
    register,
    handleSubmit,
    trigger,
    watch,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: draft, mode: 'onTouched' })

  // Piszkozat: az űrlap minden változása mentődik, így egy frissítés nem veszíti el.
  useEffect(() => {
    const subscription = watch((values) => setDraft(values))
    return () => subscription.unsubscribe()
  }, [watch, setDraft])

  // A "Tovább" csak az aktuális lépés mezőit ellenőrzi.
  const next = async () => {
    if (await trigger(STEP_FIELDS[step])) setStep(step + 1)
  }

  const send = handleSubmit(async (values) => {
    setSendError('')
    try {
      const res = await fakeFetch('/api/signups', { method: 'POST', body: JSON.stringify(values) })
      const body = await res.json()
      if (!res.ok) throw new Error(body.message)
      setDone(body.id.slice(0, 8))
      setDraft(DEFAULTS)
    } catch (error) {
      setSendError(error.message)
    }
  })

  return (
    <main className="steps">
      <h1 className="steps__title">Többlépéses űrlap</h1>
      <form className="steps__card" onSubmit={send} noValidate>
        <ol className="steps__progress" aria-label="Előrehaladás">
          {STEPS.map((label, i) => (
            <li key={label} className={i === step ? 'is-current' : i < step ? 'is-done' : ''} aria-current={i === step ? 'step' : undefined}>
              {label}
            </li>
          ))}
        </ol>
        {done ? (
          <p className="steps__done">Köszönjük! Megkaptuk a jelentkezésedet. Jelentkezésed száma: {done}</p>
        ) : (
          <>
            {step === 0 && <AboutStep register={register} errors={errors} />}
            {step === 1 && <PlanStep register={register} errors={errors} plan={watch('plan')} />}
            {step === 2 && <FinishStep register={register} errors={errors} />}
            {step === 3 && <Summary values={getValues()} />}
            {sendError && <p className="steps__error">Hiba: {sendError}</p>}
            <div className="steps__nav">
              <button type="button" className="steps__button steps__button--ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>
                Vissza
              </button>
              {step < 3 ? (
                <button key="next" type="button" className="steps__button" onClick={next}>Tovább</button>
              ) : (
                <button key="send" type="submit" className="steps__button" disabled={isSubmitting}>
                  {isSubmitting ? 'Küldés…' : 'Elküldés'}
                </button>
              )}
            </div>
          </>
        )}
      </form>
    </main>
  )
}

export default App
```

:::check Ellenőrzés
Tölts ki egy-két lépést, frissíts: a mezők visszajönnek, a piszkozat miatt. Fejezd be és küldd el: "Köszönjük!" egy rövid számmal; az **Application** → **Local Storage** alatt van egy `fakeApi:signups` bejegyzés. Állítsd be egy pillanatra a
`fakeApi.config({ failRate: 1 })` sort, és a küldés hibát mutat, az űrlap pedig megmarad; utána töröld a sort.
:::

:::try Próbáld ki
Adj egy "Új jelentkezés" gombot a köszönet után (`reset(DEFAULTS)`, `setStep(0)`, `setDone(null)`). Vagy adj egy negyedik mezőlépést, ami csak a Pro csomagnál jelenik meg (a lépések listája a `watch('plan')`-ból számolva).
Töröld a séma egyéni üzeneteit, és olvasd el, hogyan fogalmaz a Zod a saját hibáiról.
:::

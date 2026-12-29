# Mit építünk?

Egy regisztrációs és belépési rendszer: űrlapok, amik ellenőrzik, amit beírsz, fiókok, egy munkamenet, ami túléli az újratöltést, **védett oldalak**, amik a látogatót a belépéshez küldik, és egy admin oldal, amit csak az admin nyithat meg. Közben megismered a mögöttes valódi ötleteket: miért nem tároljuk a jelszót, hanem **hasheljük** (**sóval**), mi az a **token**, és miért tud az oldal csak *elrejteni*, miközben a **szervernek** kell *döntenie*.

**Ezt olvasd el előbb: ez egy tanulási szimuláció.** Az igazi fiókokhoz igazi szerver kell. Itt a „szerver” egy fájl a böngésződben (`authApi.js`): vár egy kicsit, mint a hálózat, a fiókokat a `localStorage`-ben tartja, és úgy válaszol, ahogy egy valódi tenné. A böngésző valódi titkosítását használja (Web Crypto), így az általad írt kód közel áll a valóshoz, de **semmi sem biztonságos benne**: a tokeneket aláíró titok az oldalban van, és a `localStorage`-t bárki elolvashatja. Soha ne írj be valódi jelszót ebbe az appba, sem egy belőle készített másikba. Egy valódi projektben ugyanezek a függvények egy szerveren élnek, az oldal pedig `fetch`-csel hívja őket.

:::levels
- Regisztrációs és belépési űrlap ellenőrzéssel, az első útvonalak. | kb. 1,5 óra
- A színjáték szerver, munkamenet egy contextben, védett útvonalak, kilépés. | kb. 3 óra
- Sózott, lassú jelszó-hash, lejáró aláírt tokenek, szerepek és admin oldal. | kb. 2,5 óra
:::

**Jó, ha ismered** (ajánlott, de nem feltétel): űrlapok, útválasztás, Context és `async`/`await`.

## Kezdő szint {level=1}

### Mielőtt nekikezdesz

Ez a lecke önmagában is elvégezhető. Ha még nincs beállítva a géped, előbb csináld végig az [Alapokat](../../../start.html). A kiinduló projekt a lecke saját ágán van; a leckéid mappájában futtasd:

```shell
git clone --single-branch -b 45-auth/start https://github.com/mazsola739/rika-mentoring.git auth-system
cd auth-system
git branch -m main
git remote remove origin
npm install
npm run dev
```

Nyisd meg a `auth-system` mappát a szerkesztőben. A kiindulópont már el van mentve („Starting point” commit), a munkádat erre commitolhatod.

:::check Ellenőrzés
Az oldalon az „Account demo” cím látszik. A `src/App.css` kész (osztálynevek: `au`, `au__card`, `au__field`, `au__error`, …), a `react-router-dom` telepítve van. Más fájl nincs: a teljes rendszert te építed.
:::

### Ellenőrzés: tiszta függvények

A kódban a függvényeket [[arrow function|nyílfüggvényként]] írjuk: a `const Name = () => { … }` ugyanazt csinálja, mint a `function Name() { … }`, és ha a törzs egyetlen kifejezés, azt `return` nélkül adja vissza.

Mielőtt bármit elküldenénk, az űrlap ellenőrzi a beírtakat. Az ellenőrzések sima függvények: megkapják az űrlap értékeit, és egy objektumot adnak vissza **hibakódokkal**, rossz mezőnként eggyel; az üres objektum azt jelenti: „minden rendben”. A kódok rövid nevek, a mondatok később jönnek, így ugyanaz az ellenőrzés bármilyen nyelven beszélhet. Készítsd el a `src/validate.js` fájlt:

```js file=src/validate.js
// Mindegyik függvény hibakódok objektumát adja vissza, rossz mezőnként egyet. Az üres objektum azt jelenti: minden rendben.
const EMAIL = /^\S+@\S+\.\S+$/

export const validateRegister = ({ name, email, password, confirm }) => {
  const errors = {}
  if (name.trim().length < 2) errors.name = 'name'
  if (!EMAIL.test(email)) errors.email = 'email'
  if (password.length < 8) errors.password = 'short'
  else if (!/\d/.test(password) || !/[a-z]/i.test(password)) errors.password = 'weak'
  if (confirm !== password) errors.confirm = 'match'
  return errors
}

export const validateLogin = ({ email, password }) => {
  const errors = {}
  if (!EMAIL.test(email)) errors.email = 'email'
  if (!password) errors.password = 'required'
  return errors
}
```

Az e-mail minta egy [[regular expression]]: valami, egy `@`, valami, egy pont, valami, szóköz nélkül. Csak a nyilvánvaló elgépeléseket fogja meg; azt, hogy a cím létezik, egy hivatkozásos e-mail bizonyítja, ahhoz pedig szerver kell. Az `else if` egyszerre egy üzenetet ad: előbb a „túl rövid”, aztán a „kell betű és szám”. A mondatok a `src/messages.js` fájlba kerülnek:

```js file=src/messages.js
export const MESSAGES = {
  name: 'A névnek legalább 2 karakteresnek kell lennie.',
  email: 'Adj meg egy e-mail-címet.',
  short: 'A jelszó legalább 8 karakter legyen.',
  weak: 'A jelszóban legyen betű és szám is.',
  match: 'A két jelszó nem egyezik.',
  required: 'Ez a mező kötelező.',
}
```

### Mezőkomponens és a regisztrációs űrlap

Minden mező ugyanolyan: címke, beviteli mező, hibasor. Készítsd el egyszer, a `src/components/Field.jsx` fájlban:

```jsx file=src/components/Field.jsx
// Egy címke, egy beviteli mező és a hibaüzenete egy darabban.
const Field = ({ label, error, ...input }) => (
  <label className="au__field">
    {label}
    <input className="au__input" aria-invalid={Boolean(error)} {...input} />
    {error && <span className="au__error">{error}</span>}
  </label>
)

export default Field
```

Egy komponens [[props]]-ként kapja a bemeneteit a szülőtől. A `useState` megőriz egy értéket, és ha változik, újrarajzolja a komponenst; a következő űrlap mezői *vezéreltek*: ezt az állapotot mutatják, és minden változást visszaírnak bele.

A `...input` összegyűjti az összes többi propot (`type`, `value`, `onChange`, …), és továbbadja az `<input>`-nak, így a `Field` bármilyen mezőhöz jó. Az `aria-invalid` pirosra színezi a szegélyt (ez a CSS), és jelzi a képernyőolvasónak, hogy a mezővel baj van. Most a `src/pages/Register.jsx`, az űrlap állapotával egyetlen [[object]]-ben:

```jsx file=src/pages/Register.jsx
import { useState } from 'react'
import Field from '../components/Field.jsx'
import { MESSAGES } from '../messages.js'
import { validateRegister } from '../validate.js'

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [show, setShow] = useState(false)
  const [done, setDone] = useState(false)

  // A change('name') elkészíti a „name” mező onChange függvényét.
  const change = (name) => (event) => setForm({ ...form, [name]: event.target.value })

  const submit = (event) => {
    event.preventDefault()
    const found = validateRegister(form)
    setErrors(found)
    if (Object.keys(found).length === 0) setDone(true) // még nincs szerver
  }

  const type = show ? 'text' : 'password'

  return (
    <form className="au__card" onSubmit={submit} noValidate>
      <h2>Regisztráció</h2>
      <Field label="Név" value={form.name} onChange={change('name')} error={MESSAGES[errors.name]} autoComplete="name" />
      <Field label="E-mail" type="email" value={form.email} onChange={change('email')} error={MESSAGES[errors.email]} autoComplete="email" />
      <Field label="Jelszó" type={type} value={form.password} onChange={change('password')} error={MESSAGES[errors.password]} autoComplete="new-password" />
      <Field label="Jelszó újra" type={type} value={form.confirm} onChange={change('confirm')} error={MESSAGES[errors.confirm]} autoComplete="new-password" />
      <label className="au__check">
        <input type="checkbox" checked={show} onChange={(event) => setShow(event.target.checked)} />
        Jelszó megjelenítése
      </label>
      {done && <p className="au__ok">Az űrlap érvényes. Legközelebb elküldjük egy szervernek.</p>}
      <button type="submit" className="au__button">
        Fiók létrehozása
      </button>
    </form>
  )
}

export default Register
```

A `change('name')` egy függvényt ad vissza: egy függvény, ami mezőnként elkészíti az `onChange`-et, így négy mezőhöz nem kell négy kezelő. A `MESSAGES[errors.name]` a kódot mondattá alakítja, és ha nincs hiba, az `errors.name` `undefined`, az üzenet is az: semmi sem látszik. Az `autoComplete` segíti a böngészőt és a jelszókezelőket a helyes kitöltésben (a `new-password` azt jelzi, hogy erős jelszót javasoljanak).

### A belépési űrlap és az útvonalak

A `src/pages/Login.jsx` rövidebb: két mező, a másik ellenőrzés.

```jsx file=src/pages/Login.jsx
import { useState } from 'react'
import { Link } from 'react-router-dom'
import Field from '../components/Field.jsx'
import { MESSAGES } from '../messages.js'
import { validateLogin } from '../validate.js'

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})

  const change = (name) => (event) => setForm({ ...form, [name]: event.target.value })

  const submit = (event) => {
    event.preventDefault()
    setErrors(validateLogin(form))
  }

  return (
    <form className="au__card" onSubmit={submit} noValidate>
      <h2>Belépés</h2>
      <Field label="E-mail" type="email" value={form.email} onChange={change('email')} error={MESSAGES[errors.email]} autoComplete="email" />
      <Field label="Jelszó" type="password" value={form.password} onChange={change('password')} error={MESSAGES[errors.password]} autoComplete="current-password" />
      <button type="submit" className="au__button">
        Belépés
      </button>
      <p className="au__muted">
        Nincs még fiókod? <Link to="/register">Regisztráció</Link>
      </p>
    </form>
  )
}

export default Login
```

Az **útválasztó** (router) minden címhez más komponenst mutat: a `Route` mondja meg, melyik komponens melyikhez tartozik, a `Link` és a `NavLink` pedig az oldal újratöltése nélkül vált címet (a `HashRouter` a `#` után írja).

A `src/App.jsx` pedig a két oldalt címek mögé teszi, egy navigációs sávval:

```jsx file=src/App.jsx
import { HashRouter, Link, NavLink, Route, Routes } from 'react-router-dom'
import './App.css'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'

const App = () => {
  return (
    <HashRouter>
      <main className="au">
        <header className="au__head">
          <h1 className="au__title">
            <Link to="/">Fiókok</Link>
          </h1>
          <nav className="au__nav">
            <NavLink to="/login">Belépés</NavLink>
            <NavLink to="/register">Regisztráció</NavLink>
          </nav>
        </header>
        <p className="au__notice">Tanulási szimuláció: a „szerver” a böngésződben fut, az adatok a localStorage-ben vannak. Ne írj be valódi jelszót.</p>
        <Routes>
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<Login />} />
        </Routes>
      </main>
    </HashRouter>
  )
}

export default App
```

A figyelmeztetés minden oldalon ott marad, őszinte emlékeztetőként. A `path="*"` minden más címet elkap, és egyelőre a belépési oldalt mutatja.

:::check Ellenőrzés
A „Regisztráció” üres mezőkkel három üzenetet mutat (név, e-mail, jelszó). Írj be rövid jelszót: „legalább 8 karakter”; `abcdefgh`: „betű és szám is kell”; két különböző jelszót: „nem egyezik”. Ha minden rendben, megjelenik a zöld sor. A „Jelszó megjelenítése” négyzet betűkre cseréli a pontokat. A „Belépés” a két mezőjét ellenőrzi. A kezdő szint kész: commitolj.
:::

:::mistake Gyakori hiba
Megbízni az oldalban lévő ellenőrzésben. A látogatónak segít, de bárki kihagyhatja az űrlapodat, és bármit elküldhet a szervernek. Egy valódi szervernek **mindent újra ellenőriznie** kell. A színjáték szerverben mi is ezt tesszük.
:::

## Közép szint {level=2}

### A színjáték szerver

Most a másik fele. A `src/authApi.js` játssza a szervert: tárolja a fiókokat, ellenőrzi a jelszavakat és tokeneket ad. Minden függvény `async`, és vár egy kicsit, mert egy valódi hívás időt vesz igénybe, és az oldalnak ezt kezelnie kell. Először az egyszerű változat; a haladó szinten sokkal biztonságosabbá tesszük.

```js file=src/authApi.js
// Böngészőben élő színjáték háttérrendszer: az „adatbázis” a localStorage, a várakozás egy időzítő.
// Ez egy TANULÁSI SZIMULÁCIÓ. Valódi fiókokhoz valódi szerver kell: ebbe az appba soha ne írj valódi jelszót.
const USERS_KEY = 'auth-users'
const SESSIONS_KEY = 'auth-sessions'

export class ApiError extends Error {
  constructor(code) {
    super(code)
    this.code = code
  }
}

const wait = () => new Promise((resolve) => setTimeout(resolve, 300 + Math.random() * 300))

const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}

// A hash bármilyen szövegből egy fix hosszúságú zagyvaságot csinál. Ugyanabból a szövegből mindig ugyanaz lesz, és visszafelé nem lehet menni.
const sha256 = async (text) => {
  const buffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(buffer)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

// Amit a szerver a böngészőnek küld: a hash soha.
const publicUser = ({ id, name, email, role, createdAt }) => ({ id, name, email, role, createdAt })

export const register = async ({ name, email, password }) => {
  await wait()
  const users = read(USERS_KEY, [])
  const address = email.trim().toLowerCase()
  if (users.some((user) => user.email === address)) throw new ApiError('emailTaken')
  const user = { id: crypto.randomUUID(), name: name.trim(), email: address, hash: await sha256(password), role: 'member', createdAt: new Date().toISOString() }
  localStorage.setItem(USERS_KEY, JSON.stringify([...users, user]))
  return publicUser(user)
}

export const login = async ({ email, password }) => {
  await wait()
  const user = read(USERS_KEY, []).find((item) => item.email === email.trim().toLowerCase())
  // Ugyanaz a válasz a „nincs ilyen e-mail” és a „rossz jelszó” esetére: a válasz nem árulhatja el egy idegennek, mely címek léteznek.
  if (!user || (await sha256(password)) !== user.hash) throw new ApiError('badLogin')
  const token = crypto.randomUUID()
  localStorage.setItem(SESSIONS_KEY, JSON.stringify({ ...read(SESSIONS_KEY, {}), [token]: user.id }))
  return { token, user: publicUser(user) }
}

export const me = async (token) => {
  await wait()
  const id = read(SESSIONS_KEY, {})[token]
  const user = read(USERS_KEY, []).find((item) => item.id === id)
  if (!user) throw new ApiError('badToken')
  return publicUser(user)
}
```

Olvasd történetként. **Register**: egy foglalt e-mailt visszautasít, a felhasználót a jelszó **hashével** tárolja, sosem magával a jelszóval, és csak a nyilvános részt küldi vissza. **Login**: megkeresi a felhasználót, a beírt jelszót hasheli, és összeveti a tároltal. Ha a jó jelszót írták be, a két zagyvaság egyenlő, a szervernek pedig sosem kellett ismernie a jelszót, amit tárol. Utána készít egy **tokent**, egy véletlen jegyet, és megjegyzi, kihez tartozik (`SESSIONS_KEY`). A **`me`**: mutass egy tokent, és visszakapod a felhasználót. A `crypto.subtle` a böngésző Web Crypto-ja: `localhost`-on és HTTPS oldalakon működik.

Az új hibakódok mondatai a messages fájlba kerülnek:

```js file=src/messages.js
// …a MESSAGES objektumon belül, a korábbi sorok alá:
emailTaken: 'Ezzel az e-mail-címmel már van fiók.',
badLogin: 'Hibás e-mail-cím vagy jelszó.',
badToken: 'A munkamenet érvénytelen. Lépj be újra.',
```

### Munkamenet egy contextben

Az egész appnak tudnia kell, ki van belépve, ezért egy [[Context]]-be kerül: ezzel egy magasabban lévő komponens értéket kínálhat mindennek, ami alatta van, anélkül hogy minden szinten át kellene adni. Készítsd el a `src/auth.jsx` fájlt:

```jsx file=src/auth.jsx
import { createContext, useContext, useEffect, useState } from 'react'
import { login, me, register } from './authApi.js'

const TOKEN_KEY = 'auth-token'
const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState({ user: null, token: null })
  const [ready, setReady] = useState(false) // false, amíg a mentett tokent meg nem vizsgáltuk

  // Induláskor: ha van mentett token, megkérdezzük a „szervert”, kié.
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY)
    if (!token) {
      setReady(true)
      return
    }
    let ignore = false
    me(token)
      .then((user) => !ignore && setSession({ user, token }))
      .catch(() => localStorage.removeItem(TOKEN_KEY)) // lejárt vagy hamis: elfelejtjük
      .finally(() => !ignore && setReady(true))
    return () => {
      ignore = true
    }
  }, [])

  const signIn = async (credentials) => {
    const { token, user } = await login(credentials)
    localStorage.setItem(TOKEN_KEY, token)
    setSession({ user, token })
  }

  const signOut = () => {
    localStorage.removeItem(TOKEN_KEY)
    setSession({ user: null, token: null })
  }

  return <AuthContext.Provider value={{ ...session, ready, signIn, signUp: register, signOut }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
```

Az oldal csak a **tokent** tartja a `localStorage`-ben (az `auth-token` kulccsal): ez éli túl az újratöltést. A felhasználót nem mentjük; induláskor az effekt megkérdezi a szervert: „kié ez?”. A `ready` azért kell, mert ez eltart egy ideig: amíg nem `true`, nem tudjuk, be van-e lépve a látogató, és egy pillanatra megmutatni a belépési oldalt hiba lenne. Az effektben (a `useEffect` a képernyő kirajzolása után futtat kódot, `[]` mellett csak egyszer) van egy `ignore` jelző: ha a komponens a válasz előtt megszűnik, a választ eldobjuk.

:::mistake Gyakori hiba
A `user` tartása csak egy komponens állapotában. Egy újratöltés kiüríti, és a látogató „kilépett”. Az kell, hogy a token éljen túl, a felhasználót pedig belőle építjük újra.
:::

### Az űrlapok beszélnek a szerverrel

Vedd körül az appot az `<AuthProvider>`-rel (az útválasztón belül), és kösd rá az űrlapokat. A `Register`-ben a beküldés most a szervert hívja, foglalt állapotot mutat, és a gomb alatt megjeleníti a szerver hibáját:

```jsx file=src/pages/Register.jsx
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth.jsx'

// …a Register-ben:
const navigate = useNavigate()
const { signUp } = useAuth()
const [serverError, setServerError] = useState('')
const [busy, setBusy] = useState(false)

const submit = async (event) => {
  event.preventDefault()
  const found = validateRegister(form)
  setErrors(found)
  setServerError('')
  if (Object.keys(found).length > 0) return
  setBusy(true)
  try {
    await signUp(form)
    navigate('/login', { state: { registered: true } })
  } catch (error) {
    setServerError(error.code)
    setBusy(false)
  }
}

// …a JSX-ben, a zöld sor helyett, a gomb fölött:
{serverError && (
  <p className="au__error" role="alert">
    {MESSAGES[serverError]}
  </p>
)}
<button type="submit" className="au__button" disabled={busy}>
  {busy ? 'Egy pillanat…' : 'Fiók létrehozása'}
</button>
```

A `navigate('/login', { state: … })` továbbmegy, és egy kis cédulát visz magával: a belépési oldal ebből olvassa ki, hogy kiírja: „A fiók elkészült”. Ugyanez a minta a `Login`-ban, ami azt is megjegyzi, hová akart menni a látogató (ezt mindjárt használjuk):

```jsx file=src/pages/Login.jsx
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth.jsx'

// …a Login-ban:
const navigate = useNavigate()
const location = useLocation()
const { signIn } = useAuth()
const [serverError, setServerError] = useState('')
const [busy, setBusy] = useState(false)

const submit = async (event) => {
  event.preventDefault()
  const found = validateLogin(form)
  setErrors(found)
  setServerError('')
  if (Object.keys(found).length > 0) return
  setBusy(true)
  try {
    await signIn(form)
    navigate(location.state?.from ?? '/profile', { replace: true })
  } catch (error) {
    setServerError(error.code)
    setBusy(false)
  }
}

// …az első mező fölött: {location.state?.registered && <p className="au__ok">A fiók elkészült. Most léphetsz be.</p>}
// …a JSX-ben a gomb fölé ugyanaz a serverError bekezdés kerül, mint a Register-ben. A gomb pedig ez lesz:
<button type="submit" className="au__button" disabled={busy}>
  {busy ? 'Egy pillanat…' : 'Belépés'}
</button>
```

### Védett útvonalak

A **védett útvonal** egy burkoló komponens: az oldalát csak a belépett látogatónak mutatja, mindenki mást a belépési oldalra küld. `src/components/ProtectedRoute.jsx`:

```jsx file=src/components/ProtectedRoute.jsx
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../auth.jsx'

// Egy oldalt burkol: csak a belépett felhasználó láthatja.
const ProtectedRoute = ({ children }) => {
  const { user, ready } = useAuth()
  const location = useLocation()

  if (!ready) return <p className="au__muted">Belépés ellenőrzése…</p>
  // Megjegyezzük, hová akart menni a látogató, hogy a belépési oldal visszaküldhesse.
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return children
}

export default ProtectedRoute
```

Három kimenet: még ellenőrzünk, nincs belépve (átirányítás, a kívánt címmel a `state`-ben), vagy rendben van. Egy oldal, amit védeni fogunk, `src/pages/Profile.jsx`:

```jsx file=src/pages/Profile.jsx
import { useAuth } from '../auth.jsx'

const Profile = () => {
  const { user } = useAuth()

  return (
    <div className="au__card">
      <h2>Profil</h2>
      <dl className="au__facts">
        <dt>Név</dt>
        <dd>{user.name}</dd>
        <dt>E-mail</dt>
        <dd>{user.email}</dd>
        <dt>Regisztrált</dt>
        <dd>{new Date(user.createdAt).toLocaleDateString('hu-HU')}</dd>
      </dl>
    </div>
  )
}

export default Profile
```

Végül az app: a fejléc a munkamenettel változik, az útvonal pedig be van burkolva. Az `App.jsx`-ben egy `Header` komponens (az `AuthProvider`-en **belül** kell lennie, hogy használhassa a `useAuth`-ot):

```jsx file=src/App.jsx
import { AuthProvider, useAuth } from './auth.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import Profile from './pages/Profile.jsx'

const Header = () => {
  const { user, signOut } = useAuth()

  return (
    <header className="au__head">
      <h1 className="au__title">
        <Link to="/">Fiókok</Link>
      </h1>
      <nav className="au__nav">
        {user ? (
          <>
            <NavLink to="/profile">Profil</NavLink>
            <button type="button" className="au__button au__button--ghost" onClick={signOut}>
              Kilépés
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login">Belépés</NavLink>
            <NavLink to="/register">Regisztráció</NavLink>
          </>
        )}
      </nav>
    </header>
  )
}

// …az App-ban: <HashRouter><AuthProvider><main className="au"><Header />…</main></AuthProvider></HashRouter> és egy útvonal:
<Route
  path="/profile"
  element={
    <ProtectedRoute>
      <Profile />
    </ProtectedRoute>
  }
/>
```

:::check Ellenőrzés
Regisztrálj egy új e-mail-címmel: a belépési oldalra érkezel a „A fiók elkészült” sorral. Regisztrálj ugyanazzal a címmel még egyszer: „Ezzel az e-mail-címmel már van fiók.” Lépj be rossz jelszóval: „Hibás e-mail-cím vagy jelszó.” A jóval a „Profil”-ra jutsz, és a fejlécben „Kilépés” áll. Töltsd újra: még mindig bent vagy. Lépj ki, majd írd be: `#/profile`: a belépési oldalra kerülsz, és belépés után a profilra érkezel. A közép szint kész: commitolj.
:::

:::mistake Gyakori hiba
Azt hinni, hogy egy védett útvonal bármit *véd*. Csak azt dönti el, mit **mutat** az oldal: az oldal minden kódja a látogató böngészőjében van, és ő megváltoztathatja. Az adatokat a szervernek kell védenie, ami minden kérésnél ellenőrzi a tokent. Pontosan ezt csináljuk a következőben.
:::

## Haladó szint {level=3}

### Só és lassú hash

Nyisd meg a DevTools → Application → Local Storage részt, és nézd meg az `auth-users` kulcsot. Készíts két fiókot ugyanazzal a jelszóval: a két hash **azonos**. Aki ellopja a listát, azonnal látja, kik használnak közös jelszót, és a gyakori jelszavak hasheinek táblázata sok fiókot kinyit. A **só** (salt) ezt javítja: egy véletlen szöveg, minden felhasználónál más, ami hashelés előtt a jelszó közé keveredik. A sima SHA-256 pedig túl gyors: egy tolvaj másodpercenként milliárdnyi tippet kipróbálhat. A **PBKDF2** szándékosan százezerszer ismétli a hashelést. Készítsd el a `src/secure.js` fájlt:

```js file=src/secure.js
// A színjáték szerver „titkosítós” része, a böngésző Web Crypto-jára (crypto.subtle) építve.
// Egy valódi szerver a saját nyelvén csinálja; az ötletek pontosan ugyanazok.
const encoder = new TextEncoder()

const toHex = (buffer) => [...new Uint8Array(buffer)].map((byte) => byte.toString(16).padStart(2, '0')).join('')

// Egy véletlen szöveg, minden felhasználónál más, ami hashelés előtt a jelszó közé keveredik.
export const newSalt = () => toHex(crypto.getRandomValues(new Uint8Array(16)))

// A PBKDF2 szándékosan 100000-szer hasheli a jelszót: lassú annak a tolvajnak, aki milliónyi tippet próbál.
export const hashPassword = async (password, salt) => {
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: encoder.encode(salt), iterations: 100000 }, key, 256)
  return toHex(bits)
}
```

Használd az `authApi.js`-ben: töröld a `sha256`-ot, importáld a `{ hashPassword, newSalt }`-ot, és a sót tárold a hash mellett. A `register`-ben:

```js file=src/authApi.js
const salt = newSalt()
const user = { id: crypto.randomUUID(), name: name.trim(), email: address, salt, hash: await hashPassword(password, salt), role: 'member', createdAt: new Date().toISOString() }
```

a `login`-ban pedig a **tárolt** sóval hasheld: `(await hashPassword(password, user.salt)) !== user.hash`. A `publicUser` kimarad-listája nem változik (eleve csak a küldött mezőket sorolja fel, a só így sem megy ki). A hash most érezhető pillanatot vesz igénybe: ez a pillanat az ár, amit egy tolvaj is fizet minden tippért. A korábban készített fiókok régi fajta hasht tartalmaznak, és már nem tudnak belépni: töröld az `auth-users`, `auth-sessions` és `auth-token` kulcsokat a DevTools → Local Storage részben, és regisztrálj újra.

:::check Ellenőrzés
A régi adatok törlése után készíts két fiókot ugyanazzal a jelszóval. A `hash` értékek most teljesen különbözőek, és mindegyik felhasználónak saját `salt`-ja van. A belépés továbbra is működik. Egy kicsit lassabbnak tűnik: ez a lényeg.
:::

### Aláírt, lejáró token

A véletlen jegy működött, de a szervernek mindegyiket meg kellett jegyeznie (`auth-sessions`), és a jegyek sosem jártak le. Az **aláírt token** a saját tényeit hordozza: kinek szól (`sub`) és mikor jár le (`exp`), plusz egy **aláírást**, amit egy titokkal készítettek, amit csak a szerver ismer. A szervernek nincs szüksége listára: újraszámolja az aláírást, és ha egyezik, és az idő nem járt le, a token valódi. Ez a JWT ötlete. Add hozzá a `secure.js`-hez:

```js file=src/secure.js
// Ez a titok írja alá a tokeneket. Egy valódi szerver titokban tartja. Itt az oldalban van, bárki elolvashatja:
// a szimuláció nem biztonságos, csak azt mutatja meg, hogyan illeszkednek egymáshoz a darabok.
const SECRET = 'classroom-secret-not-secret'

const toBase64Url = (buffer) => btoa(String.fromCharCode(...new Uint8Array(buffer))).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')

// HMAC: olyan aláírás, amit csak az tud elkészíteni, aki ismeri a SECRET-et. Ha a szöveg egy betűjét megváltoztatod, már nem egyezik.
export const sign = async (text) => {
  const key = await crypto.subtle.importKey('raw', encoder.encode(SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return toBase64Url(await crypto.subtle.sign('HMAC', key, encoder.encode(text)))
}

export const encode = (object) => toBase64Url(encoder.encode(JSON.stringify(object)))

// A token tartalmát bárki elolvashatja: kódolt, nem titkosított. Soha ne tegyél bele titkot.
export const peek = (token) => {
  try {
    return JSON.parse(atob(token.split('.')[0].replaceAll('-', '+').replaceAll('_', '/')))
  } catch {
    return null
  }
}
```

(A `toBase64Url` a base64 egy olyan változata, ami biztonságos címekben és fájlokban.) A token `törzs.aláírás` alakú. Az `authApi.js`-ben a munkamenet-listát cseréld két segédre, és használd őket:

```js file=src/authApi.js
import { encode, hashPassword, newSalt, peek, sign } from './secure.js'

const HOUR = 60 * 60 * 1000

const makeToken = async (user) => {
  const body = encode({ sub: user.id, exp: Date.now() + HOUR })
  return `${body}.${await sign(body)}`
}

// A token akkor érvényes, ha az aláírás egyezik ÉS még nem járt le. A felhasználó rekordját adja vissza.
const userFromToken = async (token) => {
  const [body, signature] = String(token).split('.')
  if (!body || signature !== (await sign(body))) throw new ApiError('badToken')
  const payload = peek(token)
  if (!payload || payload.exp < Date.now()) throw new ApiError('expired')
  const user = read(USERS_KEY, []).find((item) => item.id === payload.sub)
  if (!user) throw new ApiError('badToken')
  return user
}
```

A `login` ezt adja vissza: `{ token: await makeToken(user), user: publicUser(user) }` (nincs több `SESSIONS_KEY`), a `me` pedig `publicUser(await userFromToken(token))` lesz. Add az új mondatot, `expired: 'A munkamenet lejárt. Lépj be újra.'`, a `messages.js`-hez. Hogy lásd, bárki elolvashat egy tokent, tedd a munkamenet végét a profiloldalra:

```jsx file=src/pages/Profile.jsx
import { peek } from '../secure.js'

// …a Profile-ban: const { user, token } = useAuth()
<dt>A munkamenet vége</dt>
<dd>{new Date(peek(token).exp).toLocaleTimeString('hu-HU')}</dd>
```

:::check Ellenőrzés
Lépj be, nyisd meg a DevTools → Local Storage részt, és nézd az `auth-token`-t: két rész, egy ponttal elválasztva. Töltsd újra: még mindig bent vagy. Most változtass meg egy betűt a tokenben, és töltsd újra: ki vagy lépve, mert az aláírás már nem egyezik. A profil megmutatja a munkamenet végét, a belépés után egy órával.
:::

:::mistake Gyakori hiba
Titkot tenni egy tokenbe, mert „zagyvának látszik”. Az első rész csak kódolt: a `peek` kulcs nélkül olvassa. Az aláírás attól véd, hogy a tokent **megváltoztassák**, nem attól, hogy **elolvassák**.
:::

### Szerepek és admin oldal

Az első fiók lesz az admin, az összes többi tag. A `register`-ben: `role: users.length === 0 ? 'admin' : 'member'`. Most egy függvény, amit csak az admin hívhat, az `authApi.js`-ben:

```js file=src/authApi.js
// Csak az admin listázhat mindenkit. Az ellenőrzés a „szerveren” történik, nem az oldalban: az oldalt a felhasználó mindig megváltoztathatja.
export const listUsers = async (token) => {
  await wait()
  const user = await userFromToken(token)
  if (user.role !== 'admin') throw new ApiError('forbidden')
  return read(USERS_KEY, []).map(publicUser)
}
```

Add a `forbidden: 'Ehhez az oldalhoz admin szerep kell.'` mondatot az üzenetekhez. Az útvonal-burkoló kap egy opcionális `role`-t, így az oldal ki tudja mondani, hogy „tilos” (ez a látogató kényelmét szolgálja; az igazi zár a fenti szerver-ellenőrzés):

```jsx file=src/components/ProtectedRoute.jsx
// …a többi import mellé:
import { MESSAGES } from '../messages.js'

const ProtectedRoute = ({ role, children }) => {
  // …a „nincs belépve” átirányítás után:
  if (role && user.role !== role) return <p className="au__error">{MESSAGES.forbidden}</p>
  return children
}
```

Az oldal, `src/pages/Admin.jsx`. A tokennel kéri el a szervertől a listát, és kezeli a betöltés és a hiba állapotát:

```jsx file=src/pages/Admin.jsx
import { useEffect, useState } from 'react'
import { useAuth } from '../auth.jsx'
import { listUsers } from '../authApi.js'
import { MESSAGES } from '../messages.js'

const Admin = () => {
  const { token } = useAuth()
  const [users, setUsers] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let ignore = false
    listUsers(token)
      .then((list) => !ignore && setUsers(list))
      .catch((failure) => !ignore && setError(failure.code))
    return () => {
      ignore = true
    }
  }, [token])

  if (error) return <p className="au__error">{MESSAGES[error]}</p>
  if (!users) return <p className="au__muted">Egy pillanat…</p>

  return (
    <div className="au__card">
      <h2>Felhasználók</h2>
      <ul className="au__users">
        {users.map((user) => (
          <li key={user.id} className="au__user">
            <span>
              <strong>{user.name}</strong> <span className="au__muted">{user.email}</span>
            </span>
            <span className={`au__role au__role--${user.role}`}>{user.role}</span>
            <span className="au__muted">{new Date(user.createdAt).toLocaleDateString('hu-HU')}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default Admin
```

Végül a `src/App.jsx`-ben importáld az oldalt, vedd fel az útvonalát, és a „Felhasználók” hivatkozást a fejlécben csak az adminnak mutasd:

```jsx file=src/App.jsx
import Admin from './pages/Admin.jsx'

// …a Header-ben, a Profil hivatkozás után:
{user.role === 'admin' && <NavLink to="/admin">Felhasználók</NavLink>}

// …a Routes-ban, a /profile útvonal mellé:
<Route
  path="/admin"
  element={
    <ProtectedRoute role="admin">
      <Admin />
    </ProtectedRoute>
  }
/>
```

:::check Ellenőrzés
Tiszta `auth-users` mellett az első fiók, amit létrehozol, kap egy „Felhasználók” hivatkozást, azon az oldalon pedig a fiókok listáját (az admin szerepjelvénye lila). Hozz létre egy második fiókot, és lépj be vele: nincs „Felhasználók” hivatkozás, a `#/admin` pedig azt írja: „Ehhez az oldalhoz admin szerep kell.” Még ha az oldal kódját átírnád is, hogy mutassa a hivatkozást, a szerver `forbidden`-t válaszolna: próbáld ki a második felhasználóval belépve, ezt a sort a konzolba írva: `const api = await import('/src/authApi.js'); await api.listUsers(localStorage.getItem('auth-token'))` (`forbidden` hibával elutasítja). A lecke kész: commitolj.
:::

:::try Próbáld ki
Állítsd a tokent 20 másodperc élettartamúra (`const HOUR = 20 * 1000`), lépj be, várj, és nyisd meg az admin oldalt: „A munkamenet lejárt”. Aztán gondolkodj a „kilépés mindenhol” ötleten: miért nehéz ez aláírt tokenekkel, és miért könnyű a közép szint munkamenet-listájával? (Súgó: egy listából a szerver törölhet egy elemet; az aláírt token a lejáratig érvényes.) A valódi rendszerek gyakran kombinálják a kettőt. Egy valódi projektben a következő lépés: cseréld az `authApi.js`-t egy valódi szerverre küldött `fetch` hívásokra, és minden mást tarts meg.
:::

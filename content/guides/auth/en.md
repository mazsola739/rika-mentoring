# What we build

A sign-up and login system: forms that check what you type, accounts, a session that survives a reload, **protected pages** that send visitors to the login page, and an admin page only the admin may open. Along the way you meet the real ideas behind it: why a password is never stored but **hashed** (with a **salt**), what a **token** is, and why the page can only *hide* things while the **server** has to *decide*.

**Read this first: it is a teaching simulation.** Real accounts need a real server. Here the "server" is a file in your browser (`authApi.js`): it waits a moment like a network would, keeps its accounts in `localStorage`, and answers the same way a real one would. It uses the browser's real cryptography (Web Crypto), so the code you write is close to the real thing, but **nothing here is secure**: the secret that signs the tokens sits in the page, and anyone can read `localStorage`. Never type a real password into this app or one you build from it. In a real project the same functions live on a server, and the page calls them with `fetch`.

:::levels
- Sign-up and login forms with validation and the first routes. | about 1.5 hours
- The pretend server, a session in a context, protected routes, logout. | about 3 hours
- A salted, slow password hash, signed tokens that expire, roles and an admin page. | about 2.5 hours
:::

**Helpful to know** (recommended, not required): forms, routing, Context and `async`/`await`.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 45-auth/start https://github.com/mazsola739/rika-mentoring.git auth-system
cd auth-system
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `auth-system` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows the title "Account demo". `src/App.css` is ready (class names `au`, `au__card`, `au__field`, `au__error`, …) and `react-router-dom` is installed. There are no other files: the whole system is yours to build.
:::

### Validation: pure functions

The code here writes functions as [[arrow function|arrow functions]]: `const Name = () => { … }` does the same as `function Name() { … }`, and a body that is a single expression is returned without `return`.

Before anything is sent anywhere, the form checks the input. The checks are plain functions that get the form values and return an object of **error codes**, one per bad field; an empty object means "all good". The codes are short names, the sentences come later, so one set of checks can speak any language. Make `src/validate.js`:

```js file=src/validate.js
// Each function returns an object of error codes, one per bad field. An empty object means "all good".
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

The email pattern is a [[regular expression]]: something, an `@`, something, a dot, something, with no spaces. It only catches obvious typos; the real proof that an address exists is an email with a link, which needs a server. The `else if` gives one message at a time: too short first, then "needs a letter and a digit". And the sentences, in `src/messages.js`:

```js file=src/messages.js
export const MESSAGES = {
  name: 'The name needs at least 2 characters.',
  email: 'Enter an email address.',
  short: 'The password needs at least 8 characters.',
  weak: 'The password needs a letter and a digit.',
  match: 'The two passwords do not match.',
  required: 'This field is required.',
}
```

### A field component and the sign-up form

Every field is the same: a label, an input, an error line. Make it once, `src/components/Field.jsx`:

```jsx file=src/components/Field.jsx
// A label, an input and its error message in one piece.
const Field = ({ label, error, ...input }) => (
  <label className="au__field">
    {label}
    <input className="au__input" aria-invalid={Boolean(error)} {...input} />
    {error && <span className="au__error">{error}</span>}
  </label>
)

export default Field
```

A component gets its inputs as [[props]] from its parent. `useState` keeps a value and draws the component again when it changes; the inputs of the next form are *controlled*: they show that state and write every change back to it.

`...input` collects every other prop (`type`, `value`, `onChange`, …) and passes it on to the `<input>`, so `Field` works for any input. `aria-invalid` makes the border red (the CSS) and tells screen readers the field has a problem. Now `src/pages/Register.jsx`, with the form state in one [[object]]:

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

  // change('name') makes the onChange function for the "name" field.
  const change = (name) => (event) => setForm({ ...form, [name]: event.target.value })

  const submit = (event) => {
    event.preventDefault()
    const found = validateRegister(form)
    setErrors(found)
    if (Object.keys(found).length === 0) setDone(true) // no server yet
  }

  const type = show ? 'text' : 'password'

  return (
    <form className="au__card" onSubmit={submit} noValidate>
      <h2>Sign up</h2>
      <Field label="Name" value={form.name} onChange={change('name')} error={MESSAGES[errors.name]} autoComplete="name" />
      <Field label="Email" type="email" value={form.email} onChange={change('email')} error={MESSAGES[errors.email]} autoComplete="email" />
      <Field label="Password" type={type} value={form.password} onChange={change('password')} error={MESSAGES[errors.password]} autoComplete="new-password" />
      <Field label="Repeat password" type={type} value={form.confirm} onChange={change('confirm')} error={MESSAGES[errors.confirm]} autoComplete="new-password" />
      <label className="au__check">
        <input type="checkbox" checked={show} onChange={(event) => setShow(event.target.checked)} />
        Show password
      </label>
      {done && <p className="au__ok">The form is valid. Next we send it to a server.</p>}
      <button type="submit" className="au__button">
        Create account
      </button>
    </form>
  )
}

export default Register
```

`change('name')` returns a function: it is a function that makes the `onChange` for each field, so four fields do not need four handlers. `MESSAGES[errors.name]` turns the code into a sentence, and when there is no error, `errors.name` is `undefined` and so is the message: nothing is shown. `autoComplete` lets the browser and password managers fill the fields correctly (`new-password` tells them to suggest a strong one).

### The login form and the routes

`src/pages/Login.jsx` is shorter: two fields, the other check.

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
      <h2>Log in</h2>
      <Field label="Email" type="email" value={form.email} onChange={change('email')} error={MESSAGES[errors.email]} autoComplete="email" />
      <Field label="Password" type="password" value={form.password} onChange={change('password')} error={MESSAGES[errors.password]} autoComplete="current-password" />
      <button type="submit" className="au__button">
        Log in
      </button>
      <p className="au__muted">
        No account yet? <Link to="/register">Sign up</Link>
      </p>
    </form>
  )
}

export default Login
```

A **router** shows a different component for each address: `Route` says which component belongs to which one, and `Link` and `NavLink` change the address without reloading the page (`HashRouter` writes it after a `#`).

And `src/App.jsx` puts the two pages behind addresses, with a navigation bar:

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
            <Link to="/">Accounts</Link>
          </h1>
          <nav className="au__nav">
            <NavLink to="/login">Log in</NavLink>
            <NavLink to="/register">Sign up</NavLink>
          </nav>
        </header>
        <p className="au__notice">Teaching simulation: the "server" runs in your browser and the data sits in localStorage. Do not type a real password.</p>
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

The notice stays on every page, as an honest reminder. `path="*"` catches any other address and shows the login page for now.

:::check Check
"Sign up" with empty fields shows three messages (name, email, password). Type a short password: "needs at least 8 characters"; `abcdefgh`: "needs a letter and a digit"; two different passwords: "do not match". When everything is right, the green line appears. The "Show password" box turns the dots into letters. "Log in" checks its two fields. The beginner level is done: commit.
:::

:::mistake Common mistake
Trusting the validation in the page. It helps the visitor, but anyone can skip your form and send anything to the server. A real server must check **everything again**. We do that in the pretend server too.
:::

## Intermediate level {level=2}

### The pretend server

Now the other half. `src/authApi.js` plays the server: it stores accounts, checks passwords and hands out tokens. Each function is `async` and waits a little, because a real call takes time and the page must handle that. First the simple version; we make it much safer in the advanced level.

```js file=src/authApi.js
// A pretend back end that lives in the browser: the "database" is localStorage, the waiting is a timer.
// This is a TEACHING SIMULATION. Real accounts need a real server: never put real passwords in this app.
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

// A hash turns any text into a fixed jumble. The same text always gives the same jumble, and you cannot go back.
const sha256 = async (text) => {
  const buffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(buffer)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

// What the server sends to the browser: never the hash.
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
  // The same answer for "no such email" and "wrong password": the reply must not tell a stranger which emails exist.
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

Read it as a story. **Register**: refuse a taken email, store the user with the **hash** of the password, never the password itself, and answer with the public part only. **Login**: find the user, hash what was typed and compare with the stored hash. If the right password was typed the two jumbles are equal, and the server never needed to know the password it stored. The server then makes a **token**, a random ticket, and remembers who it belongs to (`SESSIONS_KEY`). **`me`**: show a token, get the user back. `crypto.subtle` is the browser's Web Crypto: it works on `localhost` and on HTTPS pages.

The sentences for the new error codes join the messages file:

```js file=src/messages.js
// …inside the MESSAGES object, under the earlier lines:
emailTaken: 'An account with this email already exists.',
badLogin: 'Wrong email or password.',
badToken: 'The session is not valid. Log in again.',
```

### A session in a context

The whole app needs to know who is logged in, so it goes into a [[Context]]: it lets a component high up offer a value to everything below it, without passing it through every level. Make `src/auth.jsx`:

```jsx file=src/auth.jsx
import { createContext, useContext, useEffect, useState } from 'react'
import { login, me, register } from './authApi.js'

const TOKEN_KEY = 'auth-token'
const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState({ user: null, token: null })
  const [ready, setReady] = useState(false) // false until the saved token has been checked

  // On start: if a token was saved, ask the "server" who it belongs to.
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY)
    if (!token) {
      setReady(true)
      return
    }
    let ignore = false
    me(token)
      .then((user) => !ignore && setSession({ user, token }))
      .catch(() => localStorage.removeItem(TOKEN_KEY)) // expired or forged: forget it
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

The page keeps only the **token** in `localStorage` (the key `auth-token`): that is what survives a reload. The user is not saved; at start the effect asks the server "who is this?". `ready` exists because that takes a moment: until it is `true` we do not know whether the visitor is logged in, and showing the login page for a blink would be wrong. The effect (`useEffect` runs code after the screen is drawn; with `[]` only once) has an `ignore` flag: if the component goes away before the answer, the answer is dropped.

:::mistake Common mistake
Keeping `user` only in a component's state. A reload empties it and the visitor is "logged out". What must survive is the token, and the user is rebuilt from it.
:::

### The forms talk to the server

Wrap the app in `<AuthProvider>` (inside the router) and connect the forms. In `Register`, the submit now calls the server, shows a busy state, and shows the server's error under the button:

```jsx file=src/pages/Register.jsx
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth.jsx'

// …in Register:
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

// …in the JSX, instead of the green line, above the button:
{serverError && (
  <p className="au__error" role="alert">
    {MESSAGES[serverError]}
  </p>
)}
<button type="submit" className="au__button" disabled={busy}>
  {busy ? 'One moment…' : 'Create account'}
</button>
```

`navigate('/login', { state: … })` moves on and passes a small note along: the login page reads it to show "Your account is ready". The same pattern in `Login`, which also remembers where the visitor wanted to go (we use that in a minute):

```jsx file=src/pages/Login.jsx
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth.jsx'

// …in Login:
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

// …and above the first field: {location.state?.registered && <p className="au__ok">Your account is ready. You can log in now.</p>}
// …and in the JSX, above the button, the same serverError paragraph as in Register. The button becomes:
<button type="submit" className="au__button" disabled={busy}>
  {busy ? 'One moment…' : 'Log in'}
</button>
```

### Protected routes

A **protected route** is a wrapper component: it shows its page only to a logged-in visitor, and sends everyone else to the login page. `src/components/ProtectedRoute.jsx`:

```jsx file=src/components/ProtectedRoute.jsx
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../auth.jsx'

// Wraps a page: only a signed-in user gets to see it.
const ProtectedRoute = ({ children }) => {
  const { user, ready } = useAuth()
  const location = useLocation()

  if (!ready) return <p className="au__muted">Checking your login…</p>
  // Remember where the visitor wanted to go, so the login page can send them back.
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return children
}

export default ProtectedRoute
```

Three outcomes: still checking, not logged in (redirect, with the wanted address in `state`), or fine. A page to protect, `src/pages/Profile.jsx`:

```jsx file=src/pages/Profile.jsx
import { useAuth } from '../auth.jsx'

const Profile = () => {
  const { user } = useAuth()

  return (
    <div className="au__card">
      <h2>Profile</h2>
      <dl className="au__facts">
        <dt>Name</dt>
        <dd>{user.name}</dd>
        <dt>Email</dt>
        <dd>{user.email}</dd>
        <dt>Signed up</dt>
        <dd>{new Date(user.createdAt).toLocaleDateString('en-GB')}</dd>
      </dl>
    </div>
  )
}

export default Profile
```

Finally the app: the header changes with the session, and the route is wrapped. In `App.jsx`, a `Header` component (it must sit **inside** `AuthProvider` to use `useAuth`):

```jsx file=src/App.jsx
import { AuthProvider, useAuth } from './auth.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import Profile from './pages/Profile.jsx'

const Header = () => {
  const { user, signOut } = useAuth()

  return (
    <header className="au__head">
      <h1 className="au__title">
        <Link to="/">Accounts</Link>
      </h1>
      <nav className="au__nav">
        {user ? (
          <>
            <NavLink to="/profile">Profile</NavLink>
            <button type="button" className="au__button au__button--ghost" onClick={signOut}>
              Log out
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login">Log in</NavLink>
            <NavLink to="/register">Sign up</NavLink>
          </>
        )}
      </nav>
    </header>
  )
}

// …in App: <HashRouter><AuthProvider><main className="au"><Header />…</main></AuthProvider></HashRouter> and a route:
<Route
  path="/profile"
  element={
    <ProtectedRoute>
      <Profile />
    </ProtectedRoute>
  }
/>
```

:::check Check
Sign up with a new email: you land on the login page with "Your account is ready". Sign up with the same email again: "An account with this email already exists." Log in with a wrong password: "Wrong email or password." With the right one you reach "Profile", and the header shows "Log out". Reload: you are still in. Log out, then type `#/profile`: you are sent to the login page, and after logging in you land on the profile. The intermediate level is done: commit.
:::

:::mistake Common mistake
Thinking a protected route *secures* anything. It only decides what the page **shows**: all the page's code is in the visitor's browser, and they can change it. The data must be protected by the server, which checks the token on every request. That is exactly what we do next.
:::

## Advanced level {level=3}

### Salt and a slow hash

Open DevTools → Application → Local Storage and look at `auth-users`. Make two accounts with the same password: the two hashes are **identical**. Anyone who steals the list sees at once who shares a password, and a table of the hashes of common passwords opens many accounts. A **salt** fixes that: a random text, different for every user, mixed into the password before hashing. And plain SHA-256 is too fast: a thief can try billions of guesses per second. **PBKDF2** repeats the hashing a hundred thousand times on purpose. Make `src/secure.js`:

```js file=src/secure.js
// The "crypto" part of the pretend server, built on the browser's Web Crypto (crypto.subtle).
// A real server does this in its own language; the ideas are exactly the same.
const encoder = new TextEncoder()

const toHex = (buffer) => [...new Uint8Array(buffer)].map((byte) => byte.toString(16).padStart(2, '0')).join('')

// A random text, different for every user, mixed into the password before hashing.
export const newSalt = () => toHex(crypto.getRandomValues(new Uint8Array(16)))

// PBKDF2 hashes the password 100000 times on purpose: slow for a thief who tries millions of guesses.
export const hashPassword = async (password, salt) => {
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: encoder.encode(salt), iterations: 100000 }, key, 256)
  return toHex(bits)
}
```

Use it in `authApi.js`: delete `sha256`, import `{ hashPassword, newSalt }` and store the salt next to the hash. In `register`:

```js file=src/authApi.js
const salt = newSalt()
const user = { id: crypto.randomUUID(), name: name.trim(), email: address, salt, hash: await hashPassword(password, salt), role: 'member', createdAt: new Date().toISOString() }
```

and in `login`, hash with the **stored** salt: `(await hashPassword(password, user.salt)) !== user.hash`. Add `salt` to what `publicUser` leaves out (it already lists only the fields it sends, so nothing changes there). The hash takes a visible moment now: that moment is the price a thief pays for every guess too. Accounts made earlier have the old kind of hash and can no longer log in: delete `auth-users`, `auth-sessions` and `auth-token` in DevTools → Local Storage and sign up again.

:::check Check
With the old data deleted, make two accounts with the same password. The `hash` values are now completely different, and each user has its own `salt`. Logging in still works. It feels a little slower: that is the point.
:::

### A signed token that expires

The random ticket worked, but the server had to remember every one (`auth-sessions`) and tickets never ran out. A **signed token** carries its own facts, who it is for (`sub`) and when it ends (`exp`), and a **signature** made with a secret only the server knows. The server needs no list: it recomputes the signature, and if it matches and the time has not passed, the token is genuine. This is the idea of a JWT. Add to `secure.js`:

```js file=src/secure.js
// This secret signs the tokens. A real server keeps it private. Here it sits in the page, so anyone could read it:
// the simulation is not secure, it only shows how the pieces fit.
const SECRET = 'classroom-secret-not-secret'

const toBase64Url = (buffer) => btoa(String.fromCharCode(...new Uint8Array(buffer))).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')

// HMAC: a signature that only someone who knows the SECRET can make. Change one letter of the text and it no longer matches.
export const sign = async (text) => {
  const key = await crypto.subtle.importKey('raw', encoder.encode(SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return toBase64Url(await crypto.subtle.sign('HMAC', key, encoder.encode(text)))
}

export const encode = (object) => toBase64Url(encoder.encode(JSON.stringify(object)))

// Anyone can read a token's payload: it is encoded, not encrypted. Never put secrets in it.
export const peek = (token) => {
  try {
    return JSON.parse(atob(token.split('.')[0].replaceAll('-', '+').replaceAll('_', '/')))
  } catch {
    return null
  }
}
```

(`toBase64Url` is a variant of base64 that is safe inside addresses and files.) A token is `body.signature`. In `authApi.js` replace the session list with two helpers and use them:

```js file=src/authApi.js
import { encode, hashPassword, newSalt, peek, sign } from './secure.js'

const HOUR = 60 * 60 * 1000

const makeToken = async (user) => {
  const body = encode({ sub: user.id, exp: Date.now() + HOUR })
  return `${body}.${await sign(body)}`
}

// A token is valid when the signature matches AND it has not expired. Returns the user's record.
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

In `login` return `{ token: await makeToken(user), user: publicUser(user) }` (no more `SESSIONS_KEY`), and `me` becomes `publicUser(await userFromToken(token))`. Add the new sentence `expired: 'The session has expired. Log in again.'` to `messages.js`. To show that anyone can read a token, put the end of the session on the profile page:

```jsx file=src/pages/Profile.jsx
import { peek } from '../secure.js'

// …in Profile: const { user, token } = useAuth()
<dt>Session ends</dt>
<dd>{new Date(peek(token).exp).toLocaleTimeString('en-GB')}</dd>
```

:::check Check
Log in, open DevTools → Local Storage and look at `auth-token`: two parts separated by a dot. Reload: still logged in. Now change one letter of the token and reload: you are logged out, because the signature no longer matches. The profile shows the time the session ends, an hour from the login.
:::

:::mistake Common mistake
Putting something secret in a token because "it looks scrambled". The first part is only encoded: `peek` reads it without any key. A signature protects a token from being **changed**, not from being **read**.
:::

### Roles and an admin page

The first account becomes the admin; all the others are members. In `register`: `role: users.length === 0 ? 'admin' : 'member'`. Now a function that only an admin may call, in `authApi.js`:

```js file=src/authApi.js
// Only an admin may list everyone. The check happens on the "server", not in the page: the page can always be changed by the user.
export const listUsers = async (token) => {
  await wait()
  const user = await userFromToken(token)
  if (user.role !== 'admin') throw new ApiError('forbidden')
  return read(USERS_KEY, []).map(publicUser)
}
```

Add `forbidden: 'This page needs the admin role.'` to the messages. The route wrapper gets an optional `role`, so the page can say "forbidden" (this is for the visitor's comfort; the server check above is the real lock):

```jsx file=src/components/ProtectedRoute.jsx
// …with the other imports:
import { MESSAGES } from '../messages.js'

const ProtectedRoute = ({ role, children }) => {
  // …after the "not logged in" redirect:
  if (role && user.role !== role) return <p className="au__error">{MESSAGES.forbidden}</p>
  return children
}
```

The page, `src/pages/Admin.jsx`. It asks the server for the list with the token, and handles the loading and error states:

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
  if (!users) return <p className="au__muted">One moment…</p>

  return (
    <div className="au__card">
      <h2>Users</h2>
      <ul className="au__users">
        {users.map((user) => (
          <li key={user.id} className="au__user">
            <span>
              <strong>{user.name}</strong> <span className="au__muted">{user.email}</span>
            </span>
            <span className={`au__role au__role--${user.role}`}>{user.role}</span>
            <span className="au__muted">{new Date(user.createdAt).toLocaleDateString('en-GB')}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default Admin
```

Finally, in `src/App.jsx` import the page, add its route, and show the "Users" link in the header only to an admin:

```jsx file=src/App.jsx
import Admin from './pages/Admin.jsx'

// …in Header, after the Profile link:
{user.role === 'admin' && <NavLink to="/admin">Users</NavLink>}

// …and in Routes, next to the /profile route:
<Route
  path="/admin"
  element={
    <ProtectedRoute role="admin">
      <Admin />
    </ProtectedRoute>
  }
/>
```

:::check Check
With a clean `auth-users`, the first account you create shows a "Users" link and the list of accounts on that page (the admin's role badge is purple). Create a second account and log in with it: no "Users" link, and `#/admin` shows "This page needs the admin role." Even if you changed the page's code to show the link, the server would answer `forbidden`: try it while logged in as the second user, by typing this line in the console: `const api = await import('/src/authApi.js'); await api.listUsers(localStorage.getItem('auth-token'))` (it fails with the error `forbidden`). The lesson is done: commit.
:::

:::try Try it
Make the token last 20 seconds (`const HOUR = 20 * 1000`), log in, wait, and open the admin page: "The session has expired". Then add a "Log out everywhere" idea: why is that hard with signed tokens, and easy with the session list from the intermediate level? (Hint: with a list the server can delete an entry; a signed token is valid until it expires.) Real systems often combine both. Next step on a real project: replace `authApi.js` by `fetch` calls to a real server, keep everything else.
:::

import { encode, hashPassword, newSalt, peek, sign } from './secure.js'

// A pretend back end that lives in the browser: the "database" is localStorage, the waiting is a timer.
// This is a TEACHING SIMULATION. Real accounts need a real server: never put real passwords in this app.
const USERS_KEY = 'auth-users'
const HOUR = 60 * 60 * 1000

export class ApiError extends Error {
  constructor(code) {
    super(code)
    this.code = code
  }
}

const wait = () => new Promise((resolve) => setTimeout(resolve, 300 + Math.random() * 300))

const readUsers = () => {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)) ?? []
  } catch {
    return []
  }
}

// What the server sends to the browser: never the salt or the hash.
const publicUser = ({ id, name, email, role, createdAt }) => ({ id, name, email, role, createdAt })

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
  const user = readUsers().find((item) => item.id === payload.sub)
  if (!user) throw new ApiError('badToken')
  return user
}

export const register = async ({ name, email, password }) => {
  await wait()
  const users = readUsers()
  const address = email.trim().toLowerCase()
  if (users.some((user) => user.email === address)) throw new ApiError('emailTaken')
  const salt = newSalt()
  const user = {
    id: crypto.randomUUID(),
    name: name.trim(),
    email: address,
    salt,
    hash: await hashPassword(password, salt),
    role: users.length === 0 ? 'admin' : 'member', // the first account becomes the admin
    createdAt: new Date().toISOString(),
  }
  localStorage.setItem(USERS_KEY, JSON.stringify([...users, user]))
  return publicUser(user)
}

export const login = async ({ email, password }) => {
  await wait()
  const user = readUsers().find((item) => item.email === email.trim().toLowerCase())
  // The same answer for "no such email" and "wrong password": the reply must not tell a stranger which emails exist.
  if (!user || (await hashPassword(password, user.salt)) !== user.hash) throw new ApiError('badLogin')
  return { token: await makeToken(user), user: publicUser(user) }
}

export const me = async (token) => {
  await wait()
  return publicUser(await userFromToken(token))
}

// Only an admin may list everyone. The check happens on the "server", not in the page: the page can always be changed by the user.
export const listUsers = async (token) => {
  await wait()
  const user = await userFromToken(token)
  if (user.role !== 'admin') throw new ApiError('forbidden')
  return readUsers().map(publicUser)
}

export const forgetEverything = () => {
  localStorage.removeItem(USERS_KEY)
  localStorage.removeItem('auth-token')
}

// The "crypto" part of the pretend server, built on the browser's Web Crypto (crypto.subtle).
// A real server does this in its own language; the ideas are exactly the same.
const encoder = new TextEncoder()

// This secret signs the tokens. A real server keeps it private. Here it sits in the page, so anyone could read it:
// the simulation is not secure, it only shows how the pieces fit.
const SECRET = 'classroom-secret-not-secret'

const toHex = (buffer) => [...new Uint8Array(buffer)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
const toBase64Url = (buffer) => btoa(String.fromCharCode(...new Uint8Array(buffer))).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')

// A random text, different for every user, mixed into the password before hashing.
export const newSalt = () => toHex(crypto.getRandomValues(new Uint8Array(16)))

// PBKDF2 hashes the password 100000 times on purpose: slow for a thief who tries millions of guesses.
export const hashPassword = async (password, salt) => {
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: encoder.encode(salt), iterations: 100000 }, key, 256)
  return toHex(bits)
}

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

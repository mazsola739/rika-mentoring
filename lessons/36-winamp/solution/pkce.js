// PKCE ("pixy", Proof Key for Code Exchange): the app makes up a secret, the code verifier, and
// sends only its SHA-256 hash, the code challenge, with the login. When it swaps the code for a
// token, it sends the secret itself; the service hashes it and compares. Whoever steals the code
// on its way back cannot use it without the verifier. A browser app cannot hide a client secret
// (anyone can read its JavaScript), so this one-time secret takes its place.

// Bytes → base64url: base64 with - and _ instead of + and /, and no = padding (safe in a URL).
const base64url = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

// Random, URL-safe text from the browser's cryptographic random generator.
// 48 bytes → 64 characters (the standard allows 43–128 for a verifier).
export const randomString = (bytes = 48) => base64url(crypto.getRandomValues(new Uint8Array(bytes)))

// code_challenge = BASE64URL(SHA-256(code_verifier)): the "S256" method.
export const codeChallenge = async (verifier) => {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))
  return base64url(new Uint8Array(hash))
}

// The verifier and the state must survive the trip to the service and back. With a real service
// the page is left and loaded again, so they wait in sessionStorage (this tab only).
const KEY = 'rika:winamp:pending-login'
let inMemory = null // if sessionStorage is blocked

export const savePendingLogin = (pending) => {
  inMemory = pending
  try {
    sessionStorage.setItem(KEY, JSON.stringify(pending))
  } catch {
    // blocked storage: the in-memory copy is enough here, because this page is never left
  }
}

// Read once, then forget: every login has its own verifier and state.
export const takePendingLogin = () => {
  let pending = inMemory
  try {
    const saved = sessionStorage.getItem(KEY)
    sessionStorage.removeItem(KEY)
    if (saved) pending = JSON.parse(saved)
  } catch {
    // use the in-memory copy
  }
  inMemory = null
  return pending
}

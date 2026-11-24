import { MAP } from './world.js'
import { localize } from './places.js'

// A shareable map is a link: the places travel in the address itself, after #map=, so the site needs
// no server to store them. Only names, positions and statuses go in; photos would make the link far too long.

const MAX_PLACES = 200
const MAX_NAME = 80

// Text → UTF-8 bytes → base64. btoa() only takes characters up to code 255, so the bytes go in one by one.
// base64url swaps + and / for - and _, and drops the = padding, so the code is safe in an address.
const toBase64Url = (text) => {
  let binary = ''
  for (const byte of new TextEncoder().encode(text)) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

const fromBase64Url = (code) => {
  const binary = atob(code.replace(/-/g, '+').replace(/_/g, '/'))
  return new TextDecoder().decode(Uint8Array.from(binary, (c) => c.charCodeAt(0)))
}

// Every place becomes a short array: [name, x, y, 1 = been there / 0 = want to go].
export const encodeMap = (places, lang) =>
  toBase64Url(JSON.stringify(places.map((p) => [localize(p.name, lang), Math.round(p.x), Math.round(p.y), p.status === 'been' ? 1 : 0])))

const isValidEntry = (entry) =>
  Array.isArray(entry) &&
  typeof entry[0] === 'string' &&
  entry[0].trim() !== '' &&
  entry[0].length <= MAX_NAME &&
  Number.isFinite(entry[1]) &&
  Number.isFinite(entry[2]) &&
  entry[1] >= 0 &&
  entry[1] <= MAP.width &&
  entry[2] >= 0 &&
  entry[2] <= MAP.height &&
  (entry[3] === 0 || entry[3] === 1)

// The other way round. Anything can be typed into an address bar, so every entry is checked;
// a broken code gives null instead of an error.
export const decodeMap = (code) => {
  try {
    const data = JSON.parse(fromBase64Url(code))
    if (!Array.isArray(data) || data.length > MAX_PLACES || !data.every(isValidEntry)) return null
    return data.map(([name, x, y, been], i) => ({
      id: `shared-${i}`,
      name: name.trim(),
      x: Math.round(x),
      y: Math.round(y),
      status: been ? 'been' : 'want',
      note: '',
      photo: null,
    }))
  } catch {
    return null
  }
}

// The full link: this page, on its Solution tab, with the map after the #.
export const shareUrl = (places, lang) => {
  const url = new URL(window.location.href)
  url.searchParams.set('view', 'solution')
  url.hash = `map=${encodeMap(places, lang)}`
  return url.href
}

// The code from the current address, or null when the address has no #map= part.
export const sharedCodeFromUrl = () => {
  const match = window.location.hash.match(/^#map=(.*)$/)
  return match ? match[1] : null
}

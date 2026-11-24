import { clamp, fitBox } from './boardGeometry.js'
import { isHexColor } from './colors.js'
import { inLang } from './text.js'
import { isUpload } from './useBoards.js'

// A shared board travels inside the link itself, after "#board=". There is no server: the part of an
// address after # is not even sent to one, the page reads it with JavaScript.
// The way there: board → JSON text → compressed bytes → base64url text (only letters, digits, - and _).
const HASH_PREFIX = '#board='
const MAX_CODE_LENGTH = 50_000 // longer codes are refused before unpacking anything
const MAX_ITEMS = 100

// Chat apps, e-mail programs and QR codes often cut links longer than about this many characters.
export const SAFE_LENGTH = 2000

const round = (value) => Math.round(value * 1000) / 1000

// What goes into a link: the name and the items in layer order, without ids.
// Uploaded pictures stay out: one photo would be tens of thousands of characters.
// Found pictures travel as their short address on this site.
export const boardForSharing = (board, lang) => {
  const layers = [...board.items].sort((a, b) => a.z - b.z)
  const items = layers
    .filter((item) => !isUpload(item))
    .map((item) => {
      const box = { x: round(item.x), y: round(item.y), w: round(item.w), h: round(item.h) }
      if (item.type === 'note') return { type: 'note', ...box, color: item.color, text: inLang(item.text, lang) }
      if (item.type === 'color') return { type: 'color', ...box, color: item.color }
      const src = new URL(item.src, location.href).pathname
      return { type: 'image', ...box, src, ratio: round(item.ratio), alt: inLang(item.alt, lang), credit: item.credit }
    })
  return { data: { name: board.name, items }, leftOut: layers.length - items.length }
}

// Bytes ↔ text with CompressionStream, which every modern browser has built in.
const compress = async (text) => {
  const stream = new Blob([text]).stream().pipeThrough(new CompressionStream('deflate-raw'))
  return new Uint8Array(await new Response(stream).arrayBuffer())
}
const decompress = async (bytes) => {
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))
  return new Response(stream).text()
}

// base64 uses + / and =, which mean something in addresses; base64url uses - and _ and drops the =.
const toBase64Url = (bytes) => {
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
}
const fromBase64Url = (text) => Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), (ch) => ch.charCodeAt(0))

export const encodeBoard = async (data) => toBase64Url(await compress(JSON.stringify(data)))

// The address of this page that opens the Solution tab with the board in it.
export const shareUrl = (code) => {
  const url = new URL(location.href)
  url.searchParams.set('view', 'solution')
  url.hash = HASH_PREFIX.slice(1) + code
  return url.href
}

export const readShareCode = (hash) => (hash.startsWith(HASH_PREFIX) ? hash.slice(HASH_PREFIX.length) : null)

// ── Opening a link: never trust what comes from an address ─────────────────────────
const plainText = (value, max) => (typeof value === 'string' ? value.slice(0, max) : '')

// Only pictures from this site: an address from a link must not make the page load anything elsewhere.
const pathOnThisSite = (src) => {
  try {
    const url = new URL(src, location.href)
    return url.origin === location.origin ? url.pathname : null
  } catch {
    return null
  }
}

const cleanItem = (raw) => {
  if (!raw || typeof raw !== 'object') return null
  const num = (value) => (Number.isFinite(value) ? value : 0)
  const ratio = raw.type === 'image' && Number.isFinite(raw.ratio) ? clamp(raw.ratio, 0.1, 10) : undefined
  const box = fitBox({ x: num(raw.x), y: num(raw.y), w: num(raw.w), h: num(raw.h) }, ratio)
  if (raw.type === 'note' && isHexColor(raw.color)) return { type: 'note', ...box, color: raw.color, text: plainText(raw.text, 1000) }
  if (raw.type === 'color' && isHexColor(raw.color)) return { type: 'color', ...box, color: raw.color }
  const src = raw.type === 'image' && typeof raw.src === 'string' ? pathOnThisSite(raw.src) : null
  if (src) return { type: 'image', ...box, src, ratio, alt: plainText(raw.alt, 200), credit: plainText(raw.credit, 80) }
  return null // anything else is dropped
}

// code → { name, items }. Throws if the code is damaged or is not a board.
export const decodeBoard = async (code) => {
  if (code.length > MAX_CODE_LENGTH) throw new Error('The link is too long')
  const data = JSON.parse(await decompress(fromBase64Url(code)))
  if (!data || !Array.isArray(data.items)) throw new Error('This is not a board')
  return { name: plainText(data.name, 40), items: data.items.slice(0, MAX_ITEMS).map(cleanItem).filter(Boolean) }
}

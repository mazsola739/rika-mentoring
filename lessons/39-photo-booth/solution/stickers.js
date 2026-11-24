// The stickers are small SVG pictures of this site (public/media/photo-booth/stickers/).
// `face` says where a sticker sits on a face box (the box that face detection finds):
// x and y are the sticker's centre (0 = the left / top edge of the face, 1 = the right / bottom edge),
// width is the sticker's width compared with the face's width.
export const STICKERS = [
  { kind: 'glasses', file: 'heart-glasses.svg', face: { x: 0.5, y: 0.4, width: 1 } },
  { kind: 'partyHat', file: 'party-hat.svg', face: { x: 0.5, y: -0.42, width: 0.6 } },
  { kind: 'crown', file: 'crown.svg', face: { x: 0.5, y: -0.22, width: 0.75 } },
  { kind: 'mustache', file: 'mustache.svg', face: { x: 0.5, y: 0.73, width: 0.5 } },
  { kind: 'bunnyEars', file: 'bunny-ears.svg', face: { x: 0.5, y: -0.45, width: 0.9 } },
  { kind: 'sparkles', file: 'sparkles.svg', face: { x: 1.05, y: 0.02, width: 0.45 } },
]

export const STICKER_BY_KIND = Object.fromEntries(STICKERS.map((s) => [s.kind, s]))

// The lesson page is lessons/39-photo-booth/solution/, the site's media folder is three levels up.
export const stickerSrc = (kind) => `../../../media/photo-booth/stickers/${STICKER_BY_KIND[kind].file}`

// Where a face usually is in a webcam picture, as shares of the photo (0–1).
// New stickers start here, and stay where the user drags them when no face is detected.
export const DEFAULT_FACE = { x: 0.34, y: 0.26, width: 0.32, height: 0.42 }

// A sticker's centre and width on a face box, as shares of the photo.
export const placeOnFace = (kind, face) => {
  const { x, y, width } = STICKER_BY_KIND[kind].face
  return { kind, x: face.x + x * face.width, y: face.y + y * face.height, size: width * face.width }
}

// The canvas needs loaded <img> elements to draw the stickers. Each picture loads once.
const loading = new Map()
const loadImage = (kind) => {
  if (!loading.has(kind)) {
    loading.set(
      kind,
      new Promise((resolve, reject) => {
        const image = new Image()
        image.onload = () => resolve(image)
        image.onerror = () => {
          loading.delete(kind) // try again next time
          reject(new Error(`sticker ${kind} did not load`))
        }
        image.src = stickerSrc(kind)
      }),
    )
  }
  return loading.get(kind)
}

// All sticker pictures as a Map: kind → <img>.
export const loadStickerImages = async () => {
  const images = await Promise.all(STICKERS.map((s) => loadImage(s.kind)))
  return new Map(STICKERS.map((s, i) => [s.kind, images[i]]))
}

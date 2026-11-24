import { PEACOCK } from '@shared/ui/palette.js'
import useLocalStorage from './useLocalStorage.js'
import { BOARD_HEIGHT, clamp } from './boardGeometry.js'

// The three kinds of things a board holds:
//   { type: 'note',  text, color }
//   { type: 'color', color }                      a flat color tile
//   { type: 'image', src, ratio, alt?, credit? }  an uploaded file (a data: URL) or a found picture (an address)
// and every item has an id, a box (x, y, w, h as fractions of the board width) and a layer (z).
const KINDS = ['note', 'color', 'image']

// Uploaded files are stored as data: URLs (the picture itself); found pictures as addresses.
export const isUpload = (item) => item.type === 'image' && item.src.startsWith('data:')

export const uid = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

// The first board a visitor sees. Its texts are bilingual; once edited, a note holds a plain string.
const seedBoards = () => {
  const tile = (color, x, y, size, z) => ({ id: uid(), type: 'color', color, x, y, w: size, h: size, z })
  return [
    {
      id: uid(),
      name: '',
      items: [
        {
          id: uid(),
          type: 'image',
          src: '/api/photos/sea-amber/regular.svg',
          ratio: 800 / 1200,
          alt: { en: 'Calm sea, warm orange tones', hu: 'Csendes tenger, meleg narancs tónusok' },
          credit: 'Mira Solé',
          x: 0.05,
          y: 0.06,
          w: 0.4,
          h: 0.4 * (800 / 1200),
          z: 1,
        },
        {
          id: uid(),
          type: 'image',
          src: '/api/photos/flowers-rose/regular.svg',
          ratio: 1,
          alt: { en: 'Garden flowers, soft pink tones', hu: 'Kerti virágok, lágy rózsaszín tónusok' },
          credit: 'Bence Varga',
          x: 0.6,
          y: 0.1,
          w: 0.27,
          h: 0.27,
          z: 2,
        },
        tile(PEACOCK.gold, 0.05, 0.4, 0.11, 3),
        tile(PEACOCK.orange, 0.17, 0.4, 0.11, 4),
        tile(PEACOCK.ruby, 0.29, 0.4, 0.11, 5),
        {
          id: uid(),
          type: 'note',
          text: {
            en: 'Warm sunset light, soft pink and a touch of violet.',
            hu: 'Meleg naplemente, lágy rózsaszín és egy csipet ibolya.',
          },
          color: PEACOCK.gold,
          x: 0.53,
          y: 0.44,
          w: 0.27,
          h: 0.17,
          z: 6,
        },
        tile(PEACOCK.plum, 0.84, 0.47, 0.1, 7),
      ],
    },
  ]
}

const isBoardList = (value) =>
  Array.isArray(value) &&
  value.length > 0 &&
  value.every((b) => typeof b?.id === 'string' && Array.isArray(b.items) && b.items.every((i) => KINDS.includes(i?.type)))

const topZ = (board) => board.items.reduce((max, item) => Math.max(max, item.z), 0)

// Gives a new item its id, size, place and layer. Without x and y it lands in a small
// cascade near the top-left corner, so several new items never hide each other completely.
const placeItem = (item, board, index) => {
  let w = item.w
  let h = item.h ?? w * item.ratio
  if (h > BOARD_HEIGHT * 0.8) {
    h = BOARD_HEIGHT * 0.8 // very tall pictures are scaled down so they fit
    if (item.ratio) w = h / item.ratio
  }
  const offset = ((board.items.length + index) % 6) * 0.035
  return {
    ...item,
    id: uid(),
    w,
    h,
    x: clamp(item.x ?? 0.06 + offset, 0, 1 - w),
    y: clamp(item.y ?? 0.06 + offset, 0, BOARD_HEIGHT - h),
    z: topZ(board) + 1 + index,
  }
}

// All boards and their items, saved in localStorage. The components only call these functions.
const useBoards = () => {
  const [boards, setBoards, saveFailed] = useLocalStorage('rika:mood-board:boards', seedBoards, isBoardList)
  const [activeId, setActiveId] = useLocalStorage('rika:mood-board:active', null)
  const active = boards.find((b) => b.id === activeId) ?? boards[0]

  // Changes only the open board; every other board stays the same object.
  const updateActive = (change) => setBoards((list) => list.map((b) => (b.id === active.id ? change(b) : b)))

  const addItems = (newItems) => {
    const placed = newItems.map((item, i) => placeItem(item, active, i))
    updateActive((b) => ({ ...b, items: [...b.items, ...placed] }))
    return placed.map((item) => item.id)
  }

  return {
    boards,
    active,
    saveFailed,
    selectBoard: setActiveId,

    // A new board, empty or with items that already have their places (a shared board).
    addBoard: (name = '', items = []) => {
      const board = { id: uid(), name, items: items.map((item, i) => ({ ...item, id: uid(), z: i + 1 })) }
      setBoards((list) => [...list, board])
      setActiveId(board.id)
    },
    renameBoard: (name) => updateActive((b) => ({ ...b, name })),
    removeBoard: (id) => {
      if (boards.length < 2) return
      const index = boards.findIndex((b) => b.id === id)
      const neighbour = boards[index + 1] ?? boards[index - 1]
      setBoards((list) => list.filter((b) => b.id !== id))
      setActiveId(neighbour.id)
    },

    addItem: (item) => addItems([item])[0],
    addItems,
    updateItem: (itemId, patch) =>
      updateActive((b) => ({ ...b, items: b.items.map((i) => (i.id === itemId ? { ...i, ...patch } : i)) })),
    bringToFront: (itemId) =>
      updateActive((b) => {
        const top = topZ(b)
        const item = b.items.find((i) => i.id === itemId)
        if (!item || item.z === top) return b
        return { ...b, items: b.items.map((i) => (i.id === itemId ? { ...i, z: top + 1 } : i)) }
      }),
    removeItem: (itemId) => updateActive((b) => ({ ...b, items: b.items.filter((i) => i.id !== itemId) })),
  }
}

export default useBoards

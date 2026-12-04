// The board is a fixed sheet of 900 x 560 pixels. An item is { id, type, x, y, w, h, z, … } with its own extra fields:
//   note:  text    image: src    color: color
export const BOARD_W = 900
export const BOARD_H = 560

export const SEED = {
  current: 'cabin',
  boards: {
    cabin: {
      name: 'Cabin in the woods',
      items: [
        { id: 'i1', type: 'color', x: 40, y: 40, w: 120, h: 120, z: 1, color: '#2f5d50' },
        { id: 'i2', type: 'color', x: 180, y: 70, w: 120, h: 120, z: 2, color: '#e9c46a' },
        { id: 'i3', type: 'color', x: 100, y: 190, w: 120, h: 120, z: 3, color: '#a8431f' },
        { id: 'i4', type: 'note', x: 340, y: 60, w: 220, h: 140, z: 4, text: 'Warm light, wood, wool blankets. Quiet mornings.' },
        { id: 'i5', type: 'note', x: 360, y: 240, w: 200, h: 120, z: 5, text: 'Idea: a big window that looks at the trees.' },
      ],
    },
  },
}

// New items start in a cascade, so they do not sit exactly on top of each other.
export const startSpot = (count) => ({ x: 30 + (count % 8) * 36, y: 30 + (count % 8) * 30 })

export const nextZ = (items) => items.reduce((top, item) => Math.max(top, item.z), 0) + 1

// State: { z, windows: [{ id, x, y, w, h, z, minimized, maximized }] }
// `id` is the id of the app: every app has at most one window. `z` is the stacking order: the bigger, the closer to
// the front. Every case returns a new state; nothing is changed in place.
export const MIN_W = 240
export const MIN_H = 140

export const initialState = { z: 0, windows: [] }

const change = (state, id, update) => ({ ...state, windows: state.windows.map((win) => (win.id === id ? update(win) : win)) })

// Brings a window to the front (and out of the taskbar).
const raise = (state, id) => ({ ...change(state, id, (win) => ({ ...win, z: state.z + 1, minimized: false })), z: state.z + 1 })

export const windowsReducer = (state, action) => {
  switch (action.type) {
    case 'open': {
      if (state.windows.some((win) => win.id === action.id)) return raise(state, action.id) // already open: just show it
      const step = (state.windows.length % 6) * 28 // each new window sits a bit lower and to the right
      const win = { id: action.id, x: 36 + step, y: 24 + step, w: action.w, h: action.h, z: state.z + 1, minimized: false, maximized: false }
      return { z: state.z + 1, windows: [...state.windows, win] }
    }
    case 'focus':
      return raise(state, action.id)
    case 'close':
      return { ...state, windows: state.windows.filter((win) => win.id !== action.id) }
    case 'closeAll':
      return { ...state, windows: [] }
    case 'move':
      return change(state, action.id, (win) => ({ ...win, x: action.x, y: action.y }))
    case 'resize':
      return change(state, action.id, (win) => ({ ...win, w: Math.max(MIN_W, action.w), h: Math.max(MIN_H, action.h) }))
    case 'minimize':
      return change(state, action.id, (win) => ({ ...win, minimized: true }))
    case 'toggleMax':
      return change(state, action.id, (win) => ({ ...win, maximized: !win.maximized }))
    default:
      return state
  }
}

// The active window is the highest one that is not minimized.
export const activeId = (state) => state.windows.filter((win) => !win.minimized).sort((a, b) => b.z - a.z)[0]?.id ?? null

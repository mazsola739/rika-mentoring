// The drawing as plain data: its layers (bottom first) and its entries (strokes, shapes and
// "clear" marks, oldest first). Every change is an action object, so the very same change can
// run in this tab and in every other tab that draws along.
// A random id for tabs, entries and layers. (crypto.randomUUID() works only on https:// and
// localhost, but this also works when a phone opens the dev server over the local network.)
export const newId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36)

export const createDrawing = () => ({
  layers: [{ id: 'layer-1', n: 1 }], // n is the number in the layer's name ("Layer 1")
  entries: [],
})

// Entries stay in time order (the id breaks ties), so every tab stacks them the same way.
const byTime = (a, b) => a.at - b.at || a.id.localeCompare(b.id)

const drawingReducer = (drawing, action) => {
  const { layers, entries } = drawing
  switch (action.type) {
    case 'add': {
      const { entry } = action
      const known = entries.some((e) => e.id === entry.id)
      const layerExists = layers.some((layer) => layer.id === entry.layer)
      if (known || !layerExists) return drawing
      return { ...drawing, entries: [...entries, entry].sort(byTime) }
    }
    case 'remove':
      return { ...drawing, entries: entries.filter((e) => e.id !== action.id) }
    case 'addLayer':
      if (layers.some((layer) => layer.id === action.layer.id)) return drawing
      return { ...drawing, layers: [...layers, action.layer] }
    case 'removeLayer':
      if (layers.length < 2) return drawing // there is always at least one layer
      return {
        layers: layers.filter((layer) => layer.id !== action.id),
        entries: entries.filter((e) => e.layer !== action.id),
      }
    case 'moveLayer': {
      // step: +1 moves the layer up (in front), -1 moves it down
      const from = layers.findIndex((layer) => layer.id === action.id)
      const to = from + action.step
      if (from === -1 || to < 0 || to >= layers.length) return drawing
      const next = layers.filter((layer) => layer.id !== action.id)
      next.splice(to, 0, layers[from])
      return { ...drawing, layers: next }
    }
    case 'load':
      // A tab that has just opened takes the drawing of the tabs already open.
      return action.drawing
    default:
      return drawing
  }
}

export default drawingReducer

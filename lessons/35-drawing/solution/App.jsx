import { useState } from 'react'
import AppFrame from '@shared/ui/AppFrame.jsx'
import { useText } from '@shared/i18n.js'
import { TEXT } from './text.js'
import { DEFAULT_COLOR, MAX_LAYERS, MAX_SIZE, MIN_SIZE, SIZE_STEP, TOOLS } from './tools.js'
import { visibleEntries } from './render.js'
import { downloadFile, drawingToPng } from './saveImage.js'
import { newId } from './drawingReducer.js'
import useSharedDrawing from './useSharedDrawing.js'
import useHistory from './useHistory.js'
import useShortcuts from './useShortcuts.js'
import Toolbar from './Toolbar.jsx'
import DrawingBoard from './DrawingBoard.jsx'
import LayerPanel from './LayerPanel.jsx'
import LivePanel from './LivePanel.jsx'
import './app.css'

const timestamp = () => new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')

const DrawingApp = () => {
  const t = useText(TEXT)
  const { me, drawing, apply, drafts, shareDraft, dropDraft, peers, supported } = useSharedDrawing()
  const history = useHistory(drawing, apply, me)
  const [tool, setTool] = useState('brush')
  const [size, setSize] = useState(12)
  const [color, setColor] = useState(DEFAULT_COLOR)
  const [activeId, setActiveId] = useState(drawing.layers[0].id)
  const [hidden, setHidden] = useState([]) // ids of the layers hidden in this tab
  const [input, setInput] = useState('none') // the last pointer: mouse, touch or pen
  const [status, setStatus] = useState(null) // { key, count } of the last action, read out by screen readers

  const { layers, entries } = drawing
  // Another tab may have deleted the active layer: then draw on the top one.
  const activeLayer = layers.some((layer) => layer.id === activeId) ? activeId : layers.at(-1).id
  const activeEntries = entries.filter((entry) => entry.layer === activeLayer)
  const canClear = visibleEntries(activeEntries).length > 0

  // The count makes the live region change even when the same message comes twice in a row.
  const announce = (key) => setStatus((last) => ({ key, count: (last?.count ?? 0) + 1 }))

  const undo = () => {
    if (history.undo()) announce('undo')
  }
  const redo = () => {
    if (history.redo()) announce('redo')
  }

  const clear = () => {
    if (!canClear) return
    // Clearing is an entry too, so it can be undone, and the other tabs get it like a stroke.
    history.add({ id: newId(), by: me, at: Date.now(), layer: activeLayer, tool: 'clear' })
    announce('clear')
  }

  const pickColor = (value) => {
    setColor(value)
    if (tool === 'eraser') setTool('brush') // picking a color means you want to paint
  }

  const save = async () => {
    try {
      const visible = layers.filter((layer) => !hidden.includes(layer.id))
      const blob = await drawingToPng(visible, entries)
      downloadFile(blob, `${t.fileName}-${timestamp()}.png`)
      announce('saved')
    } catch {
      announce('exportFailed')
    }
  }

  const addLayer = () => {
    if (layers.length >= MAX_LAYERS) return
    const layer = { id: newId(), n: Math.max(...layers.map((l) => l.n)) + 1 }
    apply({ type: 'addLayer', layer })
    setActiveId(layer.id)
    announce('layerAdded')
  }

  const deleteLayer = () => {
    if (layers.length < 2) return
    if (activeEntries.length > 0 && !window.confirm(t.deleteConfirm)) return
    apply({ type: 'removeLayer', id: activeLayer })
    announce('layerDeleted')
  }

  const toggleLayer = (id) => setHidden((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]))

  const resize = (step) => setSize((value) => Math.min(MAX_SIZE, Math.max(MIN_SIZE, value + step)))

  useShortcuts({
    'mod+z': undo,
    'mod+shift+z': redo,
    'mod+y': redo,
    ...Object.fromEntries(TOOLS.map(({ name, key }) => [key, () => setTool(name)])),
    '[': () => resize(-SIZE_STEP),
    '-': () => resize(-SIZE_STEP),
    ']': () => resize(SIZE_STEP),
    '+': () => resize(SIZE_STEP),
    '=': () => resize(SIZE_STEP),
  })

  const message = status ? t.status[status.key] + (status.count % 2 ? '' : ' ') : ''
  // These two are also shown on the page, not only read out.
  const showNotice = status?.key === 'exportFailed' || (status?.key === 'hiddenLayer' && hidden.includes(activeLayer))

  return (
    <div className="dr">
      <Toolbar
        tool={tool}
        onTool={setTool}
        size={size}
        onSize={setSize}
        color={color}
        onColor={pickColor}
        canUndo={history.canUndo}
        canRedo={history.canRedo}
        canClear={canClear}
        onUndo={undo}
        onRedo={redo}
        onClear={clear}
        onSave={save}
      />

      <DrawingBoard
        me={me}
        layers={layers}
        entries={entries}
        hidden={hidden}
        activeLayer={activeLayer}
        tool={tool}
        color={color}
        size={size}
        drafts={drafts}
        label={t.canvas}
        onDraft={shareDraft}
        onDropDraft={dropDraft}
        onCommit={history.add}
        onBlocked={() => announce('hiddenLayer')}
        onInput={setInput}
      />

      <p className="dr-hint">{t.input[input] ?? t.input.none}</p>
      {showNotice && <p className="dr-notice">{t.status[status.key]}</p>}

      <div className="dr-side">
        <LayerPanel
          layers={layers}
          activeLayer={activeLayer}
          hidden={hidden}
          canAdd={layers.length < MAX_LAYERS}
          onSelect={setActiveId}
          onToggle={toggleLayer}
          onMove={(id, step) => apply({ type: 'moveLayer', id, step })}
          onAdd={addLayer}
          onDelete={deleteLayer}
        />
        <LivePanel supported={supported} peerCount={peers.length} someoneDrawing={Object.keys(drafts).length > 0} />
      </div>

      <details className="dr-keys">
        <summary>{t.shortcuts}</summary>
        <dl>
          {t.keys.map(([keys, action]) => (
            <div key={keys}>
              <dt>
                <kbd>{keys}</kbd>
              </dt>
              <dd>{action}</dd>
            </div>
          ))}
        </dl>
      </details>

      <p className="visually-hidden" aria-live="polite">
        {message}
      </p>
    </div>
  )
}

const App = () => {
  return (
    <AppFrame slug="drawing">
      <DrawingApp />
    </AppFrame>
  )
}

export default App

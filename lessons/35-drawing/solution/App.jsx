import { useEffect, useRef, useState } from 'react'
import { useText } from '@shared/i18n.js'
import './app.css'
import Toolbar, { COLORS } from './components/Toolbar.jsx'
import { TEXT } from './text.js'

const WIDTH = 600
const HEIGHT = 400

const App = () => {
  const t = useText(TEXT)
  const canvasRef = useRef(null)
  const stroke = useRef(null) // the stroke being drawn: { start, last, snapshot }
  const undoStack = useRef([]) // earlier pictures (ImageData), newest last
  const redoStack = useRef([])
  const [color, setColor] = useState(COLORS[0])
  const [size, setSize] = useState(6)
  const [tool, setTool] = useState('brush')
  const [steps, setSteps] = useState({ undo: 0, redo: 0 }) // only so that the buttons know when to be disabled

  const context = () => canvasRef.current.getContext('2d', { willReadFrequently: true })
  const countSteps = () => setSteps({ undo: undoStack.current.length, redo: redoStack.current.length })

  const paintBackground = () => {
    const ctx = context()
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, WIDTH, HEIGHT)
  }

  useEffect(paintBackground, [])

  // From the pointer position on the page to a position on the canvas (the canvas is scaled by CSS).
  const point = (event) => {
    const rect = canvasRef.current.getBoundingClientRect()
    return { x: ((event.clientX - rect.left) * WIDTH) / rect.width, y: ((event.clientY - rect.top) * HEIGHT) / rect.height }
  }

  const style = (event) => {
    const ctx = context()
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = tool === 'eraser' ? '#fff' : color
    ctx.lineWidth = tool === 'eraser' ? size * 2 : size * (0.4 + event.pressure * 1.2) // a mouse reports 0.5, a pen reports its pressure
    return ctx
  }

  const onPointerDown = (event) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    const ctx = context()
    const snapshot = ctx.getImageData(0, 0, WIDTH, HEIGHT)
    undoStack.current = [...undoStack.current.slice(-29), snapshot]
    redoStack.current = []
    const start = point(event)
    stroke.current = { start, last: start, snapshot }
    if (tool === 'brush' || tool === 'eraser') {
      const pen = style(event)
      pen.beginPath()
      pen.moveTo(start.x, start.y)
      pen.lineTo(start.x + 0.01, start.y) // a click without moving leaves a dot
      pen.stroke()
    }
    countSteps()
  }

  const onPointerMove = (event) => {
    if (!stroke.current) return
    const { start, last, snapshot } = stroke.current
    const here = point(event)
    const pen = style(event)
    if (tool === 'brush' || tool === 'eraser') {
      pen.beginPath()
      pen.moveTo(last.x, last.y)
      pen.lineTo(here.x, here.y)
      pen.stroke()
      stroke.current.last = here
      return
    }
    // A shape: put the picture back as it was, then draw the shape from the start to here.
    pen.putImageData(snapshot, 0, 0)
    pen.beginPath()
    if (tool === 'line') {
      pen.moveTo(start.x, start.y)
      pen.lineTo(here.x, here.y)
    } else if (tool === 'rect') {
      pen.rect(start.x, start.y, here.x - start.x, here.y - start.y)
    } else {
      pen.ellipse((start.x + here.x) / 2, (start.y + here.y) / 2, Math.abs(here.x - start.x) / 2, Math.abs(here.y - start.y) / 2, 0, 0, Math.PI * 2)
    }
    pen.stroke()
  }

  const onPointerUp = () => {
    stroke.current = null
  }

  const undo = () => {
    const previous = undoStack.current.pop()
    if (!previous) return
    redoStack.current.push(context().getImageData(0, 0, WIDTH, HEIGHT))
    context().putImageData(previous, 0, 0)
    countSteps()
  }

  const redo = () => {
    const next = redoStack.current.pop()
    if (!next) return
    undoStack.current.push(context().getImageData(0, 0, WIDTH, HEIGHT))
    context().putImageData(next, 0, 0)
    countSteps()
  }

  const clear = () => {
    undoStack.current.push(context().getImageData(0, 0, WIDTH, HEIGHT))
    redoStack.current = []
    paintBackground()
    countSteps()
  }

  const save = () => {
    const link = document.createElement('a')
    link.href = canvasRef.current.toDataURL('image/png')
    link.download = 'drawing.png'
    link.click()
  }

  return (
    <main className="paint">
      <h1 className="paint__title">{t.title}</h1>
      <Toolbar
        color={color}
        size={size}
        tool={tool}
        canUndo={steps.undo > 0}
        canRedo={steps.redo > 0}
        onColor={setColor}
        onSize={setSize}
        onTool={setTool}
        onUndo={undo}
        onRedo={redo}
        onClear={clear}
        onSave={save}
      />
      <canvas
        ref={canvasRef}
        className="paint__canvas"
        width={WIDTH}
        height={HEIGHT}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      />
      <p className="paint__hint" style={{ margin: 0, color: '#5b6576', fontSize: '0.9rem' }}>
        {t.hint}
      </p>
    </main>
  )
}

export default App

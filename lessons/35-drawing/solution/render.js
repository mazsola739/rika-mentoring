// Painting with the Canvas API. Every canvas of the app has 1200 × 900 pixels; CSS only scales it
// to the screen. So every tab, every screen size and the saved PNG use the same coordinates.
export const WIDTH = 1200
export const HEIGHT = 900
export const PAPER = '#ffffff'

export const SHAPES = ['line', 'rect', 'ellipse']
export const isShape = (tool) => SHAPES.includes(tool)

// An entry is one thing drawn on a layer:
//   { id, by, at, layer, tool, color, size, points }
// tool is 'brush', 'eraser', 'line', 'rect', 'ellipse' or 'clear'. A stroke has many points
// ([x, y, pressure]); a shape has two: where the drag started and where it ended.

const middle = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]

const setStyle = (ctx, entry) => {
  // The eraser cuts transparent holes into its own layer, so the layers below show through.
  ctx.globalCompositeOperation = entry.tool === 'eraser' ? 'destination-out' : 'source-over'
  ctx.strokeStyle = entry.color
  ctx.fillStyle = entry.color
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
}

// A round dot where a stroke starts, so a single click or tap leaves a mark too.
export const drawStrokeStart = (ctx, entry) => {
  const [x, y, pressure] = entry.points[0]
  setStyle(ctx, entry)
  ctx.beginPath()
  ctx.arc(x, y, (entry.size * pressure) / 2, 0, Math.PI * 2)
  ctx.fill()
}

// A smooth curve through the points: from the middle of one segment to the middle of the next,
// bending through the real point between them (a quadratic Bézier curve).
// `from` lets live drawing paint only the points that have just arrived.
export const drawStrokeSegments = (ctx, entry, from = 1) => {
  const { points } = entry
  setStyle(ctx, entry)
  for (let i = Math.max(1, from); i < points.length; i++) {
    const control = points[i - 1]
    const [startX, startY] = i >= 2 ? middle(points[i - 2], control) : control
    const [endX, endY] = middle(control, points[i])
    ctx.lineWidth = entry.size * control[2] // a pen pressed harder draws a wider line
    ctx.beginPath()
    ctx.moveTo(startX, startY)
    ctx.quadraticCurveTo(control[0], control[1], endX, endY)
    ctx.stroke()
  }
}

// The last half segment, drawn when the pointer is lifted.
export const drawStrokeEnd = (ctx, entry) => {
  const { points } = entry
  if (points.length < 2) return
  const last = points.at(-1)
  const [startX, startY] = middle(points.at(-2), last)
  setStyle(ctx, entry)
  ctx.lineWidth = entry.size * last[2]
  ctx.beginPath()
  ctx.moveTo(startX, startY)
  ctx.lineTo(last[0], last[1])
  ctx.stroke()
}

const drawShape = (ctx, entry) => {
  const [[x1, y1], [x2, y2]] = entry.points
  setStyle(ctx, entry)
  ctx.lineWidth = entry.size
  ctx.beginPath()
  if (entry.tool === 'line') {
    ctx.moveTo(x1, y1)
    ctx.lineTo(x2, y2)
  } else if (entry.tool === 'rect') {
    ctx.rect(x1, y1, x2 - x1, y2 - y1)
  } else {
    // The ellipse fills the box between the two corners.
    ctx.ellipse((x1 + x2) / 2, (y1 + y2) / 2, Math.abs(x2 - x1) / 2, Math.abs(y2 - y1) / 2, 0, 0, Math.PI * 2)
  }
  ctx.stroke()
}

export const drawEntry = (ctx, entry) => {
  if (isShape(entry.tool)) {
    drawShape(ctx, entry)
    return
  }
  drawStrokeStart(ctx, entry)
  drawStrokeSegments(ctx, entry)
  drawStrokeEnd(ctx, entry)
}

// Only what comes after a layer's last "clear" is on that layer.
export const visibleEntries = (entries) => entries.slice(entries.findLastIndex((entry) => entry.tool === 'clear') + 1)

// Repaints one layer from scratch: its entries in order, then the stroke being drawn on it, if any.
export const paintLayer = (ctx, entries, live = null) => {
  ctx.clearRect(0, 0, WIDTH, HEIGHT)
  visibleEntries(entries).forEach((entry) => drawEntry(ctx, entry))
  if (live) drawEntry(ctx, live)
}

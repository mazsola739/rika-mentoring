import { useEffect, useRef, useState } from 'react'
import { drawGame } from './draw.js'

// The board as a <canvas>. React renders the element; drawGame() paints the pixels
// every time the game changes. Other props (the swipe handlers) go straight to the canvas.
const GameCanvas = ({ game, colors, label, ...handlers }) => {
  const canvasRef = useRef(null)
  const [size, setSize] = useState(0)

  // Sharp on every screen: the drawing buffer is the CSS size × devicePixelRatio.
  useEffect(() => {
    const canvas = canvasRef.current
    const observer = new ResizeObserver(() => {
      setSize(Math.round(canvas.clientWidth * (window.devicePixelRatio || 1)))
    })
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (size > 0) drawGame(canvasRef.current.getContext('2d'), game, colors)
  }, [game, colors, size])

  return (
    <canvas
      ref={canvasRef}
      className="sn-canvas"
      width={size}
      height={size}
      role="img"
      aria-label={label}
      {...handlers}
    />
  )
}

export default GameCanvas

import { useEffect, useRef } from 'react'
import { spectrum } from '../engine.js'

// The visualizer: bars that follow the sound, redrawn on every animation frame while playing.
const Scope = ({ playing }) => {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const color = getComputedStyle(canvas).color
    let frame
    const draw = () => {
      const bars = playing ? spectrum() : new Uint8Array(32)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.fillStyle = color
      const width = canvas.width / bars.length
      bars.forEach((value, i) => {
        const height = (value / 255) * canvas.height
        ctx.fillRect(i * width + 1, canvas.height - height, width - 2, height)
      })
      if (playing) frame = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(frame)
  }, [playing])

  return <canvas ref={canvasRef} className="amp__scope" width="256" height="40" aria-hidden="true" />
}

export default Scope

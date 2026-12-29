import { useEffect } from 'react'
import { applyFilter } from '../filters.js'
import { drawPattern } from '../pattern.js'

export const WIDTH = 480
export const HEIGHT = 360

// The picture you see (and the picture that gets photographed): a canvas redrawn on every animation frame.
const Stage = ({ canvasRef, video, filter, count, flash }) => {
  useEffect(() => {
    const ctx = canvasRef.current.getContext('2d', { willReadFrequently: true })
    let frame
    const draw = (time) => {
      ctx.save()
      ctx.translate(WIDTH, 0)
      ctx.scale(-1, 1) // mirror it, like a mirror
      if (video) ctx.drawImage(video, 0, 0, WIDTH, HEIGHT)
      else drawPattern(ctx, WIDTH, HEIGHT, time)
      ctx.restore()
      applyFilter(ctx, WIDTH, HEIGHT, filter)
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [canvasRef, video, filter])

  return (
    <div className="booth__stage">
      <canvas ref={canvasRef} className="booth__canvas" width={WIDTH} height={HEIGHT} />
      {count > 0 && (
        <div className="booth__count" aria-live="assertive">
          {count}
        </div>
      )}
      {flash && <div className="booth__flash" />}
    </div>
  )
}

export default Stage

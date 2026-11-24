import { useEffect, useState } from 'react'
import { frameCrop } from './capture.js'

// FaceDetector (part of the Shape Detection API) is only in some browsers, so we check first.
export const canDetectFaces = typeof window !== 'undefined' && 'FaceDetector' in window

const DETECT_EVERY_MS = 100
const MISSES_BEFORE_LOST = 8 // a blink or a quick turn should not make the stickers jump away

// The detector's face box is in video pixels. The photo is a 4:3 crop of the video and mirrored,
// so we move the box into the crop, turn it into shares (0–1) and flip it horizontally.
const toPhotoBox = (box, video) => {
  const { sx, sy, sw, sh } = frameCrop(video)
  const width = box.width / sw
  return { x: 1 - (box.x - sx) / sw - width, y: (box.y - sy) / sh, width, height: box.height / sh }
}

// Moves the old box part of the way to the new one, so the stickers glide instead of jittering.
const smooth = (old, next) =>
  old ? Object.fromEntries(Object.entries(next).map(([key, value]) => [key, old[key] + (value - old[key]) * 0.6])) : next

// Looks for a face in the video ten times a second while `enabled` is true.
// status: 'idle' (not looking) | 'searching' | 'tracking' (face = the face box) | 'unavailable'
const useFaceTracking = (videoRef, enabled) => {
  const [result, setResult] = useState({ status: 'idle', face: null })

  useEffect(() => {
    if (!enabled || !canDetectFaces) return
    const detector = new window.FaceDetector({ fastMode: true, maxDetectedFaces: 1 })
    let stopped = false
    let timer
    let misses = 0 // frames in a row without a face

    const detect = async () => {
      const video = videoRef.current
      if (video?.videoWidth) {
        try {
          const [found] = await detector.detect(video)
          if (stopped) return
          if (found) {
            misses = 0
            setResult((old) => ({ status: 'tracking', face: smooth(old.face, toPhotoBox(found.boundingBox, video)) }))
          } else if (++misses > MISSES_BEFORE_LOST) {
            setResult((old) => (old.status === 'searching' ? old : { status: 'searching', face: null }))
          }
        } catch (error) {
          // Some browsers have the API but no face detector on this device: stop trying.
          if (error.name === 'NotSupportedError') {
            if (!stopped) setResult({ status: 'unavailable', face: null })
            return
          }
        }
      }
      if (!stopped) timer = setTimeout(detect, DETECT_EVERY_MS)
    }

    setResult({ status: 'searching', face: null })
    detect()
    return () => {
      stopped = true
      clearTimeout(timer)
      setResult({ status: 'idle', face: null })
    }
  }, [enabled, videoRef])

  return result
}

export default useFaceTracking

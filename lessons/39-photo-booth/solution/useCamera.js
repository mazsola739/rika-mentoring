import { useEffect, useState } from 'react'

// Asks the browser for the webcam. status: 'loading' | 'live' | 'pattern' (no camera: the page draws a test picture instead).
export const useCamera = () => {
  const [camera, setCamera] = useState({ status: 'loading', video: null })

  useEffect(() => {
    let cancelled = false
    let stream = null

    const start = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error('No camera API')
        stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 }, audio: false })
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop())
          return
        }
        // A <video> element that is never put on the page: only the canvas shows it.
        const video = document.createElement('video')
        video.srcObject = stream
        video.muted = true
        video.playsInline = true
        await video.play()
        if (!cancelled) setCamera({ status: 'live', video })
      } catch {
        if (!cancelled) setCamera({ status: 'pattern', video: null })
      }
    }
    start()

    // Let go of the camera when the page closes, so the little camera light goes off.
    return () => {
      cancelled = true
      stream?.getTracks().forEach((track) => track.stop())
    }
  }, [])

  return camera
}

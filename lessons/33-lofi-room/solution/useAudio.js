import { useEffect, useRef, useState } from 'react'

// One looping sound, played by an audio element that lives in a ref (it is not drawn on the page).
// React state decides whether it plays and how loud; the effects copy that onto the element.
// Call it once per sound, and several sounds play at the same time, each with its own volume.
export const useAudio = (src, { playing, volume }) => {
  const audioRef = useRef(null)
  const [blocked, setBlocked] = useState(false)

  // A new audio element for every file. The cleanup stops it when the file changes
  // or the component leaves the page; otherwise the sound would keep playing.
  useEffect(() => {
    if (!src) return
    const audio = new Audio(src)
    audio.loop = true
    audioRef.current = audio
    return () => {
      audio.pause()
      audio.removeAttribute('src')
      audio.load() // lets the browser free the decoded sound
      audioRef.current = null
    }
  }, [src])

  // Ears hear loudness on a curve: squaring the slider value makes the steps feel even.
  // (iPhones ignore `volume` on audio elements; there only the 0 = paused part works.)
  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume * volume
  }, [src, volume])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    setBlocked(false)
    if (!playing) {
      audio.pause()
      return
    }
    // play() returns a promise. Browsers reject it when no click came before (autoplay rules);
    // an AbortError only means pause() came first, which is fine.
    audio.play().catch((error) => {
      if (error.name !== 'AbortError') setBlocked(true)
    })
  }, [src, playing])

  return { blocked }
}

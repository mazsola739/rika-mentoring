import { useEffect, useState } from 'react'
import { generateSounds, revokeSounds } from './sounds/generateSounds.js'

// Real recordings go here once they exist, and then the generator is skipped, for example:
// { music: '../../../media/lofi-room/music.mp3', rain: '…/rain.mp3', cafe: '…', fire: '…', chime: '…' }
const RECORDINGS = null

// The addresses of the room's sounds: { music, rain, cafe, fire, chime }, or null until they are ready.
export const useSoundFiles = () => {
  const [sounds, setSounds] = useState(RECORDINGS)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (RECORDINGS) return
    let cancelled = false
    let made = null
    generateSounds()
      .then((urls) => {
        // The room may have closed while the sounds were being made: then nobody needs them.
        if (cancelled) return revokeSounds(urls)
        made = urls
        setSounds(urls)
      })
      .catch(() => {
        if (!cancelled) setFailed(true)
      })
    // Cleanup: free the generated files when the room closes.
    return () => {
      cancelled = true
      if (made) revokeSounds(made)
    }
  }, [])

  return { sounds, failed }
}

import { useEffect, useState } from 'react'
import extractPalette from './imagePalette.js'

// Palettes already worked out, by picture address: selecting a picture again needs no new canvas work.
const cache = new Map()

// The main colors of the picture at `src` (null: no picture selected).
// Returns { status: 'idle' | 'loading' | 'ready' | 'error', colors }.
const useImagePalette = (src) => {
  const [result, setResult] = useState({ src: null, colors: [], failed: false })

  useEffect(() => {
    if (!src) return
    let ignore = false // set when src changes before the work is done
    if (!cache.has(src)) cache.set(src, extractPalette(src))
    cache
      .get(src)
      .then((colors) => !ignore && setResult({ src, colors, failed: false }))
      .catch(() => {
        cache.delete(src) // try again next time
        if (!ignore) setResult({ src, colors: [], failed: true })
      })
    return () => {
      ignore = true
    }
  }, [src])

  if (!src) return { status: 'idle', colors: [] }
  if (result.src !== src) return { status: 'loading', colors: [] }
  return { status: result.failed ? 'error' : 'ready', colors: result.colors }
}

export default useImagePalette

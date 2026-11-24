import { useEffect, useState } from 'react'
import { decodeMap, sharedCodeFromUrl } from './shareLink.js'

const readSharedMap = () => {
  const code = sharedCodeFromUrl()
  if (code === null) return null
  const places = decodeMap(code)
  return places ? { code, places } : { code, broken: true }
}

// The map in the address (#map=…), if there is one: { code, places } or { code, broken: true }, else null.
// It follows the address: a new link pasted into the same tab changes only the hash, without a reload.
export const useSharedMap = () => {
  const [shared, setShared] = useState(readSharedMap)

  useEffect(() => {
    const onHashChange = () => setShared(readSharedMap())
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  // Back to your own map: take #map=… out of the address without adding a history entry.
  const closeShared = () => {
    const url = new URL(window.location.href)
    url.hash = ''
    window.history.replaceState(null, '', url)
    setShared(null)
  }

  return [shared, closeShared]
}

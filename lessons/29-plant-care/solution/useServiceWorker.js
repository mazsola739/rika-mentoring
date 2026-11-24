import { useEffect, useState } from 'react'
import { SW_SCOPE, SW_URL, getOwnRegistration, swSupported } from './pwa.js'

const CACHE_PREFIX = 'rika-plant-care-' // the caches sw.js creates

// Resolves when a newly registered worker has installed and taken over (rejects if installing failed).
const whenActive = (registration) =>
  new Promise((resolve, reject) => {
    const worker = registration.installing ?? registration.waiting ?? registration.active
    if (!worker) return reject(new Error('No service worker in the registration'))
    if (worker.state === 'activated') return resolve(worker)
    worker.addEventListener('statechange', () => {
      if (worker.state === 'activated') resolve(worker)
      if (worker.state === 'redundant') reject(new Error('The service worker could not install'))
    })
  })

// The files this page loaded from its own site before the worker existed.
const loadedFiles = () =>
  [window.location.href, ...performance.getEntriesByType('resource').map((entry) => entry.name)].filter(
    (url) => new URL(url).origin === window.location.origin,
  )

// Offline mode: registers sw.js (switch on) or removes it with its cache (switch off).
// This page shares its address with 49 other lessons, so offline mode is switched on here by hand
// instead of on every visit. The browser remembers the registration across visits.
export const useServiceWorker = () => {
  // 'unsupported' | 'checking' | 'off' | 'starting' | 'on'
  const [status, setStatus] = useState(swSupported ? 'checking' : 'unsupported')
  const [failed, setFailed] = useState(false)

  // Was offline mode switched on during an earlier visit?
  useEffect(() => {
    if (!swSupported) return
    let ignore = false
    getOwnRegistration().then((registration) => {
      if (!ignore) setStatus(registration?.active ? 'on' : 'off')
    })
    return () => {
      ignore = true
    }
  }, [])

  const enable = async () => {
    setStatus('starting')
    setFailed(false)
    try {
      const registration = await navigator.serviceWorker.register(SW_URL, { scope: SW_SCOPE })
      const worker = await whenActive(registration)
      // The worker saves these too, so the next offline visit already has everything.
      worker.postMessage({ type: 'cache-urls', urls: loadedFiles() })
      setStatus('on')
    } catch (error) {
      console.warn('Offline mode could not start:', error)
      setFailed(true)
      setStatus('off')
    }
  }

  const disable = async () => {
    const registration = await getOwnRegistration()
    await registration?.unregister()
    const names = await caches.keys()
    await Promise.all(names.filter((name) => name.startsWith(CACHE_PREFIX)).map((name) => caches.delete(name)))
    setStatus('off')
  }

  return { status, failed, enable, disable }
}

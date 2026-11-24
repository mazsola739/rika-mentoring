import { useEffect, useState } from 'react'

// Chrome and Edge announce "this page can be installed" with a beforeinstallprompt event, sometimes
// before React has drawn the app. So the event is caught as soon as this file loads, and kept.
let savedOffer = null
let installedNow = false
const listeners = new Set()
const notify = () => listeners.forEach((listener) => listener())

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault() // no browser banner: the app shows its own Install button
  savedOffer = event
  notify()
})

window.addEventListener('appinstalled', () => {
  savedOffer = null
  installedNow = true
  notify()
})

// Opened as an installed app, in its own window?
const isStandalone = () => installedNow || window.matchMedia('(display-mode: standalone)').matches

export const useInstallPrompt = () => {
  const [offer, setOffer] = useState(() => savedOffer)
  const [installed, setInstalled] = useState(isStandalone)

  useEffect(() => {
    const update = () => {
      setOffer(savedOffer)
      setInstalled(isStandalone())
    }
    listeners.add(update)
    update() // the event may have arrived between the first render and this effect
    return () => listeners.delete(update)
  }, [])

  const install = async () => {
    if (!offer) return
    offer.prompt() // the browser's own install dialog
    const { outcome } = await offer.userChoice
    savedOffer = null // an offer can be used only once
    setOffer(null)
    if (outcome === 'accepted') setInstalled(true)
  }

  return { canInstall: Boolean(offer) && !installed, installed, install }
}

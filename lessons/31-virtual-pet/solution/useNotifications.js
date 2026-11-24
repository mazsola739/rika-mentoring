import { useCallback, useState } from 'react'
import useLocalStorage from './useLocalStorage.js'

const supported = 'Notification' in window
// A picture of the pet for the notification (a file of this site: public/media/virtual-pet/).
const ICON = '../../../media/virtual-pet/pet-icon.png'

// Returns false when the browser refuses, for example on phones that allow
// notifications only from a service worker. Then the caller falls back to the page.
const showSystemNotification = (title, body) => {
  try {
    new Notification(title, { body, icon: ICON, tag: 'virtual-pet' })
    return true
  } catch {
    return false
  }
}

let nextId = 1

// Browser notifications with a fallback. notify() shows a system notification while the tab is in the
// background (if you allowed it); otherwise, or when notifications are blocked or unsupported,
// the same text appears as a message on the page.
const useNotifications = () => {
  const [wanted, setWanted] = useLocalStorage('rika:virtual-pet:notifications', false)
  const [permission, setPermission] = useState(supported ? Notification.permission : 'unsupported')
  const [messages, setMessages] = useState([]) // the on-page fallback: [{ id, text }]
  const active = wanted && permission === 'granted'

  const showOnPage = useCallback((text) => {
    const id = nextId++
    setMessages((list) => [...list.slice(-2), { id, text }]) // keep the latest three
  }, [])

  const dismiss = useCallback((id) => setMessages((list) => list.filter((m) => m.id !== id)), [])

  const notify = useCallback(
    (title, body) => {
      const inBackground = document.visibilityState === 'hidden'
      if (active && inBackground && showSystemNotification(title, body)) return
      showOnPage(body)
    },
    [active, showOnPage],
  )

  // A test sends the system notification right away, even while you look at the page.
  const sendTest = (title, body) => {
    if (!(active && showSystemNotification(title, body))) showOnPage(body)
  }

  // The browser asks the user once; the answer ('granted' or 'denied') is remembered by the browser.
  const turnOn = async () => {
    if (!supported) return
    const result = await Notification.requestPermission()
    setPermission(result)
    setWanted(result === 'granted')
  }

  const turnOff = () => setWanted(false)

  return { supported, permission, active, turnOn, turnOff, notify, sendTest, messages, dismiss }
}

export default useNotifications

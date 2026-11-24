import { useEffect, useState } from 'react'
import { useLocalStorage } from './useLocalStorage.js'

// How many days before a renewal the reminder comes (the user picks one).
export const REMIND_OPTIONS = [1, 3, 7]

const SENT_KEY = 'rika:subscriptions:notified'
const supported = typeof window !== 'undefined' && 'Notification' in window

const readSent = () => {
  try {
    const list = JSON.parse(localStorage.getItem(SENT_KEY))
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}

const writeSent = (list) => {
  try {
    localStorage.setItem(SENT_KEY, JSON.stringify(list.slice(-100)))
  } catch {
    // not saved: at worst a reminder comes again after a reload
  }
}

// Shows one browser notification. Returns false when the browser refuses
// (some phone browsers only allow notifications from a service worker).
const notify = (title, body, tag) => {
  try {
    new Notification(title, { body, tag })
    return true
  } catch {
    return false
  }
}

// Browser notifications for the renewals in `upcoming` (a list of { id, nextDate, title, body }).
// permission: 'default' (not asked yet) | 'granted' | 'denied' | 'unsupported'
export const useReminders = (upcoming) => {
  const [permission, setPermission] = useState(supported ? Notification.permission : 'unsupported')
  const [enabled, setEnabled] = useLocalStorage('rika:subscriptions:reminders', false)
  const [failed, setFailed] = useState(false)
  const [notAnswered, setNotAnswered] = useState(false)
  const active = enabled && permission === 'granted' && !failed
  // When the browser cannot show notifications, the page shows the reminders itself.
  const fallback = permission === 'denied' || permission === 'unsupported' || failed

  useEffect(() => {
    if (!active) return
    const check = () => {
      const sent = readSent()
      for (const item of upcoming) {
        // One notification per subscription *and* renewal date, even across reloads.
        const tag = `${item.id}:${item.nextDate}`
        if (sent.includes(tag)) continue
        if (!notify(item.title, item.body, tag)) {
          setFailed(true)
          break
        }
        sent.push(tag)
      }
      writeSent(sent)
    }
    check()
    // While the tab stays open, look again every hour (e.g. after midnight).
    const timer = setInterval(check, 60 * 60 * 1000)
    return () => clearInterval(timer)
  }, [active, upcoming])

  // Ask only after a click on our button: a question out of nowhere on page load
  // annoys people, and browsers quietly block sites that do it.
  const enable = async () => {
    if (!supported) return
    const result = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission()
    setPermission(result)
    setEnabled(result === 'granted')
    // 'default' after asking: the question was closed without an answer, so we may ask again later.
    setNotAnswered(result === 'default')
  }

  const disable = () => setEnabled(false)

  const test = (title, body) => {
    if (!notify(title, body, 'rika-subscriptions-test')) setFailed(true)
  }

  return { supported, permission, enabled, active, fallback, notAnswered, enable, disable, test }
}

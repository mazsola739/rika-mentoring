import { useEffect, useState } from 'react'
import useLocalStorage from './useLocalStorage.js'

// How many hours before an interview the reminder comes (the user picks one).
export const REMIND_OPTIONS = [1, 3, 24, 48]

const SENT_KEY = 'rika:job-tracker:notified'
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
// (some phone browsers only allow notifications from an installed app's service worker).
const notify = (title, body, tag) => {
  try {
    new Notification(title, { body, tag })
    return true
  } catch {
    return false
  }
}

// Browser notifications for the interviews in `due` (a list of { tag, title, body }).
// The page shows the same reminders itself, so nothing is lost when notifications cannot be used.
// permission: 'default' (not asked yet) | 'granted' | 'denied' | 'unsupported'
const useInterviewReminders = (due) => {
  const [permission, setPermission] = useState(supported ? Notification.permission : 'unsupported')
  const [enabled, setEnabled] = useLocalStorage('rika:job-tracker:notifications', false, (v) => typeof v === 'boolean')
  const [failed, setFailed] = useState(false)
  const [notAnswered, setNotAnswered] = useState(false)
  const active = enabled && permission === 'granted' && !failed

  // `due` is computed again every minute (see useNow), so this effect checks every minute too.
  useEffect(() => {
    if (!active) return
    const sent = readSent()
    for (const item of due) {
      // One notification per interview, even across reloads. The tag holds the interview's time,
      // so a new date for the same application gets a new reminder.
      if (sent.includes(item.tag)) continue
      if (!notify(item.title, item.body, item.tag)) {
        setFailed(true)
        break
      }
      sent.push(item.tag)
    }
    writeSent(sent)
  }, [active, due])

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
    if (!notify(title, body, 'rika-job-tracker-test')) setFailed(true)
  }

  return { supported, permission, enabled, active, failed, notAnswered, enable, disable, test }
}

export default useInterviewReminders

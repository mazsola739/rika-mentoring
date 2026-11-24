import { useEffect, useState } from 'react'
import useLocalStorage from './useLocalStorage.js'
import { timeOfDay } from './dates.js'

const supported = typeof window !== 'undefined' && 'Notification' in window
const NOTIFIED_KEY = 'rika:mood-tracker:notified' // the day the last notification went out

const readNotified = () => {
  try {
    return localStorage.getItem(NOTIFIED_KEY)
  } catch {
    return null
  }
}

const writeNotified = (day) => {
  try {
    localStorage.setItem(NOTIFIED_KEY, day)
  } catch {
    // blocked storage: at worst the reminder comes again after a reload
  }
}

// A system notification, or false when the browser cannot show one: no Notification API,
// no permission, or a phone browser that only allows notifications from a service worker.
const showNotification = ({ title, body }, onOpen) => {
  if (!supported || Notification.permission !== 'granted') return false
  try {
    const notification = new Notification(title, { body, tag: 'rika-mood-tracker' })
    notification.onclick = () => {
      window.focus()
      onOpen?.()
      notification.close()
    }
    return true
  } catch {
    return false
  }
}

// A daily reminder at a chosen time, but only while today has no entry. It uses the browser's
// notifications when they are allowed; otherwise `banner` turns true and the page shows the reminder
// itself (the fallback). It works while the page is open: reminding a closed page would need a
// service worker and push messages from a real server.
const useReminder = ({ now, today, loggedToday, message, onOpen }) => {
  const [settings, setSettings] = useLocalStorage('rika:mood-tracker:reminder', { on: false, time: '20:00' })
  const [closedOn, setClosedOn] = useLocalStorage('rika:mood-tracker:banner-closed', null)
  const [failed, setFailed] = useState(false)
  const [testing, setTesting] = useState(false)

  // Read on every render: the clock re-renders the page, so a change in the site settings shows up too.
  const permission = supported ? Notification.permission : 'unsupported'
  const canNotify = permission === 'granted' && !failed
  const due = settings.on && !loggedToday && timeOfDay(now) >= settings.time

  useEffect(() => {
    if (!due || !canNotify || readNotified() === today) return
    writeNotified(today) // once a day, also across reloads (and StrictMode's second effect run)
    if (!showNotification(message, onOpen)) setFailed(true)
  }, [due, canNotify, today, message, onOpen])

  const turnOn = async () => {
    // The browser asks the user only once; after "Block" only the site settings can change it.
    if (permission === 'default') await Notification.requestPermission()
    setFailed(false)
    setSettings((s) => ({ ...s, on: true }))
  }

  const turnOff = () => setSettings((s) => ({ ...s, on: false }))
  const setTime = (time) => setSettings((s) => ({ ...s, time }))

  // "Try it now": the same reminder at once, as a notification or as the banner.
  const test = (testMessage) => {
    if (canNotify && showNotification(testMessage, onOpen)) return 'notification'
    setTesting(true)
    return 'banner'
  }

  const closeBanner = () => {
    setTesting(false)
    if (due) setClosedOn(today)
  }

  return {
    supported,
    permission,
    canNotify,
    settings,
    turnOn,
    turnOff,
    setTime,
    test,
    banner: testing || (due && !canNotify && closedOn !== today),
    closeBanner,
  }
}

export default useReminder

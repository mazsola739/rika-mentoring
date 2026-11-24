import { useEffect, useState } from 'react'
import { useLocalStorage } from './useLocalStorage.js'
import { ICON_URL, getOwnRegistration } from './pwa.js'
import { waterStatus } from './plantMath.js'

const SENT_KEY = 'rika:plant-care:reminded'
const supported = 'Notification' in window

// One reminder per watering: "<plant id>:<last watered>". Watering the plant again makes a new key.
const reminderKey = (plant) => `${plant.id}:${plant.lastWatered}`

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
    // storage full: at worst a reminder comes twice
  }
}

// Shows a notification. When the app's service worker runs, the worker shows it: that also works on
// phones and in the installed app. Otherwise the page shows it with new Notification().
const showNotification = async (title, options) => {
  const settings = { icon: ICON_URL, ...options }
  try {
    const registration = await getOwnRegistration()
    if (registration?.active) {
      await registration.showNotification(title, settings)
      return true
    }
    const notification = new Notification(title, settings)
    notification.onclick = () => {
      window.focus()
      notification.close()
    }
    return true
  } catch {
    // e.g. Chrome on Android allows notifications only through a service worker
    return false
  }
}

// Browser notifications for thirsty plants. `message(plants)` returns the { title, body } to show.
// They arrive while this page or the installed app is open: reminders for a closed app need a push server.
export const useWateringReminders = (plants, now, message) => {
  const [permission, setPermission] = useState(supported ? Notification.permission : 'unsupported')
  const [enabled, setEnabled] = useLocalStorage('rika:plant-care:reminders', false)
  const active = enabled && permission === 'granted'

  // The permission can also change in the browser's site settings: follow it.
  useEffect(() => {
    if (!supported || !navigator.permissions) return
    let status = null
    navigator.permissions
      .query({ name: 'notifications' })
      .then((result) => {
        status = result
        status.onchange = () => setPermission(Notification.permission)
      })
      .catch(() => {})
    return () => {
      if (status) status.onchange = null
    }
  }, [])

  // Every minute (`now` changes) and after every change, look for plants that got thirsty since their last reminder.
  useEffect(() => {
    if (!active) return
    const sent = readSent()
    const due = plants.filter((plant) => waterStatus(plant, now).state === 'thirsty' && !sent.includes(reminderKey(plant)))
    if (!due.length) return
    // Remember them first: in development StrictMode runs this effect twice.
    writeSent([...sent, ...due.map(reminderKey)])
    const { title, body } = message(due)
    showNotification(title, { body, tag: 'rika-plant-care-reminder' })
  }, [active, plants, now, message])

  // The browser asks the user only once; after "Block" it never asks again.
  const enable = async () => {
    if (!supported) return
    const answer = await Notification.requestPermission()
    setPermission(answer)
    setEnabled(answer === 'granted')
  }

  const disable = () => setEnabled(false)

  const test = (title, body) => showNotification(title, { body, tag: 'rika-plant-care-test' })

  return { supported, permission, active, enable, disable, test }
}

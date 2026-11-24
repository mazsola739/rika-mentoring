import { useCallback, useEffect, useRef, useState } from 'react'
import { loadBoard, saveBoard } from './cloudApi.js'

// Saving waits this long after the last change (a "debounce"): typing a note sends one request, not one per letter.
const SAVE_DELAY = 1000

// Keeps the board ({ jobs, resumes }) in step with the logged-in account in the pretend cloud.
//   1. After a login (and on every visit while logged in) the board saved in the account replaces
//      the one in this browser. A new account has nothing saved yet: it gets this browser's board.
//   2. After that, every change is saved in the account.
// status: 'off' | 'loading' | 'saving' | 'saved' | 'load-error' | 'save-error'
const useCloudSync = (userId, board, onLoad) => {
  // The status belongs to one user, so a new login never shows the last one's "saved" for a moment.
  const [state, setState] = useState({ userId: null, status: 'off' })
  const [attempt, setAttempt] = useState(0) // a retry of a failed load runs the load effect again
  const latest = useRef(board) // the newest board, for a save that starts later
  const synced = useRef(null) // the board as the cloud has it: what was loaded or saved last
  const ready = useRef(null) // the user whose board has been loaded: from now on changes are saved
  const queue = useRef({ running: false, again: false })

  useEffect(() => {
    latest.current = board
  }, [board])

  // One save at a time, always with the newest board. A change that comes while a save is on its
  // way waits and goes next: two saves running side by side could arrive in the wrong order.
  const save = useCallback(async () => {
    const q = queue.current
    if (q.running) {
      q.again = true
      return
    }
    q.running = true
    // A logout or a new login replaces the queue: a late answer for the old one then changes nothing.
    const stillCurrent = () => queue.current === q
    setState({ userId, status: 'saving' })
    try {
      do {
        q.again = false
        const sending = latest.current
        await saveBoard(userId, sending)
        if (stillCurrent()) synced.current = sending
      } while (q.again && stillCurrent())
      if (stillCurrent()) setState({ userId, status: 'saved' })
    } catch {
      if (stillCurrent()) setState({ userId, status: 'save-error' })
    } finally {
      q.running = false
    }
  }, [userId])

  // 1. Load the account's board after a login.
  useEffect(() => {
    ready.current = null
    queue.current = { running: false, again: false } // every login gets a save queue of its own
    if (!userId) {
      setState({ userId: null, status: 'off' }) // logged out: forget the last user's status
      return undefined
    }
    // The cleanup sets this after a logout or a new attempt: a late answer is then ignored.
    let ignore = false
    setState({ userId, status: 'loading' })
    loadBoard(userId)
      .then((saved) => {
        if (ignore) return
        ready.current = userId
        if (saved) {
          synced.current = saved
          onLoad(saved)
          setState({ userId, status: 'saved' })
        } else {
          save() // nothing in the account yet: it gets this browser's board
        }
      })
      .catch(() => {
        if (!ignore) setState({ userId, status: 'load-error' })
      })
    return () => {
      ignore = true
    }
  }, [userId, attempt, onLoad, save])

  // 2. Save every change, SAVE_DELAY after the last one.
  useEffect(() => {
    if (!userId || ready.current !== userId) return undefined
    // Nothing changed since the last load or save (the same arrays): nothing to send.
    if (board.jobs === synced.current?.jobs && board.resumes === synced.current?.resumes) return undefined
    const timer = setTimeout(save, SAVE_DELAY)
    return () => clearTimeout(timer)
  }, [board, userId, save])

  const status = !userId ? 'off' : state.userId === userId ? state.status : 'loading'
  const retry = () => (status === 'load-error' ? setAttempt((n) => n + 1) : save())

  return { status, retry }
}

export default useCloudSync

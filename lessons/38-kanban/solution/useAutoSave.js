import { useCallback, useEffect, useRef, useState } from 'react'
import { deleteBoard, saveBoard } from './kanbanApi.js'

// Sends the boards that changed in this tab to the server.
// The requests go one after the other (a chain of promises), and each one sends the newest version of its
// board, so a slow, older request can never overwrite a newer change.
const useAutoSave = (boards) => {
  const [status, setStatus] = useState('saved') // 'saving' | 'saved' | 'error'
  const latest = useRef(boards) // the newest boards, for the requests that start later
  const changed = useRef(new Set()) // boards changed here since the last render
  const queued = useRef(new Set()) // boards waiting in the chain
  const failed = useRef(new Set()) // boards whose last save failed
  const chain = useRef(Promise.resolve())
  const waiting = useRef(0)

  useEffect(() => {
    latest.current = boards
  }, [boards])

  const send = useCallback((boardId) => {
    if (queued.current.has(boardId)) return // already waiting: it will send the newest version anyway
    queued.current.add(boardId)
    waiting.current += 1
    setStatus('saving')

    chain.current = chain.current
      .then(() => {
        queued.current.delete(boardId)
        const board = latest.current.find((b) => b.id === boardId)
        return board ? saveBoard(board) : deleteBoard(boardId) // a board that is gone was deleted
      })
      .then(
        () => failed.current.delete(boardId),
        () => failed.current.add(boardId),
      )
      .then(() => {
        waiting.current -= 1
        if (waiting.current === 0) setStatus(failed.current.size > 0 ? 'error' : 'saved')
      })
  }, [])

  // After a render that contains this tab's changes: send them.
  useEffect(() => {
    changed.current.forEach(send)
    changed.current.clear()
  }, [boards, send])

  const markChanged = useCallback((boardId) => changed.current.add(boardId), [])
  const retry = useCallback(() => [...failed.current].forEach(send), [send])

  return { status, markChanged, retry }
}

export default useAutoSave

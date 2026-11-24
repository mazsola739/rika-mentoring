import { useCallback, useEffect, useReducer, useState } from 'react'
import { boardIdOf, kanbanReducer } from './kanbanReducer.js'
import { loadBoards, resetBoards } from './kanbanApi.js'
import useAutoSave from './useAutoSave.js'
import useLiveChannel from './useLiveChannel.js'

// All the boards: loaded from the server, changed with the reducer, saved back, shared with the other tabs.
const useKanban = () => {
  const [boards, dispatch] = useReducer(kanbanReducer, [])
  const [status, setStatus] = useState('loading') // 'loading' | 'ready' | 'error'
  const [attempt, setAttempt] = useState(0) // a new number loads the boards again
  const [lastRemote, setLastRemote] = useState(null) // the newest change from another tab
  const autoSave = useAutoSave(boards)

  const reload = useCallback(() => {
    setStatus('loading')
    setAttempt((n) => n + 1)
  }, [])

  useEffect(() => {
    let ignore = false // an answer that arrives after the cleanup is thrown away
    loadBoards().then(
      (list) => {
        if (ignore) return
        dispatch({ type: 'loaded', boards: list })
        setStatus('ready')
      },
      () => {
        if (!ignore) setStatus('error')
      },
    )
    return () => {
      ignore = true
    }
  }, [attempt])

  // A change from another tab: the same action through the same reducer. That tab saves it, not this one.
  const live = useLiveChannel({
    onAction: (action) => {
      dispatch(action)
      setLastRemote(action)
    },
    onReload: reload,
  })

  // A change made in this tab: shown here at once, sent to the other tabs at once, saved on the server soon.
  const { send } = live
  const { markChanged } = autoSave
  const apply = useCallback(
    (action) => {
      dispatch(action)
      send({ type: 'action', action })
      markChanged(boardIdOf(action))
    },
    [send, markChanged],
  )

  const reset = () => {
    resetBoards()
    send({ type: 'reload' })
    reload()
  }

  return {
    boards,
    status,
    reload,
    apply,
    reset,
    saveStatus: autoSave.status,
    retrySave: autoSave.retry,
    otherTabs: live.others,
    lastRemote,
  }
}

export default useKanban

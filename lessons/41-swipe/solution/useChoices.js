import { useMemo } from 'react'
import useSessionStorage from './useSessionStorage.js'

// A choice is { showId, choice: 'yes' | 'no' }. The list keeps the order the choices were made in,
// so "Undo" can take back the last one.
const isChoiceList = (value) =>
  Array.isArray(value) &&
  value.every((item) => Number.isInteger(item?.showId) && (item.choice === 'yes' || item.choice === 'no'))

const useChoices = () => {
  const [choices, setChoices] = useSessionStorage('rika:swipe:choices', [], isChoiceList)

  // Derived from the list: which shows are decided, and which ones got a yes (oldest first).
  const decidedIds = useMemo(() => new Set(choices.map((item) => item.showId)), [choices])
  const yesIds = useMemo(() => choices.filter((item) => item.choice === 'yes').map((item) => item.showId), [choices])

  const choose = (showId, choice) => setChoices((list) => [...list, { showId, choice }])
  const undo = () => setChoices((list) => list.slice(0, -1))
  // "Changed my mind" in the liked list: the yes becomes a no, so the show stays out of the deck.
  const unlike = (showId) =>
    setChoices((list) => list.map((item) => (item.showId === showId ? { ...item, choice: 'no' } : item)))
  const clear = () => setChoices([])

  return { choices, decidedIds, yesIds, choose, undo, unlike, clear }
}

export default useChoices

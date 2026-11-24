import { useLocalStorage } from './useLocalStorage.js'
import { createId, isPlaceList, isSamePlace, samplePlaces } from './places.js'

// The list of places and every change the app makes to it, in one hook. The list is saved in localStorage.
export const usePlaces = () => {
  const [places, setPlaces, saveFailed] = useLocalStorage('rika:travel-map:places', samplePlaces, isPlaceList)

  const addPlace = (data) => {
    const place = { id: createId(), ...data }
    setPlaces((list) => [...list, place])
    return place
  }

  const updatePlace = (id, data) => setPlaces((list) => list.map((p) => (p.id === id ? { ...p, ...data } : p)))

  const removePlace = (id) => setPlaces((list) => list.filter((p) => p.id !== id))

  const toggleStatus = (id) =>
    setPlaces((list) => list.map((p) => (p.id === id ? { ...p, status: p.status === 'been' ? 'want' : 'been' } : p)))

  // Places from a shared map: only the ones that are not on the list yet, each with a new id.
  const addPlaces = (incoming, lang) => {
    const fresh = incoming.filter((p) => !places.some((q) => isSamePlace(p, q, lang))).map((p) => ({ ...p, id: createId() }))
    if (fresh.length > 0) setPlaces((list) => [...list, ...fresh])
    return fresh.length
  }

  const resetPlaces = () => setPlaces(samplePlaces())

  return { places, saveFailed, addPlace, updatePlace, removePlace, toggleStatus, addPlaces, resetPlaces }
}

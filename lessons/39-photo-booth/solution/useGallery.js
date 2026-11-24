import { useCallback, useEffect, useRef, useState } from 'react'
import { deletePicture, loadPictures, savePicture } from './galleryDb.js'

// We keep at most this many pictures, so the gallery never eats all the space the browser gives us.
export const MAX_PICTURES = 24

const newId = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`

// An <img> cannot show a Blob directly: an object URL is a short address for it (free it when done).
const withUrl = (picture, stored) => ({ ...picture, stored, url: URL.createObjectURL(picture.blob) })

// The gallery: pictures saved in IndexedDB, newest first.
// status: 'loading' | 'ready' | 'memory' (the browser does not let us save: pictures last until the page closes)
const useGallery = () => {
  const [pictures, setPictures] = useState([])
  const [status, setStatus] = useState('loading')
  const [quota, setQuota] = useState(null) // how many bytes the browser lets this site use, if it tells us
  const picturesRef = useRef(pictures)

  useEffect(() => {
    picturesRef.current = pictures
  }, [pictures])

  useEffect(() => {
    let cancelled = false
    loadPictures()
      .then((saved) => {
        if (cancelled) return
        setPictures(saved.sort((a, b) => b.createdAt - a.createdAt).map((p) => withUrl(p, true)))
        setStatus('ready')
      })
      .catch(() => !cancelled && setStatus('memory'))
    navigator.storage
      ?.estimate?.()
      .then(({ quota }) => !cancelled && setQuota(quota ?? null))
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  // Free every object URL when the gallery goes away.
  useEffect(() => () => picturesRef.current.forEach((p) => URL.revokeObjectURL(p.url)), [])

  // Saves a new picture. If the browser's storage is full, it stays only for this visit (stored: false).
  const add = useCallback(
    async (blob, kind) => {
      const picture = { id: newId(), kind, blob, createdAt: Date.now() }
      let stored = false
      if (status === 'ready') {
        try {
          await savePicture(picture)
          stored = true
        } catch {
          // QuotaExceededError: no room left
        }
      }
      const item = withUrl(picture, stored)
      setPictures((list) => [item, ...list])
      return item
    },
    [status],
  )

  const remove = useCallback(async (id) => {
    const picture = picturesRef.current.find((p) => p.id === id)
    if (!picture) return
    if (picture.stored) await deletePicture(id).catch(() => {})
    URL.revokeObjectURL(picture.url)
    setPictures((list) => list.filter((p) => p.id !== id))
  }, [])

  const used = pictures.reduce((sum, p) => sum + p.blob.size, 0)
  const isFull = pictures.length >= MAX_PICTURES

  return { pictures, status, quota, used, isFull, add, remove }
}

export default useGallery

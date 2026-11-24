// The gallery's storage: IndexedDB, the browser's own database. Unlike localStorage (about 5 MB of
// text), it stores Blobs, the picture files themselves, and gives a site far more room.
// Its API works with events, so these small helpers turn every request into a Promise.
const DB_NAME = 'rika:photo-booth'
const STORE = 'pictures'

let opening = null

const openDb = () => {
  opening ??= new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)
    // Runs the first time (and when the version number grows): create the "table".
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: 'id' })
    request.onsuccess = () => {
      const db = request.result
      // Another tab wants to change or delete the database: let go of it, open it again next time.
      db.onversionchange = () => {
        db.close()
        opening = null
      }
      resolve(db)
    }
    request.onerror = () => {
      opening = null
      reject(request.error)
    }
  })
  return opening
}

// A transaction is finished when it completes; a full disk makes it abort (QuotaExceededError).
const finished = (transaction) =>
  new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve()
    transaction.onerror = () => reject(transaction.error)
    transaction.onabort = () => reject(transaction.error)
  })

// Every saved picture: [{ id, kind, blob, createdAt }]
export const loadPictures = async () => {
  const db = await openDb()
  const request = db.transaction(STORE).objectStore(STORE).getAll()
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export const savePicture = async (picture) => {
  const db = await openDb()
  const transaction = db.transaction(STORE, 'readwrite')
  transaction.objectStore(STORE).put(picture)
  return finished(transaction)
}

export const deletePicture = async (id) => {
  const db = await openDb()
  const transaction = db.transaction(STORE, 'readwrite')
  transaction.objectStore(STORE).delete(id)
  return finished(transaction)
}

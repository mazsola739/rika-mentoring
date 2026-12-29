import { useEffect, useState } from 'react'
import { fakeFetch } from '@shared/fake-server/fakeApi.js'

// A little shelf of ready-made pictures from the fake server, to pin on the board.
const Pictures = ({ t, onPin }) => {
  const [state, setState] = useState({ status: 'loading', items: [] })

  useEffect(() => {
    let cancelled = false
    fakeFetch('/api/memes')
      .then((response) => response.json())
      .then((data) => !cancelled && setState({ status: 'ready', items: data.results }))
      .catch(() => !cancelled && setState({ status: 'error', items: [] }))
    return () => {
      cancelled = true
    }
  }, [])

  if (state.status === 'loading') return <p className="mood__meta">{t.picturesLoading}</p>
  if (state.status === 'error') return <p className="mood__meta">{t.picturesError}</p>

  return (
    <ul className="mood__shelf" aria-label={t.pictures}>
      {state.items.map((picture) => (
        <li key={picture.id}>
          <button type="button" className="mood__pic" title={`${t.pin}: ${picture.name}`} aria-label={`${t.pin}: ${picture.name}`} onClick={() => onPin(picture.url)}>
            <img src={picture.url} alt="" />
          </button>
        </li>
      ))}
    </ul>
  )
}

export default Pictures

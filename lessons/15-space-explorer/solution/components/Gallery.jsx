import { useEffect, useRef, useState } from 'react'
import { useText } from '@shared/i18n.js'
import { getApod } from '../apod.js'
import { shiftDate } from '../dates.js'
import { TEXT } from '../text.js'
import Picture from './Picture.jsx'

// The six days before `date`; a click opens one in a large view.
function Gallery({ date }) {
  const t = useText(TEXT)
  const [items, setItems] = useState([])
  const [selected, setSelected] = useState(null)
  const dialog = useRef(null)

  useEffect(() => {
    let ignore = false
    const days = [1, 2, 3, 4, 5, 6].map((n) => shiftDate(date, -n))
    Promise.all(days.map(getApod))
      .then((list) => !ignore && setItems(list))
      .catch(() => !ignore && setItems([]))
    return () => {
      ignore = true
    }
  }, [date])

  useEffect(() => {
    if (selected) dialog.current.showModal()
  }, [selected])

  if (items.length === 0) return null

  return (
    <section className="space__card">
      <h2 className="space__name">{t.earlier}</h2>
      <div className="space__gallery">
        {items.map((item) => (
          <button key={item.date} type="button" className="space__thumb" onClick={() => setSelected(item)}>
            <Picture item={item} />
            <span>{item.date}</span>
          </button>
        ))}
      </div>
      <dialog ref={dialog} className="space__dialog" onClose={() => setSelected(null)}>
        {selected && (
          <>
            <Picture item={selected} />
            <h3 className="space__name">{selected.title}</h3>
            <p className="space__text">{selected.explanation}</p>
            <form method="dialog">
              <button className="space__button">{t.close}</button>
            </form>
          </>
        )}
      </dialog>
    </section>
  )
}

export default Gallery

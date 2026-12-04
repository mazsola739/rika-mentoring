import { useText } from '@shared/i18n.js'
import { formatTime } from '../dates.js'
import { TEXT } from '../text.js'

const SlotGrid = ({ slots, value, onChange }) => {
  const t = useText(TEXT)
  if (!slots.some((slot) => slot.free)) return <p className="bk__muted">{t.noSlots}</p>

  return (
    <div className="bk__slots">
      {slots.map((slot) => (
        <button key={slot.start} type="button" className="bk__slot" disabled={!slot.free} aria-pressed={value === slot.start} onClick={() => onChange(slot.start)}>
          {formatTime(slot.start)}
        </button>
      ))}
    </div>
  )
}

export default SlotGrid

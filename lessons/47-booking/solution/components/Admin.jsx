import { useLang, useText } from '@shared/i18n.js'
import { cancelBooking } from '../bookingApi.js'
import { formatTime, parseKey, parseTime } from '../dates.js'
import { TEXT } from '../text.js'

const DAYS = [1, 2, 3, 4, 5, 6, 0] // Monday first

const Admin = ({ bookings, setBookings, hours, setHours }) => {
  const t = useText(TEXT)
  const lang = useLang()
  const locale = lang === 'hu' ? 'hu-HU' : 'en-GB'
  const dayName = (day) => new Intl.DateTimeFormat(locale, { weekday: 'long' }).format(new Date(2024, 0, 7 + day)) // 2024-01-07 was a Sunday
  const sorted = [...bookings].sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start)

  const setOpen = (day, isOpen) => setHours({ ...hours, [day]: isOpen ? [540, 1020] : null })
  const setTime = (day, index, text) => {
    const range = [...hours[day]]
    range[index] = parseTime(text)
    if (range[0] < range[1]) setHours({ ...hours, [day]: range }) // never close before opening
  }

  return (
    <>
      <p className="bk__muted">{t.adminNote}</p>
      <section className="bk__section">
        <h2>{t.admin}</h2>
        <ul className="bk__hours">
          {DAYS.map((day) => (
            <li key={day}>
              <span>{dayName(day)}</span>
              <label>
                <input type="checkbox" checked={Boolean(hours[day])} onChange={(event) => setOpen(day, event.target.checked)} /> {t.open}
              </label>
              {hours[day] ? (
                <span className="bk__times">
                  <input className="bk__input" type="time" step="1800" value={formatTime(hours[day][0])} onChange={(event) => setTime(day, 0, event.target.value)} aria-label={`${dayName(day)} ${t.open}`} />
                  –
                  <input className="bk__input" type="time" step="1800" value={formatTime(hours[day][1])} onChange={(event) => setTime(day, 1, event.target.value)} aria-label={`${dayName(day)} ${t.closed}`} />
                </span>
              ) : (
                <span className="bk__muted">{t.closed}</span>
              )}
            </li>
          ))}
        </ul>
      </section>
      <section className="bk__section">
        <h2>{t.days}</h2>
        {sorted.length === 0 && <p className="bk__muted">{t.noBookings}</p>}
        <ul className="bk__list">
          {sorted.map((booking) => (
            <li key={booking.id} className="bk__item">
              <span>
                <strong>{booking.date}</strong> {formatTime(booking.start)}–{formatTime(booking.end)} · {t.services[booking.serviceId]} · {booking.name}
              </span>
              <button type="button" className="bk__button bk__button--ghost bk__button--small" onClick={() => setBookings(cancelBooking(booking.id))}>
                {t.cancel}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}

export default Admin

import { useState } from 'react'
import { useLang, useText } from '@shared/i18n.js'
import BookingForm from './BookingForm.jsx'
import Calendar from './Calendar.jsx'
import ServicePicker from './ServicePicker.jsx'
import SlotGrid from './SlotGrid.jsx'
import { createBooking, loadBookings } from '../bookingApi.js'
import { dateKey, formatTime, parseKey } from '../dates.js'
import { SERVICES } from '../services.js'
import { slotsFor } from '../slots.js'
import { TEXT } from '../text.js'

const Booking = ({ bookings, setBookings, hours }) => {
  const t = useText(TEXT)
  const lang = useLang()
  const today = new Date()
  const [serviceId, setServiceId] = useState('')
  const [month, setMonth] = useState({ year: today.getFullYear(), month: today.getMonth() })
  const [date, setDate] = useState('')
  const [start, setStart] = useState(null)
  const [done, setDone] = useState(null)
  const [notice, setNotice] = useState('')

  const service = SERVICES.find((item) => item.id === serviceId)
  const slotsOf = (key) => slotsFor({ date: key, service, bookings, hours })
  const slots = date && service ? slotsOf(date) : []
  const slot = slots.find((item) => item.start === start)
  const dayText = (key) => new Intl.DateTimeFormat(lang === 'hu' ? 'hu-HU' : 'en-GB', { dateStyle: 'full' }).format(parseKey(key))

  const pickService = (id) => {
    setServiceId(id)
    setStart(null) // the old time may not fit the new service
  }

  const book = async (person) => {
    try {
      const booking = await createBooking({ date, start: slot.start, end: slot.end, serviceId, ...person })
      setBookings([...bookings, booking])
      setDone(booking)
    } catch (failure) {
      if (failure.message !== 'conflict') throw failure // the form shows other errors
      // Someone else was faster: show what they booked, and ask for another time.
      setBookings(loadBookings())
      setStart(null)
      setNotice(t.conflict)
    }
  }

  const reset = () => {
    setDone(null)
    setServiceId('')
    setDate('')
    setStart(null)
  }

  if (done) {
    return (
      <div className="bk__confirm">
        <h2>{t.confirmed}</h2>
        <p>
          <strong>{t.services[done.serviceId]}</strong>
          <br />
          {dayText(done.date)}, {formatTime(done.start)} {t.until} {formatTime(done.end)}
        </p>
        <button type="button" className="bk__button" onClick={reset}>
          {t.again}
        </button>
      </div>
    )
  }

  return (
    <>
      <section className="bk__section">
        <h2>{t.stepService}</h2>
        <ServicePicker value={serviceId} onChange={pickService} />
      </section>
      {service && (
        <section className="bk__section">
          <h2>{t.stepDate}</h2>
          <Calendar month={month} onMonth={setMonth} value={date} onChange={setDate} isOpen={(key) => key >= dateKey(today) && slotsOf(key).some((item) => item.free)} />
        </section>
      )}
      {service && date && (
        <section className="bk__section">
          <h2>{t.stepTime}</h2>
          {notice && (
            <p className="bk__error" role="alert">
              {notice}
            </p>
          )}
          <SlotGrid
            slots={slots}
            value={start}
            onChange={(value) => {
              setStart(value)
              setNotice('')
            }}
          />
        </section>
      )}
      {slot && (
        <section className="bk__section">
          <h2>{t.stepDetails}</h2>
          <BookingForm summary={`${t.services[serviceId]} · ${dayText(date)} · ${formatTime(slot.start)}–${formatTime(slot.end)}`} onSubmit={book} />
        </section>
      )}
    </>
  )
}

export default Booking

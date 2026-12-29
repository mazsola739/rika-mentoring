import { useEffect, useState } from 'react'
import { useText } from '@shared/i18n.js'
import './app.css'
import Admin from './components/Admin.jsx'
import Booking from './components/Booking.jsx'
import { loadBookings, loadHours, saveHours } from './bookingApi.js'
import { TEXT } from './text.js'

const App = () => {
  const t = useText(TEXT)
  const [tab, setTab] = useState('book')
  const [bookings, setBookings] = useState(loadBookings)
  const [hours, setHours] = useState(loadHours)

  useEffect(() => {
    saveHours(hours)
  }, [hours])

  return (
    <main className="bk">
      <h1 className="bk__title">{t.title}</h1>
      <div className="bk__tabs">
        {Object.keys(t.tabs).map((key) => (
          <button key={key} type="button" className="bk__tab" aria-pressed={tab === key} onClick={() => setTab(key)}>
            {t.tabs[key]}
          </button>
        ))}
      </div>
      {tab === 'book' ? <Booking bookings={bookings} setBookings={setBookings} hours={hours} /> : <Admin bookings={bookings} setBookings={setBookings} hours={hours} setHours={setHours} />}
      <p className="bk__muted">{t.note}</p>
    </main>
  )
}

export default App

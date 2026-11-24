// The visible fallback: when the browser cannot (or may not) show notifications,
// the reminders appear at the top of the page instead.
const ReminderBanner = ({ upcoming, onHide, t }) => {
  const b = t.banner

  return (
    <section className="sb-banner" aria-labelledby="sb-banner-title">
      <svg className="sb-banner__icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15L6 16ZM10 20.5a2 2 0 0 0 4 0" />
      </svg>
      <div className="sb-banner__body">
        <h3 id="sb-banner-title">{b.title}</h3>
        <ul>
          {upcoming.map((item) => (
            <li key={item.id}>
              <strong>{item.name}</strong>: {item.body}
            </li>
          ))}
        </ul>
        <p>{b.note}</p>
      </div>
      <button type="button" className="sb-link" onClick={onHide}>
        {b.dismiss}
      </button>
    </section>
  )
}

export default ReminderBanner

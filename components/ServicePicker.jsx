import { useText } from '@shared/i18n.js'
import { SERVICES } from '../services.js'
import { TEXT } from '../text.js'

const ServicePicker = ({ value, onChange }) => {
  const t = useText(TEXT)

  return (
    <div className="bk__services">
      {SERVICES.map((service) => (
        <button key={service.id} type="button" className="bk__service" aria-pressed={value === service.id} onClick={() => onChange(service.id)}>
          <strong>{t.services[service.id]}</strong>
          <span className="bk__muted">
            {service.minutes} {t.minutes} · €{service.price}
          </span>
        </button>
      ))}
    </div>
  )
}

export default ServicePicker

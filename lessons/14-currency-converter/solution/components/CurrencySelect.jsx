import { CURRENCIES } from '../currencies.js'

function CurrencySelect({ label, value, onChange }) {
  return (
    <label className="currency__field">
      {label}
      <select className="currency__input" value={value} onChange={(event) => onChange(event.target.value)}>
        {CURRENCIES.map((code) => (
          <option key={code} value={code}>
            {code}
          </option>
        ))}
      </select>
    </label>
  )
}

export default CurrencySelect

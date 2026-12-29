const Meter = ({ label, value }) => (
  <div className="pet__meter">
    <span className="pet__meter-label">
      <span>{label}</span>
      <span>{Math.round(value)}</span>
    </span>
    <div className="pet__bar" role="progressbar" aria-label={label} aria-valuenow={Math.round(value)} aria-valuemin="0" aria-valuemax="100">
      <div className={value < 30 ? 'pet__bar-fill is-low' : 'pet__bar-fill'} style={{ width: `${value}%` }} />
    </div>
  </div>
)

export default Meter

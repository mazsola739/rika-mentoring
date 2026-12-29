function Button({ label, className = '', onClick }) {
  return (
    <button type="button" className={`calc__button ${className}`} onClick={onClick}>
      {label}
    </button>
  )
}

export default Button

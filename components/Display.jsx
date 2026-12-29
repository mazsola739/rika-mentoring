function Display({ value, expression }) {
  return (
    <div className="calc__screen">
      <span className="calc__expression">{expression}</span>
      <output className={value === 'Error' ? 'calc__display is-error' : 'calc__display'} aria-live="polite">
        {value}
      </output>
    </div>
  )
}

export default Display

import { useId } from 'react'

// A labelled row of toggle buttons where one is chosen (aria-pressed tells screen readers which).
// options: [{ value, label }]
const ChipRow = ({ label, options, value, onChange }) => {
  const labelId = useId()
  return (
    <div className="pb-row" role="group" aria-labelledby={labelId}>
      <span id={labelId} className="pb-row__label">
        {label}
      </span>
      <div className="pb-chips">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            className="chip"
            aria-pressed={value === option.value}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export default ChipRow

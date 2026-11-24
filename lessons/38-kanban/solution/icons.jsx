// Small inline SVG icons. They are decoration only (aria-hidden): the buttons carry their own labels.

const Icon = ({ size = 18, children }) => {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  )
}

export const GripIcon = () => {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
      {[3, 8, 13].map((y) => [5.5, 10.5].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.5" fill="currentColor" />))}
    </svg>
  )
}

export const EditIcon = () => {
  return (
    <Icon>
      <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z M13.5 6.5l4 4" />
    </Icon>
  )
}

export const CalendarIcon = () => {
  return (
    <Icon size={14}>
      <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
      <path d="M3.5 10h17 M8 3v4 M16 3v4" />
    </Icon>
  )
}

export const SettingsIcon = () => {
  return (
    <Icon>
      <path d="M4 6h10 M18 6h2 M4 12h4 M12 12h8 M4 18h12" />
      <circle cx="16" cy="6" r="2" />
      <circle cx="10" cy="12" r="2" />
      <circle cx="18" cy="18" r="2" />
    </Icon>
  )
}

export const CloseIcon = () => {
  return (
    <Icon size={16}>
      <path d="M6 6l12 12 M18 6L6 18" />
    </Icon>
  )
}

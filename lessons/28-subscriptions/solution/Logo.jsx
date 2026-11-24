import { categoryOf } from './categories.js'

// "Moviemoon" → "M", "Cloudpouch 2 TB" → "C2": the first letters of the first two words.
const initials = (name) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('')

// A logo drawn in code: initials on the category colour (never a real brand's logo).
// It only decorates the name next to it, so screen readers skip it.
const Logo = ({ name, category, size = 'md' }) => {
  const { color, ink } = categoryOf(category)
  return (
    <span className={`sb-logo sb-logo--${size}`} style={{ background: color, color: ink }} aria-hidden="true">
      {initials(name) || '?'}
    </span>
  )
}

export default Logo

// A little round-cornered square with the first letter, its colour chosen from the name.
const Logo = ({ name }) => {
  const hue = [...name].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % 360

  return (
    <svg className="subs__logo" viewBox="0 0 40 40" role="img" aria-label={name}>
      <rect width="40" height="40" rx="10" fill={`hsl(${hue} 55% 40%)`} />
      <text x="20" y="21" fill="#fff" fontSize="20" fontWeight="700" textAnchor="middle" dominantBaseline="middle">
        {name.charAt(0).toUpperCase()}
      </text>
    </svg>
  )
}

export default Logo

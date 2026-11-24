// "Anna" → "A", "Kiss Péter" → "KP"
const initials = (name) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase()

// A team member's initials in their colour. The colour comes from the site palette (see app.css).
// `label` is read out by screen readers; without it the avatar is decoration next to a visible name.
const Avatar = ({ member, label }) => {
  return (
    <span
      className={`kb-avatar kb-avatar--${member.color}`}
      title={member.name}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {initials(member.name)}
    </span>
  )
}

export default Avatar

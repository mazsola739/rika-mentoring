// A round picture made of the first letter and a color taken from the name (the same name, the same color).
const hueOf = (name) => [...name].reduce((hue, char) => (hue * 31 + char.charCodeAt(0)) % 360, 7)

const Avatar = ({ name, small = false }) => (
  <span className={`ct__avatar${small ? ' ct__avatar--small' : ''}`} style={{ background: `hsl(${hueOf(name)} 45% 42%)` }} aria-hidden="true">
    {name.slice(0, 1).toUpperCase()}
  </span>
)

export default Avatar

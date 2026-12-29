function Key({ note, down, onPress, onRelease }) {
  const color = note.black ? 'piano__key--black' : 'piano__key--white'
  return (
    <button
      type="button"
      className={`piano__key ${color}${down ? ' is-down' : ''}`}
      aria-label={note.name}
      aria-pressed={down}
      onPointerDown={() => onPress(note)}
      onPointerUp={() => onRelease(note)}
      onPointerLeave={() => down && onRelease(note)}
    >
      {note.key.toUpperCase()}
    </button>
  )
}

export default Key

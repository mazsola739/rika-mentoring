// The text to type, one <span> per character, coloured by how it was typed.
function Passage({ text, typed }) {
  return (
    <p className="typing__text">
      {[...text].map((char, i) => {
        let state = 'pending'
        if (i < typed.length) state = typed[i] === char ? 'correct' : 'wrong'
        else if (i === typed.length) state = 'current'
        return (
          <span key={i} className={`typing__char is-${state}`}>
            {char}
          </span>
        )
      })}
    </p>
  )
}

export default Passage

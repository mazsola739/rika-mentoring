// How every letter of a guess relates to the answer: 'correct' (right place), 'present' (in the word, elsewhere)
// or 'absent'. Two passes, so that a repeated letter is only coloured as often as it really occurs.
export function evaluate(guess, answer) {
  const result = Array(5).fill('absent')
  const left = [...answer] // the answer's letters that no guess letter has claimed yet

  for (let i = 0; i < 5; i++) {
    if (guess[i] === answer[i]) {
      result[i] = 'correct'
      left[i] = null
    }
  }
  for (let i = 0; i < 5; i++) {
    if (result[i] === 'correct') continue
    const at = left.indexOf(guess[i])
    if (at !== -1) {
      result[i] = 'present'
      left[at] = null
    }
  }
  return result
}

const RANK = { absent: 1, present: 2, correct: 3 }

// The best thing we know about every letter used so far: { a: 'absent', b: 'correct', … }.
export function letterStates(guesses, answer) {
  const states = {}
  for (const guess of guesses) {
    evaluate(guess, answer).forEach((state, i) => {
      if (!states[guess[i]] || RANK[state] > RANK[states[guess[i]]]) states[guess[i]] = state
    })
  }
  return states
}

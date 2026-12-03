// The study cards: a question on the front, the answer on the back. Add your own!
export const CARDS = [
  { id: 1, question: 'What is a component?', answer: 'A function that returns what should appear on the screen.' },
  { id: 2, question: 'What does useState give back?', answer: 'A pair: the current value and a function that changes it.' },
  { id: 3, question: 'What is JSX?', answer: 'A syntax that looks like HTML and is turned into JavaScript.' },
  { id: 4, question: 'What are props?', answer: 'Data that a parent component passes to a child component.' },
  { id: 5, question: 'What is the key prop for?', answer: 'It helps React tell the items of a list apart.' },
  { id: 6, question: 'When does useEffect run?', answer: 'After the page is drawn, and again when its dependencies change.' },
  { id: 7, question: 'What is a controlled input?', answer: 'A field whose value lives in state, not in the field.' },
  { id: 8, question: 'Why not change state directly?', answer: 'React is not told about it, so the page is not redrawn.' },
]

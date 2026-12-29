// Starting data. A board is { columns: [{ id, cards: [...] }] }; the column names come from the language file by id.
const day = (offset) => {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return date.toLocaleDateString('en-CA') // YYYY-MM-DD, in local time
}

export const COLUMNS = ['todo', 'doing', 'done']
export const PRIORITIES = ['high', 'medium', 'low']

export const emptyBoard = () => ({ columns: COLUMNS.map((id) => ({ id, cards: [] })) })

export const SEED_BOARD = {
  columns: [
    {
      id: 'todo',
      cards: [
        { id: 'c1', title: 'Sketch the landing page', priority: 'high', due: day(2) },
        { id: 'c2', title: 'Pick a color palette', priority: 'medium', due: '' },
        { id: 'c3', title: 'Write the about text', priority: 'low', due: day(9) },
      ],
    },
    { id: 'doing', cards: [{ id: 'c4', title: 'Build the header', priority: 'high', due: day(-1) }] },
    { id: 'done', cards: [{ id: 'c5', title: 'Set up the project', priority: 'medium', due: '' }] },
  ],
}

export const SEED = {
  current: 'studio',
  boards: {
    studio: { name: 'Studio', ...SEED_BOARD },
    home: {
      name: 'Home',
      columns: [
        { id: 'todo', cards: [{ id: 'c6', title: 'Water the plants', priority: 'low', due: day(1) }] },
        { id: 'doing', cards: [] },
        { id: 'done', cards: [] },
      ],
    },
  },
}

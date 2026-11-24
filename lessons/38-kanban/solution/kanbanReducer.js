// The whole app state is nested: boards → columns → cards.
//
//   [
//     {
//       id, name,
//       members: [{ id, name, color }, …],                  the board's team
//       columns: { todo: [card, …], doing: [card, …], done: [card, …] },
//     },
//     …
//   ]
//   card = { id, title, description, priority, due, assignee }   due: 'YYYY-MM-DD' or '', assignee: a member id or ''
//
// Every change goes through one pure function, the reducer, so the rules live in one place.
// Because an action is plain data, the same action can also be sent to the other tabs and run there.

export const COLUMNS = ['todo', 'doing', 'done']
export const PRIORITIES = ['high', 'medium', 'low']
export const MEMBER_COLORS = ['blue', 'magenta', 'green', 'orange', 'violet', 'turquoise', 'gold', 'sky']

export const createId = () =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`

// The sample texts are bilingual ({ en, hu }) until someone edits them; then they hold plain strings.
export const localize = (value, lang) =>
  value && typeof value === 'object' ? (value[lang] ?? value.en ?? '') : (value ?? '')

// After editing: keep the bilingual original if the text was not changed.
export const keepIfSame = (original, edited, lang) => (localize(original, lang) === edited ? original : edited)

export const emptyColumns = () => ({ todo: [], doing: [], done: [] })

export const countCards = (board) => COLUMNS.reduce((sum, column) => sum + board.columns[column].length, 0)

// Where is a card? { column, index, card }, or null.
export const findCard = (columns, cardId) => {
  for (const column of COLUMNS) {
    const index = columns[column].findIndex((card) => card.id === cardId)
    if (index !== -1) return { column, index, card: columns[column][index] }
  }
  return null
}

// Puts a card into column `to`, at position `index` there (the position it will have in that column).
export const moveCard = (columns, cardId, to, index) => {
  const from = findCard(columns, cardId)
  if (!from || !COLUMNS.includes(to)) return columns
  const without = { ...columns, [from.column]: columns[from.column].filter((card) => card.id !== cardId) }
  const target = [...without[to]]
  target.splice(Math.max(0, Math.min(index, target.length)), 0, from.card)
  return { ...without, [to]: target }
}

// Changes one board; the other boards stay the very same objects.
const changeBoard = (boards, boardId, change) => boards.map((board) => (board.id === boardId ? change(board) : board))

// Changes the card list of every column of a board.
const changeCards = (board, change) => ({
  ...board,
  columns: Object.fromEntries(COLUMNS.map((column) => [column, change(board.columns[column])])),
})

export const kanbanReducer = (boards, action) => {
  switch (action.type) {
    // The boards arrived from the server.
    case 'loaded':
      return action.boards

    case 'addBoard':
      return [...boards, action.board]

    // changes: { name, members }
    case 'updateBoard':
      return changeBoard(boards, action.boardId, (board) => {
        const next = { ...board, ...action.changes }
        // A card of someone who left the team has no assignee any more.
        const team = new Set(next.members.map((member) => member.id))
        return changeCards(next, (cards) =>
          cards.map((card) => (card.assignee && !team.has(card.assignee) ? { ...card, assignee: '' } : card)),
        )
      })

    case 'deleteBoard':
      return boards.filter((board) => board.id !== action.boardId)

    case 'addCard':
      return changeBoard(boards, action.boardId, (board) => ({
        ...board,
        columns: { ...board.columns, [action.column]: [...board.columns[action.column], action.card] },
      }))

    case 'updateCard':
      return changeBoard(boards, action.boardId, (board) =>
        changeCards(board, (cards) => cards.map((card) => (card.id === action.cardId ? { ...card, ...action.changes } : card))),
      )

    case 'deleteCard':
      return changeBoard(boards, action.boardId, (board) =>
        changeCards(board, (cards) => cards.filter((card) => card.id !== action.cardId)),
      )

    case 'moveCard':
      return changeBoard(boards, action.boardId, (board) => ({
        ...board,
        columns: moveCard(board.columns, action.cardId, action.to, action.index),
      }))

    default:
      throw new Error(`Unknown action: ${action.type}`)
  }
}

// Which board an action changes (addBoard carries the whole new board).
export const boardIdOf = (action) => action.boardId ?? action.board?.id

import { emptyBoard } from './seed.js'

// One board: { columns: [{ id, cards }] }. Every case returns a new board and never changes the old one.
const mapCards = (board, fn) => ({ ...board, columns: board.columns.map((column) => ({ ...column, cards: fn(column.cards, column.id) })) })

export const boardReducer = (board, action) => {
  switch (action.type) {
    case 'add':
      return mapCards(board, (cards, columnId) => (columnId === action.column ? [...cards, { id: action.id, title: action.title, priority: 'medium', due: '' }] : cards))
    case 'edit':
      return mapCards(board, (cards) => cards.map((card) => (card.id === action.id ? { ...card, ...action.changes } : card)))
    case 'remove':
      return mapCards(board, (cards) => cards.filter((card) => card.id !== action.id))
    case 'move': {
      // Take the card out of its column, then put it into the target column before `action.before` (or at the end).
      const card = board.columns.flatMap((column) => column.cards).find((item) => item.id === action.id)
      if (!card || action.before === action.id) return board
      return mapCards(board, (cards, columnId) => {
        const rest = cards.filter((item) => item.id !== action.id)
        if (columnId !== action.column) return rest
        const at = rest.findIndex((item) => item.id === action.before)
        return at === -1 ? [...rest, card] : [...rest.slice(0, at), card, ...rest.slice(at)]
      })
    }
    default:
      return board
  }
}

// Many boards: { current, boards: { [id]: { name, columns } } }. Board actions go to the inner reducer for the current board.
export const boardsReducer = (state, action) => {
  switch (action.type) {
    case 'switch':
      return { ...state, current: action.id }
    case 'addBoard':
      return { current: action.id, boards: { ...state.boards, [action.id]: { name: action.name, ...emptyBoard() } } }
    default: {
      const board = state.boards[state.current]
      return { ...state, boards: { ...state.boards, [state.current]: boardReducer(board, action) } }
    }
  }
}

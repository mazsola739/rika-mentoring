export const initialWallet = { entries: [], goal: 100 }

// One function decides every change of the wallet: (old state, action) → new state.
export const walletReducer = (state, action) => {
  switch (action.type) {
    case 'add':
      return { ...state, entries: [{ id: crypto.randomUUID(), date: new Date().toISOString(), ...action.entry }, ...state.entries] }
    case 'addMany':
      return { ...state, entries: [...state.entries, ...action.entries.map((entry) => ({ ...entry, id: crypto.randomUUID() }))] }
    case 'remove':
      return { ...state, entries: state.entries.filter((entry) => entry.id !== action.id) }
    case 'setGoal':
      return { ...state, goal: action.goal }
    default:
      return state
  }
}

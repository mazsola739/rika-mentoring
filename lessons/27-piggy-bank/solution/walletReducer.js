import { bookDueRecurring } from './recurring.js'
import { createSampleState } from './sampleData.js'

// A fresh start: one empty wallet, nothing else.
export const createEmptyState = () => ({
  wallets: [{ id: 'main', name: { en: 'My wallet', hu: 'Pénztárcám' }, currency: 'EUR', goal: null }],
  activeWalletId: 'main',
  transactions: [],
  recurring: [],
  totalCurrency: 'EUR',
})

const updateWallet = (state, id, changes) => ({
  ...state,
  wallets: state.wallets.map((wallet) => (wallet.id === id ? { ...wallet, ...changes } : wallet)),
})

// The reducer is a pure function: same state + same action → same new state.
// That is why ids, Date.now() and today's date are made *before* dispatching, never in here.
// Components only say what happened (an action); this one place decides how the state changes.
export const walletReducer = (state, action) => {
  switch (action.type) {
    case 'transactionAdded':
      return { ...state, transactions: [...state.transactions, action.transaction] }
    case 'transactionRemoved':
      return { ...state, transactions: state.transactions.filter((x) => x.id !== action.id) }
    case 'goalSet':
      return updateWallet(state, action.walletId, { goal: action.goal })
    case 'goalCleared':
      return updateWallet(state, action.walletId, { goal: null })
    case 'walletAdded':
      return { ...state, wallets: [...state.wallets, action.wallet], activeWalletId: action.wallet.id }
    case 'walletSelected':
      return { ...state, activeWalletId: action.id }
    case 'walletRemoved': {
      const wallets = state.wallets.filter((wallet) => wallet.id !== action.id)
      if (wallets.length === 0) return state // the last wallet always stays
      return {
        ...state,
        wallets,
        activeWalletId: state.activeWalletId === action.id ? wallets[0].id : state.activeWalletId,
        transactions: state.transactions.filter((x) => x.walletId !== action.id),
        recurring: state.recurring.filter((rule) => rule.walletId !== action.id),
      }
    }
    case 'recurringAdded':
      // A new rule may already be due (its first day is today or earlier): book it right away.
      return bookDueRecurring({ ...state, recurring: [...state.recurring, action.rule] }, action.today)
    case 'recurringRemoved':
      // Stopping a rule keeps the transactions it has already booked.
      return { ...state, recurring: state.recurring.filter((rule) => rule.id !== action.id) }
    case 'totalCurrencyChanged':
      return { ...state, totalCurrency: action.currency }
    case 'sampleLoaded':
      return bookDueRecurring(createSampleState(action.today), action.today)
    case 'reset':
      return createEmptyState()
    default:
      throw new Error(`Unknown action: ${action.type}`)
  }
}

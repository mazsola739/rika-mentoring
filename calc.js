// The whole calculator is one object. Every key press makes a new one from the old one.
export const INITIAL = { display: '0', stored: null, operator: null, fresh: false }

const OPERATIONS = {
  '+': (a, b) => a + b,
  '-': (a, b) => a - b,
  '×': (a, b) => a * b,
  '÷': (a, b) => a / b,
}

// Rounds away tiny errors like 0.1 + 0.2 = 0.30000000000000004, and turns the number into text.
function format(number) {
  if (!Number.isFinite(number)) return 'Error'
  return String(Number(number.toPrecision(12)))
}

const compute = (state) => format(OPERATIONS[state.operator](state.stored, Number(state.display)))

export function pressDigit(state, digit) {
  if (state.display === 'Error') state = INITIAL
  const start = state.fresh || state.display === '0'
  if (!start && state.display.length >= 12) return state
  return { ...state, display: start ? digit : state.display + digit, fresh: false }
}

export function pressDecimal(state) {
  if (state.display === 'Error') state = INITIAL
  if (state.fresh) return { ...state, display: '0.', fresh: false }
  if (state.display.includes('.')) return state
  return { ...state, display: `${state.display}.` }
}

export function pressOperator(state, operator) {
  if (state.display === 'Error') return state
  // A chain like 2 + 3 ×: finish 2 + 3 first.
  if (state.operator && !state.fresh) {
    const result = compute(state)
    return { display: result, stored: result === 'Error' ? null : Number(result), operator, fresh: true }
  }
  return { ...state, stored: Number(state.display), operator, fresh: true }
}

export function pressEquals(state) {
  if (!state.operator || state.fresh) return state
  return { display: compute(state), stored: null, operator: null, fresh: true }
}

export function pressBackspace(state) {
  if (state.fresh || state.display === 'Error') return state
  const shorter = state.display.slice(0, -1)
  return { ...state, display: shorter === '' || shorter === '-' ? '0' : shorter }
}

export function pressNegate(state) {
  if (state.display === '0' || state.display === 'Error') return state
  const display = state.display.startsWith('-') ? state.display.slice(1) : `-${state.display}`
  return { ...state, display }
}

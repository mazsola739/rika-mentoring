const KEY = 'webshop-orders'

export const loadOrders = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? []
  } catch {
    return []
  }
}

// The newest order goes first.
export const saveOrder = (order) => localStorage.setItem(KEY, JSON.stringify([order, ...loadOrders()]))

// A pretend payment provider: it waits a moment and then does what the "bank" was told to do.
export const pretendPay = (cents, outcome) =>
  new Promise((resolve, reject) => {
    setTimeout(() => (outcome === 'decline' ? reject(new Error('declined')) : resolve({ paymentId: `pay_${Date.now()}`, cents })), 1200)
  })

// Shows an amount as money: money(12.5) → "€12.50".
export const money = (amount) => `€${amount.toFixed(2)}`

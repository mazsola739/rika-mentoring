// 1400 cents -> "€14.00" (or "14,00 €" in Hungarian)
export const money = (cents, lang) => new Intl.NumberFormat(lang === 'hu' ? 'hu-HU' : 'en-GB', { style: 'currency', currency: 'EUR' }).format(cents / 100)

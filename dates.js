// Today as YYYY-MM-DD in local time, and the number of days from today until a date.
export const today = () => new Date().toLocaleDateString('en-CA')

export const daysUntil = (iso) => Math.round((new Date(iso) - new Date(today())) / 86400000)

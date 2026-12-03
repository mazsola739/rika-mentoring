// A date for people: "Oct 3, 2026, 4:05 PM", in the language of the visitor's browser.
const formatter = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })

export const formatDate = (iso) => formatter.format(new Date(iso))

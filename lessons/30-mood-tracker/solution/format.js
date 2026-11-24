import { fromISODate } from './dates.js'

// Every date and number on the page goes through Intl, so both languages get their own format:
// "Tuesday 24 November" and "november 24., kedd", "7.5" and "7,5".
export const makeFormatters = (lang) => {
  const locale = lang === 'hu' ? 'hu-HU' : 'en-GB'
  const longDate = new Intl.DateTimeFormat(locale, { weekday: 'long', month: 'long', day: 'numeric' })
  const shortDate = new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric' })
  const weekday = new Intl.DateTimeFormat(locale, { weekday: 'long' })
  const month = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' })
  const dateTime = new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
  const decimal = new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  const hours = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 })
  const signed = new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1, signDisplay: 'exceptZero' })
  return {
    locale,
    longDate: (iso) => longDate.format(fromISODate(iso)),
    shortDate: (iso) => shortDate.format(fromISODate(iso)),
    weekday: (iso) => weekday.format(fromISODate(iso)),
    // formatRange writes a span the way the language does: "17–23 Nov", "nov. 17–23."
    range: (from, to) => shortDate.formatRange(fromISODate(from), fromISODate(to)),
    month: ({ year, month: m }) => month.format(new Date(year, m, 1)),
    dateTime: (isoTime) => dateTime.format(new Date(isoTime)),
    decimal: (n) => decimal.format(n),
    hours: (n) => hours.format(n),
    signed: (n) => signed.format(n), // "+0.4", "−0.2"
  }
}

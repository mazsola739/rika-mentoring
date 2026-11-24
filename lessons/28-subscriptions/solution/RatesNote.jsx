import { CURRENCIES } from './money.js'

// One line under the total: where the exchange rates come from (loading, live, or built-in after an error).
const RatesNote = ({ rates, lang, date, t }) => {
  const r = t.rates
  const number = new Intl.NumberFormat(lang === 'hu' ? 'hu-HU' : 'en-GB', { maximumSignificantDigits: 4 })
  const { base } = rates.table
  // "1 EUR = 373,9 HUF = 1,099 USD = 0,8374 GBP"
  const line = [`1 ${base}`, ...CURRENCIES.filter((c) => c !== base).map((c) => `${number.format(rates.table.rates[c])} ${c}`)].join(
    ' = ',
  )

  return (
    <p className="sb-totals__note" role="status">
      {rates.status === 'loading' && r.loading}
      {rates.status === 'live' && r.live(date(rates.table.date), line)}
      {rates.status === 'error' && (
        <>
          {r.error(date(rates.table.date))}{' '}
          <button type="button" className="sb-link sb-link--on-solid" onClick={rates.retry}>
            {r.retry}
          </button>
        </>
      )}
    </p>
  )
}

export default RatesNote

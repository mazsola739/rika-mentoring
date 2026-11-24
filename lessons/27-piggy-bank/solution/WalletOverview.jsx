import { useLang, useText } from '@shared/i18n.js'
import { CURRENCIES, CURRENCY_CODES } from './currencies.js'
import { walletTotals } from './totals.js'
import useFormatters from './useFormatters.js'
import { TEXT, tx } from './text.js'

// Every wallet in its own currency and converted into one, plus the grand total.
const WalletOverview = ({ wallets, transactions, totalCurrency, dispatch }) => {
  const t = useText(TEXT)
  const lang = useLang()
  const fmt = useFormatters()
  const o = t.overview
  const { rows, total } = walletTotals(wallets, transactions, totalCurrency)

  const remove = (wallet) => {
    if (window.confirm(o.confirmDelete(tx(wallet.name, lang)))) dispatch({ type: 'walletRemoved', id: wallet.id })
  }

  // "1 EUR = 395 HUF · 1.1 USD · 0.86 GBP"
  const rates = CURRENCY_CODES.filter((code) => code !== 'EUR')
    .map((code) => `${fmt.number(CURRENCIES[code].perEuro)} ${code}`)
    .join(' · ')

  return (
    <section className="pb-card pb-overview" aria-labelledby="pb-overview-title">
      <div className="pb-chart__head">
        <h3 id="pb-overview-title">{o.title}</h3>
        <label className="pb-inline-field">
          <span>{o.showIn}</span>
          <select
            className="input"
            value={totalCurrency}
            onChange={(e) => dispatch({ type: 'totalCurrencyChanged', currency: e.target.value })}
          >
            {CURRENCY_CODES.map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
        </label>
      </div>

      <ul className="pb-wallet-rows">
        {rows.map(({ wallet, balance, converted }) => {
          const name = tx(wallet.name, lang)
          return (
            <li key={wallet.id} className="pb-wallet-row">
              <span className="pb-wallet-row__name">
                {name} <small>{wallet.currency}</small>
              </span>
              <span className="pb-wallet-row__amounts">
                <strong>{fmt.money(balance, wallet.currency)}</strong>
                {wallet.currency !== totalCurrency && <small>≈ {fmt.money(converted, totalCurrency)}</small>}
              </span>
              <button
                type="button"
                className="pb-icon-btn"
                aria-label={o.delete(name)}
                disabled={wallets.length === 1}
                onClick={() => remove(wallet)}
              >
                <span aria-hidden="true">×</span>
              </button>
            </li>
          )
        })}
      </ul>

      <p className="pb-overview__total" aria-live="polite">
        <span>{o.together}</span>
        <strong>≈ {fmt.money(total, totalCurrency)}</strong>
      </p>
      <p className="pb-muted pb-overview__rates">
        {o.rates}: 1 EUR = {rates}
      </p>
    </section>
  )
}

export default WalletOverview

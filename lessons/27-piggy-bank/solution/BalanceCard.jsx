import { useLang, useText } from '@shared/i18n.js'
import { monthKeyOf, todayISO } from './dates.js'
import { inMonth, totalsOf } from './totals.js'
import useFormatters from './useFormatters.js'
import { TEXT, tx } from './text.js'

const BalanceCard = ({ wallet, balance, transactions }) => {
  const t = useText(TEXT)
  const lang = useLang()
  const fmt = useFormatters()
  const month = totalsOf(inMonth(transactions, monthKeyOf(todayISO())))
  const { currency } = wallet

  return (
    <section className="pb-balance solid" aria-labelledby="pb-balance-label">
      <div className="pb-balance__main">
        <p id="pb-balance-label" className="pb-balance__label">
          {t.balance} · {tx(wallet.name, lang)}
        </p>
        <p className={`pb-balance__value${balance < 0 ? ' is-negative' : ''}`} aria-live="polite">
          {fmt.money(balance, currency)}
        </p>
        <p className="pb-balance__month">
          <span>{t.thisMonth}:</span> <span>+{fmt.money(month.income, currency)}</span>{' '}
          <span>−{fmt.money(month.expense, currency)}</span>
        </p>
      </div>
      <div className="pb-balance__art" aria-hidden="true">
        <span>{currency}</span>
      </div>
    </section>
  )
}

export default BalanceCard

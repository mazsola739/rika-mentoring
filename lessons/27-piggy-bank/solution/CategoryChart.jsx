import { Pie, PieChart, Tooltip } from 'recharts'
import { useText } from '@shared/i18n.js'
import { colorOf, iconOf } from './categories.js'
import { lastMonths, todayISO } from './dates.js'
import { spendingByCategory } from './totals.js'
import useFormatters from './useFormatters.js'
import { TEXT } from './text.js'

// Spending by category in one month: a Recharts donut, and the same numbers as a list next to it.
const CategoryChart = ({ transactions, currency, month, onMonthChange }) => {
  const t = useText(TEXT)
  const fmt = useFormatters()
  const months = lastMonths(6, todayISO()).reverse() // newest first in the menu

  // Recharts reads each slice's color from its `fill` field.
  const slices = spendingByCategory(transactions, month).map((s) => ({
    ...s,
    name: t.categories[s.key],
    fill: colorOf(s.key),
  }))
  const total = slices.reduce((sum, s) => sum + s.amount, 0)
  const s = t.spending

  return (
    <section className="pb-card pb-cats" aria-labelledby="pb-cats-title">
      <div className="pb-chart__head">
        <h3 id="pb-cats-title">{s.title}</h3>
        <label className="pb-inline-field">
          <span>{s.month}</span>
          <select className="input" value={month} onChange={(e) => onMonthChange(e.target.value)}>
            {months.map((key) => (
              <option key={key} value={key}>
                {fmt.monthLong(key)}
              </option>
            ))}
          </select>
        </label>
      </div>

      {slices.length === 0 ? (
        <p className="pb-empty" aria-live="polite">
          {s.empty}
        </p>
      ) : (
        <div className="pb-cats__body">
          {/* The list below says everything the donut shows, so screen readers can skip the drawing. */}
          <div className="pb-cats__pie" aria-hidden="true">
            <PieChart width={180} height={180} accessibilityLayer={false}>
              <Pie
                data={slices}
                dataKey="amount"
                nameKey="name"
                innerRadius={54}
                outerRadius={86}
                paddingAngle={2}
                stroke="var(--paper)"
                strokeWidth={2}
                animationBegin={0}
                animationDuration={600}
              />
              <Tooltip
                formatter={(value) => fmt.money(value, currency)}
                separator=": "
                contentStyle={{ borderRadius: 12, border: '1px solid var(--line)' }}
                itemStyle={{ color: 'var(--ink)' }}
              />
            </PieChart>
          </div>
          <div className="pb-cats__side">
            <ul className="pb-cats__legend">
              {slices.map((slice) => (
                <li key={slice.key}>
                  <span className="pb-cats__dot" style={{ background: slice.fill }} aria-hidden="true" />
                  <span className="pb-cats__name">
                    <span aria-hidden="true">{iconOf(slice.key)}</span> {slice.name}
                  </span>
                  <span className="pb-cats__amount">{fmt.money(slice.amount, currency)}</span>
                  <span className="pb-cats__share">{fmt.percent(slice.amount / total)}</span>
                </li>
              ))}
            </ul>
            <p className="pb-cats__total" aria-live="polite">
              {s.total(fmt.money(total, currency))}
            </p>
          </div>
        </div>
      )}
    </section>
  )
}

export default CategoryChart

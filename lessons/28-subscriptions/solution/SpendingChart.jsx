import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, LabelList, Tooltip, XAxis, YAxis } from 'recharts'
import { useLesson } from '@shared/ui/AppFrame.jsx'
import { compactMoney } from './money.js'

// "2026-11" → a Date on the first day of that month, for Intl.DateTimeFormat.
const monthDate = (key) => new Date(Number(key.slice(0, 4)), Number(key.slice(5, 7)) - 1, 1)

// Recharts calls this with the hovered (or keyboard-selected) bar's data in `payload`.
const ChartTooltip = ({ active, payload, format, t }) => {
  if (!active || !payload?.length) return null
  const month = payload[0].payload
  return (
    <div className="sb-tooltip">
      <strong>{format.monthLong(month.key)}</strong>
      <span className="sb-tooltip__total">{format.money(month.total)}</span>
      {month.charges.length ? (
        <ul>
          {month.charges.map((c) => (
            <li key={`${c.id}:${c.date}`}>
              {c.name} · {format.money(c.amount)}
            </li>
          ))}
        </ul>
      ) : (
        <span>{t.chart.nothing}</span>
      )}
    </div>
  )
}

// `months` comes from monthlySpending(): [{ key: '2026-11', total, charges: [{ id, name, date, amount }] }, …]
const SpendingChart = ({ months, currency, money, lang, t }) => {
  const { palette } = useLesson()
  const [asTable, setAsTable] = useState(false)

  const locale = lang === 'hu' ? 'hu-HU' : 'en-GB'
  const short = new Intl.DateTimeFormat(locale, { month: 'short' })
  const long = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' })
  const axisMoney = compactMoney(lang, currency)
  const format = {
    money: (amount) => money(amount, currency),
    monthLong: (key) => long.format(monthDate(key)),
  }

  const total = months.reduce((sum, m) => sum + m.total, 0)
  const peak = months.reduce((best, m) => (m.total > best.total ? m : best), months[0])

  // One plain object per bar. `value` is the bar's height in whole units (Recharts knows nothing about cents);
  // `peakLabel` is set on the most expensive month only, so just that bar gets a label on top.
  const data = months.map((m) => ({
    ...m,
    label: short.format(monthDate(m.key)),
    value: m.total / 100,
    peakLabel: m === peak && m.total > 0 ? axisMoney(m.total / 100) : null,
  }))

  const summary = t.chart.summary(format.money(total))
  const peakText =
    peak.total > 0 ? t.chart.peak(format.monthLong(peak.key), format.money(peak.total), peak.charges.map((c) => c.name).join(', ')) : ''

  return (
    <section className="sb-card sb-chart" aria-labelledby="sb-chart-title">
      <div className="sb-chart__head">
        <div>
          <h3 id="sb-chart-title">{t.chart.title}</h3>
          <p className="sb-muted">{t.chart.subtitle(currency)}</p>
        </div>
        <button type="button" className="sb-link" aria-pressed={asTable} onClick={() => setAsTable((v) => !v)}>
          {asTable ? t.chart.showChart : t.chart.showTable}
        </button>
      </div>

      {asTable ? (
        <div className="sb-table-wrap">
          <table className="sb-table">
            <caption className="visually-hidden">{t.chart.title}</caption>
            <thead>
              <tr>
                <th scope="col">{t.chart.month}</th>
                <th scope="col">{t.chart.amount}</th>
                <th scope="col">{t.chart.items}</th>
              </tr>
            </thead>
            <tbody>
              {months.map((m) => (
                <tr key={m.key}>
                  <th scope="row">{format.monthLong(m.key)}</th>
                  <td>{format.money(m.total)}</td>
                  <td>{m.charges.map((c) => c.name).join(', ') || '–'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="sb-chart__plot">
          {/* `responsive` + a CSS size: the chart follows the width of its box. The arrow keys move between the bars. */}
          <BarChart
            responsive
            style={{ width: '100%', height: 240 }}
            data={data}
            margin={{ top: 24, right: 4, bottom: 0, left: 0 }}
            title={t.chart.title}
            desc={`${summary} ${peakText}`}
          >
            <CartesianGrid vertical={false} />
            <XAxis dataKey="label" tickLine={false} axisLine={false} minTickGap={4} />
            {/* snap125: round steps (1, 2, 2.5 or 5 × 10ⁿ), so the axis reads €0, €100, €200… */}
            <YAxis tickFormatter={axisMoney} tickLine={false} axisLine={false} width="auto" niceTicks="snap125" />
            <Tooltip cursor={{ className: 'sb-chart__cursor' }} content={(props) => <ChartTooltip {...props} format={format} t={t} />} />
            <Bar dataKey="value" fill={palette.text} radius={[4, 4, 0, 0]} maxBarSize={24}>
              <LabelList dataKey="peakLabel" position="top" className="sb-chart__peak" />
            </Bar>
          </BarChart>
        </div>
      )}

      <p className="sb-chart__summary" aria-live="polite">
        {summary} {peakText}
      </p>
    </section>
  )
}

export default SpendingChart

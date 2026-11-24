import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, Legend, ReferenceArea, Tooltip, XAxis, YAxis } from 'recharts'
import { useText } from '@shared/i18n.js'
import { todayISO } from './dates.js'
import { monthlySeries } from './totals.js'
import useFormatters from './useFormatters.js'
import { TEXT } from './text.js'

// The same numbers as a table: for screen readers, and for anyone who prefers exact figures.
const MonthlyTable = ({ series, currency }) => {
  const t = useText(TEXT)
  const fmt = useFormatters()
  return (
    <div className="pb-table-wrap">
      <table className="pb-table">
        <caption className="visually-hidden">{t.chart.title}</caption>
        <thead>
          <tr>
            <th scope="col">{t.chart.month}</th>
            <th scope="col">{t.income}</th>
            <th scope="col">{t.expenses}</th>
            <th scope="col">{t.chart.net}</th>
          </tr>
        </thead>
        <tbody>
          {series.map((m) => (
            <tr key={m.key}>
              <th scope="row">{fmt.monthLong(m.key)}</th>
              <td>{fmt.money(m.income, currency)}</td>
              <td>{fmt.money(m.expense, currency)}</td>
              <td>{fmt.money(m.income - m.expense, currency)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// Recharts sorts the legend and tooltip items by name; this keeps income first in both languages.
const SERIES_ORDER = ['income', 'expense']
const keepOrder = (item) => SERIES_ORDER.indexOf(item.dataKey)

// Income and expenses per month, drawn by Recharts: we give it the data and say which
// field goes where; it works out the scales, axes, bars and the tooltip.
const MonthlyChart = ({ transactions, currency, selectedMonth, onSelectMonth }) => {
  const t = useText(TEXT)
  const fmt = useFormatters()
  const [asTable, setAsTable] = useState(false)

  // [{ key: '2026-06', income: 4000, expense: 1850 }, …] — amounts × 100, like everywhere else.
  const series = monthlySeries(transactions, todayISO())
  const totalIn = series.reduce((sum, m) => sum + m.income, 0)
  const totalOut = series.reduce((sum, m) => sum + m.expense, 0)

  // Recharts calls this with the clicked bar; its payload is our month object from `series`.
  const selectMonth = (bar) => onSelectMonth(bar.payload.key)

  return (
    <section className="pb-card pb-chart" aria-labelledby="pb-chart-title">
      <div className="pb-chart__head">
        <h3 id="pb-chart-title">{t.chart.title}</h3>
        <button type="button" className="pb-link" aria-pressed={asTable} onClick={() => setAsTable((v) => !v)}>
          {asTable ? t.chart.showChart : t.chart.showTable}
        </button>
      </div>

      {asTable ? (
        <MonthlyTable series={series} currency={currency} />
      ) : (
        <>
          {/* responsive + a CSS size: the chart redraws itself whenever its box changes width */}
          <BarChart
            className="pb-chart__plot"
            responsive
            style={{ width: '100%', height: 260 }}
            data={series}
            margin={{ top: 8, right: 4, bottom: 0, left: 8 }}
            barGap={3}
            title={t.chart.title}
            desc={t.chart.desc(fmt.money(totalIn, currency), fmt.money(totalOut, currency))}
          >
            <CartesianGrid vertical={false} stroke="var(--line)" />
            {/* A light band behind the month that the category chart below shows */}
            {selectedMonth && <ReferenceArea x1={selectedMonth} x2={selectedMonth} fill="var(--paper-2)" fillOpacity={1} />}
            <XAxis
              dataKey="key"
              tickFormatter={fmt.monthShort}
              tickLine={false}
              axisLine={{ stroke: 'var(--line)' }}
              tick={{ fill: 'var(--ink-soft)', fontSize: 12 }}
            />
            <YAxis
              width="auto"
              tickFormatter={(value) => fmt.whole(value, currency)}
              tickLine={false}
              axisLine={false}
              tick={{ fill: 'var(--ink-soft)', fontSize: 12 }}
            />
            <Tooltip
              formatter={(value) => fmt.money(value, currency)}
              separator=": "
              labelFormatter={(key) => fmt.monthLong(key)}
              cursor={{ fill: 'var(--paper-2)', fillOpacity: 0.6 }}
              contentStyle={{ borderRadius: 12, border: '1px solid var(--line)', boxShadow: 'var(--shadow)' }}
              labelStyle={{ fontWeight: 700, color: 'var(--ink)' }}
              itemStyle={{ color: 'var(--ink)' }}
              itemSorter={keepOrder}
            />
            <Legend iconType="circle" itemSorter={keepOrder} formatter={(name) => <span className="pb-chart__legend">{name}</span>} />
            {/* Colors can be CSS variables: the same --pb-in and --pb-out as in app.css */}
            <Bar dataKey="income" name={t.income} fill="var(--pb-in)" radius={[4, 4, 0, 0]} maxBarSize={26} onClick={selectMonth} />
            <Bar dataKey="expense" name={t.expenses} fill="var(--pb-out)" radius={[4, 4, 0, 0]} maxBarSize={26} onClick={selectMonth} />
          </BarChart>
          <p className="pb-muted pb-chart__hint">{t.chart.hint}</p>
        </>
      )}
    </section>
  )
}

export default MonthlyChart

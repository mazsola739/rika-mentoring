import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useText } from '@shared/i18n.js'
import { TEXT } from '../text.js'

// One row per month: { month: '2026-03', in: 45, out: 20 }
const byMonth = (entries) => {
  const months = entries.reduce((sum, entry) => {
    const key = entry.date.slice(0, 7)
    const month = sum[key] ?? { month: key, in: 0, out: 0 }
    return { ...sum, [key]: { ...month, [entry.type]: month[entry.type] + entry.amount } }
  }, {})
  return Object.values(months).sort((a, b) => a.month.localeCompare(b.month))
}

const MonthChart = ({ entries }) => {
  const t = useText(TEXT)

  return (
    <section className="wallet__card">
      <h2 className="wallet__balance-label">{t.chart}</h2>
      <div className="wallet__chart">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={byMonth(entries)}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="in" name={t.deposits} fill="#017b6b" radius={[6, 6, 0, 0]} />
            <Bar dataKey="out" name={t.withdrawals} fill="#f70677" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}

export default MonthChart

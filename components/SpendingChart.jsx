import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { useText } from '@shared/i18n.js'
import { TEXT } from '../text.js'

const COLORS = ['#013e8e', '#017b6b', '#f70677', '#fd7701', '#9a03b7']

// One slice per category: its monthly cost.
const SpendingChart = ({ subs, monthly }) => {
  const t = useText(TEXT)
  const totals = subs.reduce((sum, sub) => ({ ...sum, [sub.category]: (sum[sub.category] ?? 0) + monthly(sub) }), {})
  const data = Object.keys(totals).map((key) => ({ name: t.categories[key], value: Number(totals[key].toFixed(2)) }))

  return (
    <section className="subs__card">
      <h2 className="subs__heading">{t.chart}</h2>
      <div className="subs__chart">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85} label>
              {data.map((slice, index) => (
                <Cell key={slice.name} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}

export default SpendingChart

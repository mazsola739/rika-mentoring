import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useText } from '@shared/i18n.js'
import { average, lastDays } from '../stats.js'
import { TEXT } from '../text.js'

const fixed = (value) => (value === null ? '–' : value.toFixed(1))

const Insights = ({ entries }) => {
  const t = useText(TEXT)
  const logged = Object.values(entries).filter((entry) => entry.mood)
  const moodsOf = (test) => logged.filter(test).map((entry) => entry.mood)
  const week = lastDays(entries, 7).filter((day) => day.mood !== null)

  return (
    <>
      <section className="mood__card">
        <h2 className="mood__heading">{t.chart}</h2>
        <div className="mood__chart">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={lastDays(entries, 30)}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" interval={4} />
              <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} />
              <Tooltip />
              <Line type="monotone" dataKey="mood" stroke="#9a03b7" strokeWidth={2} connectNulls />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="mood__card">
        <h2 className="mood__heading">{t.week}</h2>
        <p>{t.weekText(week.length, fixed(average(week.map((day) => day.mood))))}</p>
        <h2 className="mood__heading">{t.facts}</h2>
        {logged.length < 7 ? (
          <p>{t.notEnough}</p>
        ) : (
          <ul className="mood__facts">
            <li>{t.withExercise(fixed(average(moodsOf((entry) => entry.exercise))), fixed(average(moodsOf((entry) => !entry.exercise))))}</li>
            <li>{t.withSleep(fixed(average(moodsOf((entry) => entry.sleep >= 7))), fixed(average(moodsOf((entry) => entry.sleep < 7))))}</li>
          </ul>
        )}
      </section>
    </>
  )
}

export default Insights

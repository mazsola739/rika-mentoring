import { CartesianGrid, Line, LineChart, Tooltip, XAxis, YAxis } from 'recharts'
import { MOODS, moodOf } from './moods.js'
import { daysInMonth, monthDays } from './dates.js'
import { rollingAverage } from './stats.js'
import { tx } from './text.js'

const STEADY = 0.3 // a smaller change of the 7-day average counts as "steady"

// A dot in the mood's color. Recharts draws one for every data point, also on days without an
// entry (cy is then empty): those get nothing.
const MoodDot = ({ cx, cy, payload, active }) => {
  if (payload.mood === null || cy == null) return null
  return <circle className="md-chart__dot" cx={cx} cy={cy} r={active ? 7 : 5} fill={moodOf(payload.mood).color} />
}

// Recharts renders this inside its tooltip box with the hovered point in `payload`.
const TrendTooltip = ({ active, payload, entries, fmt, lang, t }) => {
  const point = active ? payload?.[0]?.payload : null
  if (!point || (point.mood === null && point.trend === null)) return null
  const entry = entries[point.iso]
  const note = entry ? tx(entry.note, lang) : ''
  return (
    <div className="md-tooltip">
      <strong>{fmt.longDate(point.iso)}</strong>
      <span>{entry ? `${moodOf(entry.mood).emoji} ${t.moods[entry.mood - 1]}` : t.noEntry}</span>
      {point.trend !== null && <span>{t.chart.trendValue(fmt.decimal(point.trend))}</span>}
      {note && <em>{note}</em>}
    </div>
  )
}

// One sentence about the month in plain words: did the 7-day average go up, down or stay?
const trendSentence = (data, fmt, t) => {
  const withTrend = data.filter((p) => p.trend !== null)
  if (withTrend.length < 2) return t.chart.noTrend
  const first = withTrend[0]
  const last = withTrend.at(-1)
  const change = last.trend - first.trend
  const direction = change >= STEADY ? 'up' : change <= -STEADY ? 'down' : 'steady'
  return t.chart.sentence[direction](
    fmt.decimal(first.trend),
    fmt.shortDate(first.iso),
    fmt.decimal(last.trend),
    fmt.shortDate(last.iso),
  )
}

// The visible month as a line chart, drawn by Recharts: we give it data (one object per day),
// say which field goes on which axis, and it does the scales, the lines and the tooltip.
const TrendChart = ({ view, entries, today, fmt, lang, t, onSelect }) => {
  const total = daysInMonth(view)
  const data = monthDays(view)
    .filter((iso) => iso <= today)
    .map((iso) => ({
      iso,
      day: Number(iso.slice(8)),
      mood: entries[iso]?.mood ?? null, // null: no entry that day, the line skips it
      trend: rollingAverage(entries, iso),
    }))
  const logged = data.filter((p) => p.mood !== null).length

  // A click anywhere on the chart selects the day under the pointer.
  const selectDay = (state) => {
    const point = data[Number(state?.activeIndex)]
    if (point) onSelect(point.iso)
  }

  return (
    <section className="md-card md-chart" aria-labelledby="md-chart-title">
      <div className="md-chart__head">
        <h3 id="md-chart-title">{t.chart.title}</h3>
        {logged > 0 && (
          <ul className="md-chart__legend">
            <li>
              <span className="md-chart__key is-daily" aria-hidden="true" /> {t.chart.daily}
            </li>
            <li>
              <span className="md-chart__key is-trend" aria-hidden="true" /> {t.chart.trend}
            </li>
          </ul>
        )}
      </div>

      {logged === 0 ? (
        <p className="md-muted">{t.chart.empty}</p>
      ) : (
        <>
          <div className="md-chart__plot">
            <LineChart
              responsive
              style={{ width: '100%', height: 240 }}
              data={data}
              margin={{ top: 8, right: 8, bottom: 0, left: -12 }}
              cursor="pointer"
              onClick={selectDay}
              title={t.chart.title}
            >
              <CartesianGrid vertical={false} stroke="var(--line)" />
              <XAxis
                dataKey="day"
                type="number"
                domain={[1, total]}
                ticks={[1, 5, 10, 15, 20, 25, total]}
                tickLine={false}
                stroke="var(--line)"
                tick={{ fill: 'var(--ink-soft)', fontSize: 12 }}
              />
              <YAxis
                domain={[1, 5]}
                ticks={MOODS.map((m) => m.value)}
                tickFormatter={(value) => moodOf(value)?.emoji ?? ''}
                tickLine={false}
                axisLine={false}
                width={44}
                padding={{ top: 8, bottom: 8 }}
                tick={{ fontSize: 16 }}
              />
              <Tooltip
                content={<TrendTooltip entries={entries} fmt={fmt} lang={lang} t={t} />}
                cursor={{ stroke: 'var(--ink-soft)', strokeDasharray: '3 3' }}
              />
              <Line
                dataKey="trend"
                name={t.chart.trend}
                type="monotone"
                stroke="var(--solid-dark)"
                strokeWidth={3}
                strokeLinecap="round"
                dot={false}
                activeDot={false}
                connectNulls
              />
              <Line
                dataKey="mood"
                name={t.chart.daily}
                stroke="var(--ink-soft)"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                connectNulls
                dot={<MoodDot />}
                activeDot={<MoodDot active />}
              />
            </LineChart>
          </div>
          <p className="md-chart__summary" aria-live="polite">
            {trendSentence(data, fmt, t)}
          </p>
          <p className="md-muted md-chart__note">{t.chart.help}</p>
        </>
      )}
    </section>
  )
}

export default TrendChart

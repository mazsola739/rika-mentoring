import { useMemo, useState } from 'react'
import AppFrame from '@shared/ui/AppFrame.jsx'
import { useLang, useText } from '@shared/i18n.js'
import useLocalStorage from './useLocalStorage.js'
import useClock from './useClock.js'
import useReminder from './useReminder.js'
import { createSampleEntries } from './sampleEntries.js'
import { firstDayOfWeek, monthDays, monthOf, toISODate } from './dates.js'
import { entriesOn } from './stats.js'
import { makeFormatters } from './format.js'
import { TEXT } from './text.js'
import StatsRow from './StatsRow.jsx'
import DayPanel from './DayPanel.jsx'
import Calendar from './Calendar.jsx'
import MoodLegend from './MoodLegend.jsx'
import TrendChart from './TrendChart.jsx'
import WeeklySummary from './WeeklySummary.jsx'
import Correlations from './Correlations.jsx'
import ReminderSettings from './ReminderSettings.jsx'
import ReminderBanner from './ReminderBanner.jsx'
import './app.css'

const MoodTracker = () => {
  const t = useText(TEXT)
  const lang = useLang()
  const fmt = useMemo(() => makeFormatters(lang), [lang])
  const firstDay = firstDayOfWeek(fmt.locale)
  const now = useClock()
  const today = toISODate(now)

  // Entries are an object keyed by date:
  // { '2026-11-21': { mood: 4, note: '…', sleep: 7.5, exercise: true, updatedAt: '…' } }
  const [entries, setEntries] = useLocalStorage('rika:mood-tracker:entries', createSampleEntries)
  const [selected, setSelected] = useState(today)
  const [view, setView] = useState(() => monthOf(today)) // the month the calendar and the chart show

  // Selecting a day also turns the calendar to its month.
  const select = (iso) => {
    setSelected(iso)
    setView(monthOf(iso))
  }

  // From the reminder: open today's form and move the focus there once React has drawn it.
  const openToday = () => {
    select(today)
    requestAnimationFrame(() => document.getElementById('md-day-title')?.focus())
  }

  const reminder = useReminder({
    now,
    today,
    loggedToday: Boolean(entries[today]),
    message: t.reminder.notification,
    onOpen: openToday,
  })

  const saveEntry = (date, entry) => setEntries((all) => ({ ...all, [date]: entry }))
  const deleteEntry = (date) =>
    setEntries((all) => {
      const { [date]: _removed, ...rest } = all
      return rest
    })

  const clearAll = () => {
    if (window.confirm(t.confirmClear)) setEntries({})
  }

  const loadSample = () => {
    if (!Object.keys(entries).length || window.confirm(t.confirmSample)) setEntries(createSampleEntries(today))
  }

  const days = monthDays(view)
  const monthEntries = entriesOn(entries, days)
  const elapsedDays = days.filter((iso) => iso <= today).length

  return (
    <div className="md">
      {reminder.banner && (
        <ReminderBanner
          t={t}
          onLog={() => {
            reminder.closeBanner()
            openToday()
          }}
          onClose={reminder.closeBanner}
        />
      )}

      <StatsRow entries={entries} monthEntries={monthEntries} elapsedDays={elapsedDays} today={today} fmt={fmt} t={t} />

      <div className="md-columns">
        <DayPanel
          key={selected}
          date={selected}
          entry={entries[selected]}
          isToday={selected === today}
          fmt={fmt}
          lang={lang}
          t={t}
          onSave={saveEntry}
          onDelete={deleteEntry}
          onToday={() => select(today)}
        />
        <div className="md-stack">
          <Calendar
            view={view}
            onView={setView}
            selected={selected}
            onSelect={select}
            entries={entries}
            today={today}
            firstDay={firstDay}
            fmt={fmt}
            t={t}
          />
          <MoodLegend monthEntries={monthEntries} t={t} />
        </div>
      </div>

      <TrendChart view={view} entries={entries} today={today} fmt={fmt} lang={lang} t={t} onSelect={select} />

      <div className="md-columns md-columns--even">
        <WeeklySummary entries={entries} today={today} firstDay={firstDay} fmt={fmt} t={t} onSelect={select} />
        <Correlations entries={entries} fmt={fmt} t={t} />
      </div>

      <ReminderSettings reminder={reminder} t={t} />

      <footer className="md-foot">
        <span>{t.savedNote}</span>
        <span className="md-row">
          <button type="button" className="md-link" onClick={loadSample}>
            {t.sample}
          </button>
          <button
            type="button"
            className="md-link md-link--danger"
            onClick={clearAll}
            disabled={!Object.keys(entries).length}
          >
            {t.clear}
          </button>
        </span>
      </footer>
    </div>
  )
}

const App = () => {
  return (
    <AppFrame slug="mood-tracker">
      <MoodTracker />
    </AppFrame>
  )
}

export default App

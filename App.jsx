import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import './app.css'
import DayEditor from './components/DayEditor.jsx'
import Insights from './components/Insights.jsx'
import MonthCalendar from './components/MonthCalendar.jsx'
import { todayKey } from './calendar.js'
import { makeSample } from './sample.js'
import { TEXT } from './text.js'
import { useLocalStorage } from './useLocalStorage.js'

const App = () => {
  const t = useText(TEXT)
  const [entries, setEntries] = useLocalStorage('moods', {})
  const [selected, setSelected] = useState(todayKey())
  const now = new Date()
  const [month, setMonth] = useState({ year: now.getFullYear(), index: now.getMonth() })

  const moveMonth = (step) => {
    const next = new Date(month.year, month.index + step, 1)
    setMonth({ year: next.getFullYear(), index: next.getMonth() })
  }

  return (
    <main className="mood">
      <h1 className="mood__title">{t.title}</h1>
      <DayEditor date={selected} entry={entries[selected]} onChange={(entry) => setEntries({ ...entries, [selected]: entry })} />
      <MonthCalendar entries={entries} month={month} selected={selected} onSelect={setSelected} onMove={moveMonth} />
      <Insights entries={entries} />
      <div className="mood__tools">
        <button type="button" className="mood__button mood__button--ghost" onClick={() => setEntries({ ...makeSample(), ...entries })}>
          {t.sample}
        </button>
        <button type="button" className="mood__button mood__button--ghost" onClick={() => setEntries({})}>
          {t.clear}
        </button>
      </div>
    </main>
  )
}

export default App

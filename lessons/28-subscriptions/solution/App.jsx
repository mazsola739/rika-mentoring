import { useEffect, useState } from 'react'
import { useLang, useText } from '@shared/i18n.js'
import './app.css'
import Logo from './components/Logo.jsx'
import SpendingChart from './components/SpendingChart.jsx'
import SubForm from './components/SubForm.jsx'
import { daysUntil, nextRenewal } from './dates.js'
import { money } from './money.js'
import { sampleSubscriptions } from './sample.js'
import { TEXT } from './text.js'
import { useLocalStorage } from './useLocalStorage.js'

const monthly = (sub) => (sub.cycle === 'year' ? sub.price / 12 : sub.price)

const App = () => {
  const t = useText(TEXT)
  const lang = useLang()
  const [subs, setSubs] = useLocalStorage('subs', [])
  const [view, setView] = useState('month')
  const [remind, setRemind] = useState(false)
  const [unsupported, setUnsupported] = useState(false)

  const rows = subs
    .map((sub) => {
      const next = nextRenewal(sub.start, sub.cycle)
      return { ...sub, next, days: daysUntil(next) }
    })
    .sort((a, b) => a.next - b.next)
  const soon = rows.filter((row) => row.days <= 3)
  const total = subs.reduce((sum, sub) => sum + monthly(sub), 0) * (view === 'year' ? 12 : 1)
  const expensive = [...subs].sort((a, b) => monthly(b) - monthly(a)).slice(0, 2)
  const shown = (sub) => (view === 'year' ? monthly(sub) * 12 : monthly(sub))
  const dateFormat = new Intl.DateTimeFormat(lang === 'hu' ? 'hu-HU' : 'en-GB', { day: 'numeric', month: 'short' })

  const addSub = (sub) => setSubs([...subs, { id: crypto.randomUUID(), ...sub }])
  const addExamples = () => setSubs([...subs, ...sampleSubscriptions.map((sub) => ({ id: crypto.randomUUID(), ...sub }))])

  const askForReminders = async () => {
    if (!('Notification' in window)) return setUnsupported(true)
    if ((await Notification.requestPermission()) === 'granted') setRemind(true)
  }

  useEffect(() => {
    if (!remind) return
    const text = soon.map((row) => t.notifyText(row.name, row.days)).join('\n')
    if (text) new Notification(t.soonTitle, { body: text })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remind])

  return (
    <main className="subs">
      <h1 className="subs__title">{t.title}</h1>

      <section className="subs__summary">
        <span className="subs__summary-label">{view === 'year' ? t.totalYear : t.totalMonth}</span>
        <span className="subs__summary-value">{money(total)}</span>
      </section>

      <div className="subs__toggle" role="group">
        {['month', 'year'].map((name) => (
          <button
            key={name}
            type="button"
            className={view === name ? 'subs__choice is-active' : 'subs__choice'}
            aria-pressed={view === name}
            onClick={() => setView(name)}
          >
            {t[name]}
          </button>
        ))}
      </div>

      {soon.length > 0 && (
        <p className="subs__banner">
          <strong>{t.soonTitle}:</strong> {soon.map((row) => `${row.name} (${t.renews(dateFormat.format(row.next), row.days)})`).join(', ')}
        </p>
      )}

      <SubForm onAdd={addSub} />

      {rows.length === 0 ? (
        <p className="subs__empty">{t.empty}</p>
      ) : (
        <ul className="subs__list">
          {rows.map((row) => (
            <li key={row.id} className="subs__item">
              <Logo name={row.name} />
              <span className="subs__info">
                <strong>{row.name}</strong>
                <span className={row.days <= 3 ? 'subs__meta subs__soon' : 'subs__meta'}>
                  {t.categories[row.category]} · {t.renews(dateFormat.format(row.next), row.days)}
                </span>
              </span>
              <span className="subs__price">
                {money(shown(row))} <span className="subs__meta">{view === 'year' ? t.perYear : t.perMonth}</span>
              </span>
              <button type="button" className="subs__icon" aria-label={`${t.remove}: ${row.name}`} onClick={() => setSubs(subs.filter((sub) => sub.id !== row.id))}>
                ×
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="subs__tools">
        <button type="button" className="subs__button subs__button--ghost" onClick={addExamples}>
          {t.examples}
        </button>
        <button type="button" className="subs__button subs__button--ghost" onClick={askForReminders} disabled={remind}>
          {remind ? t.reminding : t.remind}
        </button>
      </div>
      {unsupported && <p className="subs__empty">{t.unsupported}</p>}

      {subs.length > 0 && <SpendingChart subs={subs} monthly={monthly} />}

      {expensive.length > 1 && (
        <section className="subs__card">
          <h2 className="subs__heading">{t.cancelTitle}</h2>
          <ul className="subs__tips">
            {expensive.map((sub) => (
              <li key={sub.id}>{t.cancelHint(sub.name, money(monthly(sub) * 12))}</li>
            ))}
          </ul>
        </section>
      )}
    </main>
  )
}

export default App

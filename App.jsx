import { useEffect, useReducer, useState } from 'react'
import { useText } from '@shared/i18n.js'
import './app.css'
import EntryForm from './components/EntryForm.jsx'
import MonthChart from './components/MonthChart.jsx'
import { download, toCsv } from './csv.js'
import { money } from './money.js'
import { sampleEntries } from './sample.js'
import { initialWallet, walletReducer } from './walletReducer.js'
import { TEXT } from './text.js'

const load = () => JSON.parse(localStorage.getItem('wallet') ?? 'null') ?? initialWallet

const App = () => {
  const t = useText(TEXT)
  const [wallet, dispatch] = useReducer(walletReducer, null, load)
  const [filter, setFilter] = useState('all')
  const { entries, goal } = wallet

  useEffect(() => {
    localStorage.setItem('wallet', JSON.stringify(wallet))
  }, [wallet])

  const balance = entries.reduce((sum, entry) => (entry.type === 'in' ? sum + entry.amount : sum - entry.amount), 0)
  const percent = goal > 0 ? Math.min(100, Math.max(0, Math.round((balance / goal) * 100))) : 0
  const visible = filter === 'all' ? entries : entries.filter((entry) => entry.category === filter)

  return (
    <main className="wallet">
      <h1 className="wallet__title">{t.title}</h1>

      <section className="wallet__balance">
        <span className="wallet__balance-label">{t.balance}</span>
        <span className={balance < 0 ? 'wallet__balance-value is-negative' : 'wallet__balance-value'}>{money(balance)}</span>
      </section>

      <section className="wallet__card wallet__goal">
        <div className="wallet__goal-head">
          <span>{t.goal}</span>
          <input
            className="wallet__input wallet__goal-input"
            type="number"
            min="1"
            value={goal}
            onChange={(event) => dispatch({ type: 'setGoal', goal: Number(event.target.value) })}
            aria-label={t.goal}
          />
        </div>
        <div className="wallet__bar">
          <div className="wallet__bar-fill" style={{ width: `${percent}%` }} />
        </div>
        <span className="wallet__category">{t.goalPercent(percent)}</span>
      </section>

      <EntryForm onAdd={(entry) => dispatch({ type: 'add', entry })} />

      <div className="wallet__filters" role="group" aria-label={t.all}>
        {['all', ...Object.keys(t.categories)].map((name) => (
          <button
            key={name}
            type="button"
            className={filter === name ? 'wallet__choice is-active' : 'wallet__choice'}
            aria-pressed={filter === name}
            onClick={() => setFilter(name)}
          >
            {name === 'all' ? t.all : t.categories[name]}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="wallet__empty">{entries.length === 0 ? t.empty : t.emptyFilter}</p>
      ) : (
        <ul className="wallet__list">
          {visible.map((entry) => (
            <li key={entry.id} className="wallet__item">
              <span className="wallet__note">
                {entry.note || t.categories[entry.category]}
                <br />
                <span className="wallet__category">
                  {t.categories[entry.category]} · {entry.date.slice(0, 10)}
                </span>
              </span>
              <span className={entry.type === 'out' ? 'wallet__amount is-out' : 'wallet__amount'}>
                {entry.type === 'out' ? '−' : '+'}
                {money(entry.amount)}
              </span>
              <button type="button" className="wallet__icon" aria-label={`${t.remove}: ${entry.note}`} onClick={() => dispatch({ type: 'remove', id: entry.id })}>
                ×
              </button>
            </li>
          ))}
        </ul>
      )}

      {entries.length > 0 && <MonthChart entries={entries} />}

      <div className="wallet__tools">
        <button type="button" className="wallet__button wallet__button--ghost" onClick={() => dispatch({ type: 'addMany', entries: sampleEntries })}>
          {t.sample}
        </button>
        <button type="button" className="wallet__button wallet__button--ghost" onClick={() => download('piggy-bank.csv', toCsv(entries))}>
          {t.csv}
        </button>
      </div>
    </main>
  )
}

export default App

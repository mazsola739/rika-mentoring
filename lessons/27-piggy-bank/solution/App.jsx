import { useState } from 'react'
import AppFrame from '@shared/ui/AppFrame.jsx'
import { useText } from '@shared/i18n.js'
import useWallet from './useWallet.js'
import { balanceOf, inWallet } from './totals.js'
import { monthKeyOf, todayISO } from './dates.js'
import WalletBar from './WalletBar.jsx'
import BalanceCard from './BalanceCard.jsx'
import TransactionForm from './TransactionForm.jsx'
import GoalCard from './GoalCard.jsx'
import MonthlyChart from './MonthlyChart.jsx'
import CategoryChart from './CategoryChart.jsx'
import TransactionList from './TransactionList.jsx'
import RecurringList from './RecurringList.jsx'
import WalletOverview from './WalletOverview.jsx'
import { TEXT } from './text.js'
import './app.css'

const PiggyBank = () => {
  const t = useText(TEXT)
  // One reducer owns all the data; components only describe *what happened* with dispatch.
  const [state, dispatch] = useWallet()
  // The month shown in the category chart; a click on the bar chart changes it too.
  const [reportMonth, setReportMonth] = useState(() => monthKeyOf(todayISO()))

  // Everything below is derived from the state on each render.
  const wallet = state.wallets.find((w) => w.id === state.activeWalletId) ?? state.wallets[0]
  const transactions = inWallet(state.transactions, wallet.id)
  const recurring = inWallet(state.recurring, wallet.id)
  const balance = balanceOf(transactions)

  const loadSample = () => {
    if (window.confirm(t.settings.confirmSample)) dispatch({ type: 'sampleLoaded', today: todayISO() })
  }

  const startOver = () => {
    if (window.confirm(t.settings.confirmReset)) dispatch({ type: 'reset' })
  }

  return (
    <div className="pb">
      <WalletBar wallets={state.wallets} activeId={wallet.id} dispatch={dispatch} />

      <BalanceCard wallet={wallet} balance={balance} transactions={transactions} />

      {/* key={wallet.id}: a new wallet gets a fresh form, goal editor and list filters */}
      <div className="pb-columns">
        <TransactionForm key={`form-${wallet.id}`} wallet={wallet} balance={balance} dispatch={dispatch} />
        <GoalCard key={`goal-${wallet.id}`} wallet={wallet} balance={balance} dispatch={dispatch} />
      </div>

      <MonthlyChart transactions={transactions} currency={wallet.currency} selectedMonth={reportMonth} onSelectMonth={setReportMonth} />
      <CategoryChart transactions={transactions} currency={wallet.currency} month={reportMonth} onMonthChange={setReportMonth} />

      <TransactionList key={`list-${wallet.id}`} wallet={wallet} transactions={transactions} dispatch={dispatch} />
      <RecurringList rules={recurring} currency={wallet.currency} dispatch={dispatch} />

      <WalletOverview
        wallets={state.wallets}
        transactions={state.transactions}
        totalCurrency={state.totalCurrency}
        dispatch={dispatch}
      />

      <footer className="pb-foot">
        <span>{t.saved}</span>
        <span className="pb-row">
          <button type="button" className="pb-link" onClick={loadSample}>
            {t.settings.sample}
          </button>
          <button type="button" className="pb-link pb-link--danger" onClick={startOver}>
            {t.settings.reset}
          </button>
        </span>
      </footer>
    </div>
  )
}

const App = () => (
  <AppFrame slug="piggy-bank">
    <PiggyBank />
  </AppFrame>
)

export default App

import { useCallback, useEffect, useMemo, useState } from 'react'
import AppFrame from '@shared/ui/AppFrame.jsx'
import { useLang, useText } from '@shared/i18n.js'
import { useLocalStorage } from './useLocalStorage.js'
import { useToday } from './useToday.js'
import { useRates } from './useRates.js'
import { useReminders } from './useReminders.js'
import { createSamples } from './sampleData.js'
import { daysBetween, fromISODate, nextRenewal } from './dates.js'
import { costPer, moneyFormatter } from './money.js'
import { convert } from './rates.js'
import { monthlySpending } from './spending.js'
import { suggestCancellations } from './cancelRules.js'
import ReminderBanner from './ReminderBanner.jsx'
import Totals from './Totals.jsx'
import SubscriptionList from './SubscriptionList.jsx'
import SubscriptionForm from './SubscriptionForm.jsx'
import RemindersPanel from './RemindersPanel.jsx'
import SpendingChart from './SpendingChart.jsx'
import CancelSuggestions from './CancelSuggestions.jsx'
import StatusMessage from './StatusMessage.jsx'
import { TEXT } from './text.js'
import './app.css'

const SubscriptionTracker = () => {
  const t = useText(TEXT)
  const lang = useLang()
  const today = useToday()
  const rates = useRates()

  // Saved in this browser (localStorage).
  const [subs, setSubs] = useLocalStorage('rika:subscriptions:list', createSamples)
  const [view, setView] = useLocalStorage('rika:subscriptions:view', 'monthly')
  const [currency, setCurrency] = useLocalStorage('rika:subscriptions:currency', () => (lang === 'hu' ? 'HUF' : 'EUR'))
  const [remindDays, setRemindDays] = useLocalStorage('rika:subscriptions:remind-days', 3)
  const [kept, setKept] = useLocalStorage('rika:subscriptions:kept', [])
  const [bannerHiddenOn, setBannerHiddenOn] = useLocalStorage('rika:subscriptions:banner-hidden', null)

  // Only for this visit.
  const [editingId, setEditingId] = useState(null)
  const [message, setMessage] = useState(null) // { kind: 'added' | 'saved' | 'removed', sub }

  const money = useMemo(() => moneyFormatter(lang), [lang])
  const dateFormat = new Intl.DateTimeFormat(lang === 'hu' ? 'hu-HU' : 'en-GB', { year: 'numeric', month: 'short', day: 'numeric' })
  const date = (iso) => dateFormat.format(fromISODate(iso))

  // Any price in the currency the totals are shown in, with the current exchange rates.
  const toDisplay = useCallback((amount, from) => convert(amount, from, currency, rates.table), [currency, rates.table])

  // Derived data: the next renewal, the days left and the costs in one currency are computed, never stored.
  const enriched = useMemo(
    () =>
      subs.map((s) => {
        const next = nextRenewal(s.startDate, s.cycle, today)
        return {
          ...s,
          next,
          days: daysBetween(today, next),
          monthly: toDisplay(costPer('monthly', s), s.currency),
          yearly: toDisplay(costPer('yearly', s), s.currency),
        }
      }),
    [subs, today, toDisplay],
  )

  // Renewals within the reminder window, with the texts of their notifications.
  const upcoming = useMemo(
    () =>
      enriched
        .filter((s) => s.days <= remindDays)
        .sort((a, b) => a.days - b.days)
        .map((s) => {
          const badge = t.badge(s.days)
          return {
            id: s.id,
            name: s.name,
            nextDate: s.next,
            badge,
            title: t.reminders.notifyTitle(s.name),
            body: t.reminders.notifyBody(badge, money(s.amount, s.currency)),
          }
        }),
    [enriched, remindDays, t, money],
  )
  const reminders = useReminders(upcoming)

  const months = useMemo(() => monthlySpending(subs, today, toDisplay), [subs, today, toDisplay])
  const suggestions = useMemo(() => suggestCancellations(enriched), [enriched])

  const save = (sub) => {
    const exists = subs.some((s) => s.id === sub.id)
    setSubs((list) => (exists ? list.map((s) => (s.id === sub.id ? sub : s)) : [...list, sub]))
    setMessage({ kind: exists ? 'saved' : 'added', sub })
    setEditingId(null)
  }

  const remove = (sub) => {
    // Keep the stored version (without the computed fields), so Undo can put it back as it was.
    const original = subs.find((s) => s.id === sub.id)
    setSubs((list) => list.filter((s) => s.id !== sub.id))
    if (editingId === sub.id) setEditingId(null)
    setMessage({ kind: 'removed', sub: original })
  }

  const undo = () => {
    setSubs((list) => [...list, message.sub])
    setMessage(null)
  }

  // Status messages disappear after a while; the cleanup cancels the timer when a new one comes.
  useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => setMessage(null), 8000)
    return () => clearTimeout(timer)
  }, [message])

  const messageText =
    message &&
    (message.kind === 'removed'
      ? t.list.removed(message.sub.name)
      : message.kind === 'saved'
        ? t.form.saved(message.sub.name)
        : t.form.added(message.sub.name))

  const editing = enriched.find((s) => s.id === editingId) ?? null

  return (
    <div className="sb">
      {reminders.fallback && upcoming.length > 0 && bannerHiddenOn !== today && (
        <ReminderBanner upcoming={upcoming} onHide={() => setBannerHiddenOn(today)} t={t} />
      )}

      <Totals
        subs={enriched}
        view={view}
        onView={setView}
        currency={currency}
        onCurrency={setCurrency}
        toDisplay={toDisplay}
        rates={rates}
        money={money}
        date={date}
        lang={lang}
        t={t}
      />

      <SubscriptionList
        subs={enriched}
        view={view}
        money={money}
        date={date}
        onEdit={setEditingId}
        onRemove={remove}
        onReset={() => setSubs(createSamples(today))}
        t={t}
      />

      <div className="sb-columns">
        {/* key: switching between "add" and "edit X" remounts the form with fresh state. */}
        <SubscriptionForm
          key={editing?.id ?? 'new'}
          initial={editing}
          defaultCurrency={lang === 'hu' ? 'HUF' : 'EUR'}
          onSave={save}
          onCancel={() => setEditingId(null)}
          t={t}
        />
        <RemindersPanel upcoming={upcoming} reminders={reminders} remindDays={remindDays} onRemindDays={setRemindDays} t={t} />
      </div>

      <SpendingChart months={months} currency={currency} money={money} lang={lang} t={t} />

      <CancelSuggestions
        suggestions={suggestions}
        kept={kept}
        onKeep={(id) => setKept((list) => [...list, id])}
        onShowKept={() => setKept([])}
        onCancelled={remove}
        money={money}
        currency={currency}
        date={date}
        t={t}
      />

      <p className="sb-foot">{t.saved}</p>

      <StatusMessage text={messageText} onUndo={message?.kind === 'removed' ? undo : null} undoLabel={t.list.undo} />
    </div>
  )
}

const App = () => {
  return (
    <AppFrame slug="subscriptions">
      <SubscriptionTracker />
    </AppFrame>
  )
}

export default App

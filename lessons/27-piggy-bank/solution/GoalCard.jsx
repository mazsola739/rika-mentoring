import { useState } from 'react'
import { useLang, useText } from '@shared/i18n.js'
import { decimalsOf } from './currencies.js'
import { centsToInput, parseAmount } from './money.js'
import useFormatters from './useFormatters.js'
import { TEXT, tx } from './text.js'

const GoalForm = ({ goal, currency, onSave, onCancel }) => {
  const t = useText(TEXT)
  const lang = useLang()
  const decimals = decimalsOf(currency)
  const [name, setName] = useState(() => tx(goal?.name, lang))
  const [target, setTarget] = useState(() => (goal ? centsToInput(goal.target, decimals, lang) : ''))
  const [submitted, setSubmitted] = useState(false)

  const cents = parseAmount(target, decimals)
  const errors = {
    name: name.trim() ? undefined : t.goal.errors.name,
    target: Number.isNaN(cents) || cents <= 0 ? t.goal.errors.target : undefined,
  }

  const submit = (e) => {
    e.preventDefault()
    setSubmitted(true)
    if (errors.name || errors.target) {
      e.currentTarget.elements[errors.name ? 'goalName' : 'goalTarget']?.focus()
      return
    }
    onSave({ name: name.trim(), target: cents })
  }

  return (
    <form className="pb-goal__form" onSubmit={submit} noValidate>
      <label className="field">
        <span>{t.goal.name}</span>
        <input
          className="input"
          name="goalName"
          maxLength={40}
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-invalid={submitted && Boolean(errors.name)}
          aria-describedby={submitted && errors.name ? 'pb-err-goal-name' : undefined}
        />
        {submitted && errors.name && (
          <small id="pb-err-goal-name" className="pb-error">
            {errors.name}
          </small>
        )}
      </label>
      <label className="field">
        <span>{t.goal.target}</span>
        <span className="pb-amount">
          <input
            className="input"
            name="goalTarget"
            inputMode={decimals ? 'decimal' : 'numeric'}
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            aria-invalid={submitted && Boolean(errors.target)}
            aria-describedby={submitted && errors.target ? 'pb-err-goal-target' : undefined}
          />
          <span className="pb-amount__unit">{currency}</span>
        </span>
        {submitted && errors.target && (
          <small id="pb-err-goal-target" className="pb-error">
            {errors.target}
          </small>
        )}
      </label>
      <div className="pb-row">
        <button type="submit" className="btn">
          {t.goal.save}
        </button>
        <button type="button" className="btn btn--ghost" onClick={onCancel}>
          {t.goal.cancel}
        </button>
      </div>
    </form>
  )
}

// The progress bar is derived data: balance ÷ target, nothing extra is stored.
const GoalProgress = ({ goal, balance, currency }) => {
  const t = useText(TEXT)
  const lang = useLang()
  const fmt = useFormatters()
  const saved = Math.max(0, balance)
  const ratio = Math.min(1, saved / goal.target)
  const reached = saved >= goal.target
  const progressText = t.goal.progress(fmt.money(saved, currency), fmt.money(goal.target, currency))

  return (
    <>
      <p className="pb-goal__name">{tx(goal.name, lang)}</p>
      <div
        className="pb-progress"
        role="progressbar"
        aria-label={t.goal.title}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(ratio * 100)}
        aria-valuetext={`${fmt.percent(ratio)}, ${progressText}`}
      >
        <span style={{ width: `${ratio * 100}%` }} />
      </div>
      <p className="pb-goal__numbers">
        <strong>{fmt.percent(ratio)}</strong>
        <span>{progressText}</span>
      </p>
      <p className={reached ? 'pb-goal__reached' : 'pb-muted'} aria-live="polite">
        {reached ? t.goal.reached : t.goal.toGo(fmt.money(goal.target - saved, currency))}
      </p>
    </>
  )
}

const GoalCard = ({ wallet, balance, dispatch }) => {
  const t = useText(TEXT)
  const [editing, setEditing] = useState(false)
  const { goal, currency } = wallet

  let content
  if (editing) {
    content = (
      <GoalForm
        goal={goal}
        currency={currency}
        onCancel={() => setEditing(false)}
        onSave={(next) => {
          dispatch({ type: 'goalSet', walletId: wallet.id, goal: next })
          setEditing(false)
        }}
      />
    )
  } else if (!goal) {
    content = (
      <>
        <p className="pb-muted">{t.goal.none}</p>
        <button type="button" className="btn btn--ghost" onClick={() => setEditing(true)}>
          {t.goal.set}
        </button>
      </>
    )
  } else {
    content = (
      <>
        <GoalProgress goal={goal} balance={balance} currency={currency} />
        <div className="pb-row">
          <button type="button" className="btn btn--ghost" onClick={() => setEditing(true)}>
            {t.goal.edit}
          </button>
          <button type="button" className="pb-link" onClick={() => dispatch({ type: 'goalCleared', walletId: wallet.id })}>
            {t.goal.remove}
          </button>
        </div>
      </>
    )
  }

  return (
    <section className="pb-card pb-goal" aria-labelledby="pb-goal-title">
      <h3 id="pb-goal-title">{t.goal.title}</h3>
      {content}
    </section>
  )
}

export default GoalCard

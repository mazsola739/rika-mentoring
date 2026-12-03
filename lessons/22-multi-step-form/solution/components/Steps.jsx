import { useText } from '@shared/i18n.js'
import { PLANS } from '../schema.js'
import { TEXT } from '../text.js'

// Each step shows its own fields. `register` connects a field to the form, `errors` holds the messages.
export function AboutStep({ register, errors }) {
  const t = useText(TEXT)
  return (
    <fieldset className="steps__fields">
      <label className="steps__field">
        {t.name}
        <input className="steps__input" autoComplete="name" {...register('name')} />
        <span className="steps__error">{errors.name?.message}</span>
      </label>
      <label className="steps__field">
        {t.email}
        <input className="steps__input" type="email" autoComplete="email" {...register('email')} />
        <span className="steps__error">{errors.email?.message}</span>
      </label>
    </fieldset>
  )
}

export function PlanStep({ register, errors, plan }) {
  const t = useText(TEXT)
  return (
    <fieldset className="steps__fields">
      <legend className="steps__field">{t.plan}</legend>
      <div className="steps__plans">
        {PLANS.map((name) => (
          <label key={name} className="steps__plan">
            <input type="radio" value={name} {...register('plan')} />
            {t.plans[name]}
          </label>
        ))}
      </div>
      {plan !== 'basic' && (
        <label className="steps__field">
          {t.guests}
          <input className="steps__input" type="number" {...register('guests', { valueAsNumber: true })} />
          <span className="steps__error">{errors.guests?.message}</span>
        </label>
      )}
    </fieldset>
  )
}

export function FinishStep({ register, errors }) {
  const t = useText(TEXT)
  return (
    <fieldset className="steps__fields">
      <label className="steps__field">
        {t.notes}
        <textarea className="steps__input" rows={3} {...register('notes')} />
        <span className="steps__error">{errors.notes?.message}</span>
      </label>
      <label className="steps__check">
        <input type="checkbox" {...register('agree')} />
        {t.agree}
      </label>
      <span className="steps__error">{errors.agree?.message}</span>
    </fieldset>
  )
}

export function Summary({ values }) {
  const t = useText(TEXT)
  const shown = { ...values, plan: t.plans[values.plan], guests: values.plan === 'basic' ? '-' : values.guests, notes: values.notes || '-' }
  return (
    <dl className="steps__summary">
      {Object.keys(t.summary).map((key) => (
        <div key={key} style={{ display: 'contents' }}>
          <dt>{t.summary[key]}</dt>
          <dd>{shown[key]}</dd>
        </div>
      ))}
    </dl>
  )
}

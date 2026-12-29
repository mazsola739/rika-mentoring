import { useEffect, useMemo, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { fakeFetch } from '@shared/fake-server/fakeApi.js'
import { useText } from '@shared/i18n.js'
import './app.css'
import { AboutStep, FinishStep, PlanStep, Summary } from './components/Steps.jsx'
import { DEFAULTS, STEP_FIELDS, makeSchema } from './schema.js'
import { useLocalStorage } from './useLocalStorage.js'
import { TEXT } from './text.js'

function App() {
  const t = useText(TEXT)
  const schema = useMemo(() => makeSchema(t.errors), [t])
  const [draft, setDraft] = useLocalStorage('signup-draft', DEFAULTS)
  const [step, setStep] = useState(0)
  const [done, setDone] = useState(null)
  const [sendError, setSendError] = useState('')
  const {
    register,
    handleSubmit,
    trigger,
    watch,
    getValues,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: draft, mode: 'onTouched' })

  // A draft: every change of the form is saved, so a refresh does not lose it.
  useEffect(() => {
    const subscription = watch((values) => setDraft(values))
    return () => subscription.unsubscribe()
  }, [watch, setDraft])

  // "Next" checks only the fields of the current step.
  const next = async () => {
    if (await trigger(STEP_FIELDS[step])) setStep(step + 1)
  }

  const send = handleSubmit(async (values) => {
    setSendError('')
    try {
      const res = await fakeFetch('/api/signups', { method: 'POST', body: JSON.stringify(values) })
      const body = await res.json()
      if (!res.ok) throw new Error(body.message)
      setDone(body.id.slice(0, 8))
      setDraft(DEFAULTS)
    } catch (error) {
      setSendError(error.message)
    }
  })

  const startOver = () => {
    reset(DEFAULTS)
    setDone(null)
    setStep(0)
  }

  const last = step === 3

  return (
    <main className="steps">
      <h1 className="steps__title">{t.title}</h1>
      <form className="steps__card" onSubmit={send} noValidate>
        <ol className="steps__progress" aria-label={t.title}>
          {t.steps.map((label, i) => (
            <li key={label} className={i === step ? 'is-current' : i < step || done ? 'is-done' : ''} aria-current={i === step ? 'step' : undefined}>
              {label}
            </li>
          ))}
        </ol>

        {done ? (
          <>
            <p className="steps__done">{t.done(done)}</p>
            <button type="button" className="steps__button" onClick={startOver}>
              {t.again}
            </button>
          </>
        ) : (
          <>
            {step === 0 && <AboutStep register={register} errors={errors} />}
            {step === 1 && <PlanStep register={register} errors={errors} plan={watch('plan')} />}
            {step === 2 && <FinishStep register={register} errors={errors} />}
            {last && <Summary values={getValues()} />}
            {sendError && <p className="steps__error">{t.failed(sendError)}</p>}

            <div className="steps__nav">
              <button type="button" className="steps__button steps__button--ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>
                {t.back}
              </button>
              {last ? (
                <button type="submit" className="steps__button" disabled={isSubmitting}>
                  {isSubmitting ? t.sending : t.send}
                </button>
              ) : (
                <button type="button" className="steps__button" onClick={next}>
                  {t.next}
                </button>
              )}
            </div>
          </>
        )}
      </form>
    </main>
  )
}

export default App

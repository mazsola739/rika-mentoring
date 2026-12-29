# What we build

A **multi-step form**: instead of one long page of fields, a short signup is cut into steps (about you, your plan, finishing), with
Back and Next buttons, a progress indicator and a summary at the end, before sending. Long forms scare people, and short steps do not, so
it is a very common pattern. For a developer, the lesson is where the data **lives**, how to **check** it step by step, and how two libraries,
React Hook Form and Zod, do most of that work for you.

The form signs people up for an imaginary club. At the end it sends the data to the course's pretend server (`/api/signups`).

:::levels
- Three steps with Back / Next buttons, all the answers in one place, and a summary at the end. | about 2 hours
- Checking each step before you can go on, error messages, and a progress indicator. | about 2 hours
- The same form with React Hook Form and Zod, a field that appears only for some plans, a saved draft, and sending to the server. | about 2.5 hours
:::

**Helpful to know beforehand** (recommended, not required): controlled inputs, state, `useEffect` and `fetch`.

## Beginner level {level=1}

### Before you start

You can do this lesson on its own. If your computer is not set up yet, go through [the basics](../../../start.html) first. The starting project is on the lesson’s own branch; run this in your lessons folder:

```shell
git clone --single-branch -b 22-multi-step-form/start https://github.com/mazsola739/rika-mentoring.git multi-step-form
cd multi-step-form
git branch -m main
git remote remove origin
npm install
npm run dev
```

Open the `multi-step-form` folder in your editor. The starting point is already saved (the "Starting point" commit), so commit your work on top of it.

:::check Check
The page shows the title "Multi-Step Form". `src/App.css` is ready (classes `steps`, `steps__card`, `steps__progress`, …). The
exercise's `package.json` lists `react-hook-form`, `zod` and `@hookform/resolvers`; `npm install` has fetched them, we use them at the advanced level.
`src/fakeApi.js` (the pretend server) and `src/useLocalStorage.js` are there too.
:::

### All the answers in one place

The form has six answers: `name`, `email`, `plan`, `guests`, `notes` and `agree`. The user moves between steps, and an answer given in step 1 has to survive when step 1 is
not on the screen. So the answers cannot live **inside** a step: when a step is no longer shown, its state is gone. They live in the **parent**,
`App`, in one object, together with the number of the current step; the steps only get the values and a function to change one. (**State** is data a component remembers, made with `useState`; when it changes, React redraws. What a parent passes down to a child are its **props**.)

```jsx file=src/App.jsx mark=1-2,4-5,7-8,10-11,13-14
import { useState } from 'react'
import './App.css'

const EMPTY = { name: '', email: '', plan: 'basic', guests: 1, notes: '', agree: false }

function App() {
  const [step, setStep] = useState(0) // 0, 1, 2 are the fields, 3 is the summary
  const [data, setData] = useState(EMPTY)

  // Change one answer and keep all the others: { ...data, name: 'Ann' }.
  const update = (field, value) => setData({ ...data, [field]: value })

  return (
    <main className="steps">
      <h1 className="steps__title">Multi-Step Form</h1>
    </main>
  )
}

export default App
```

`[field]: value` is a **computed property**: the name of the property is not written out, it is the value of the variable `field`, so one function can change any answer.

### Three steps

Each step is a small component with its fields. They are **controlled**: the value comes from `data`, and a change goes up through `onChange`. First
`src/components/Steps.jsx` with the first two:

```jsx file=src/components/Steps.jsx
export function AboutStep({ data, onChange }) {
  return (
    <fieldset className="steps__fields">
      <label className="steps__field">
        Name
        <input className="steps__input" value={data.name} onChange={(event) => onChange('name', event.target.value)} />
      </label>
      <label className="steps__field">
        Email
        <input className="steps__input" type="email" value={data.email} onChange={(event) => onChange('email', event.target.value)} />
      </label>
    </fieldset>
  )
}

const PLANS = { basic: 'Basic: free', plus: 'Plus: monthly newsletter', pro: 'Pro: newsletter and invitations' }

export function PlanStep({ data, onChange }) {
  return (
    <fieldset className="steps__fields">
      <legend className="steps__field">Plan</legend>
      <div className="steps__plans">
        {Object.keys(PLANS).map((name) => (
          <label key={name} className="steps__plan">
            <input type="radio" name="plan" value={name} checked={data.plan === name} onChange={() => onChange('plan', name)} />
            {PLANS[name]}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
```

A `fieldset` groups related fields, and its `legend` names the group, which is the right markup for a set of radio buttons (a screen reader reads "Plan" before each
option). In the same file, the last step, with a textarea and a checkbox (whose controlled prop is `checked`, not `value`), and the summary:

```jsx file=src/components/Steps.jsx
export function FinishStep({ data, onChange }) {
  return (
    <fieldset className="steps__fields">
      <label className="steps__field">
        Notes (optional)
        <textarea className="steps__input" rows={3} value={data.notes} onChange={(event) => onChange('notes', event.target.value)} />
      </label>
      <label className="steps__check">
        <input type="checkbox" checked={data.agree} onChange={(event) => onChange('agree', event.target.checked)} />
        I accept the club rules
      </label>
    </fieldset>
  )
}

export function Summary({ data }) {
  return (
    <dl className="steps__summary">
      <dt>Name</dt>
      <dd>{data.name}</dd>
      <dt>Email</dt>
      <dd>{data.email}</dd>
      <dt>Plan</dt>
      <dd>{PLANS[data.plan]}</dd>
      <dt>Notes</dt>
      <dd>{data.notes || '-'}</dd>
    </dl>
  )
}
```

(The `guests` answer joins in at the advanced level.) A `dl` (definition list) is the right element for "label: value" pairs.

### Back, Next and Send

`App` chooses the step to show, and the buttons change the step number. On the last step, the button is "Send", and after sending, a thank-you:

```jsx file=src/App.jsx
import { AboutStep, FinishStep, PlanStep, Summary } from './components/Steps.jsx'

// …inside App, another state:
const [sent, setSent] = useState(false)

// …in the JSX, after the title:
<form className="steps__card" onSubmit={(event) => { event.preventDefault(); setSent(true) }}>
  {sent ? (
    <p className="steps__done">Thank you! We got your application.</p>
  ) : (
    <>
      {step === 0 && <AboutStep data={data} onChange={update} />}
      {step === 1 && <PlanStep data={data} onChange={update} />}
      {step === 2 && <FinishStep data={data} onChange={update} />}
      {step === 3 && <Summary data={data} />}
      <div className="steps__nav">
        <button type="button" className="steps__button steps__button--ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>
          Back
        </button>
        {step < 3 ? (
          <button key="next" type="button" className="steps__button" onClick={() => setStep(step + 1)}>Next</button>
        ) : (
          <button key="send" type="submit" className="steps__button">Send</button>
        )}
      </div>
    </>
  )}
</form>
```

Note the **types** of the buttons: Back and Next are `type="button"` (they only change the step), and only the last one is `type="submit"`. A button inside a form without a type
would send the form. The two `key`s stop React from reusing one button for both: without them the "Next" of step 3 would turn into "Send" during the click itself, and the summary would be skipped.

:::check Check
Fill in a name and email, click Next, choose a plan, Next, tick the box, Next: the summary shows everything. Click Back twice: the name and email are still in the fields (the answers live in `App`).
"Send" shows the thank-you. Commit the beginner level.
:::

:::mistake Common mistake
Giving each step its own `useState` for its fields. It works until you press Back: the step is **removed** from the page when you leave it, and its state with it. Whatever must
survive a step change belongs to a parent that stays.
:::

## Intermediate level {level=2}

### Checking a step

Right now an empty name goes all the way to the summary. Each step needs rules that are **checked before you can go on**. The rules are a plain function that gets the step and the
data and returns an object of problems (`{}` when all is well). Create `src/validate.js`:

```jsx file=src/validate.js
// The problems of one step, as { field: 'message' }. An empty object means: all is well.
export function validate(step, data) {
  const errors = {}
  if (step === 0) {
    if (data.name.trim().length < 2) errors.name = 'At least 2 characters are needed.'
    if (!/^\S+@\S+\.\S+$/.test(data.email)) errors.email = 'Enter a valid email address.'
  }
  if (step === 2 && !data.agree) errors.agree = 'You need to accept to continue.'
  if (step === 2 && data.notes.length > 200) errors.notes = 'At most 200 characters.'
  return errors
}
```

The email check is a rough [[regular expression]]: something, an `@`, something, a dot, something, without spaces. Real addresses are very diverse, so we only catch the typical slips.
In `App`, the "Next" button runs the check, keeps the problems in state, and goes on only when there are none; "Back" clears them:

```jsx file=src/App.jsx mark=1,3-4,6-11,13-15
import { validate } from './validate.js'

// …inside App:
const [errors, setErrors] = useState({})

const next = () => {
  const problems = validate(step, data)
  setErrors(problems)
  if (Object.keys(problems).length === 0) setStep(step + 1)
}
const back = () => {
  setErrors({})
  setStep(step - 1)
}

// …Back uses onClick={back}, Next uses onClick={next}, and the steps get the problems: <AboutStep … errors={errors} />
```

Each step shows the message under its field. For example, in `AboutStep`, after the name input: `{errors.name && <span className="steps__error">{errors.name}</span>}`, the same under the email, and
under the checkbox and the textarea in `FinishStep` (add `errors` to the props of the three steps).

:::check Check
Click Next with an empty name: red messages appear and you stay. Type one letter: same. Fix both and Next goes on; Back and forward again: no old messages. On the last field step, Next without the checkbox
shows "You need to accept to continue."
:::

### A progress indicator

Where am I, and how many steps are left? The user should always know. An ordered list shows the names of the steps, with a class for the current one and for the done ones (the CSS draws the colored bars on top).
`aria-current="step"` tells a screen reader which one is current:

```jsx file=src/App.jsx mark=1,3-9
const STEPS = ['About you', 'Plan', 'Finish', 'Summary']

// …in the form, before the step components:
<ol className="steps__progress" aria-label="Progress">
  {STEPS.map((label, i) => (
    <li key={label} className={i === step ? 'is-current' : i < step ? 'is-done' : ''} aria-current={i === step ? 'step' : undefined}>
      {label}
    </li>
  ))}
</ol>
```

:::check Check
Four bars with names: the current one dark and bold, the ones behind you green. Commit the intermediate level.
:::

## Advanced level {level=3}

### React Hook Form and Zod

Our own version works, but look at what we wrote: a state object, an `update` function, a controlled `value`/`onChange` pair on every field, and a validation function. For bigger forms that is a lot of
code, and re-drawing the whole form on every keystroke is wasteful. Two libraries take over:

- **React Hook Form** keeps the values itself (the fields stay almost "uncontrolled", so typing does not redraw everything) and gives you `register`, which connects a field to it in one line.
- **Zod** describes the **shape and rules** of the data in one place, a **schema**, and gives readable errors. `@hookform/resolvers` joins the two.

First the schema, in `src/schema.js`:

```jsx file=src/schema.js
import { z } from 'zod'

export const PLANS = ['basic', 'plus', 'pro']

export const DEFAULTS = { name: '', email: '', plan: 'basic', guests: 1, notes: '', agree: false }

// The fields of every step: `trigger` checks just these when you press "Next".
export const STEP_FIELDS = [['name', 'email'], ['plan', 'guests'], ['notes', 'agree']]

export const schema = z.object({
  name: z.string().trim().min(2, 'At least 2 characters are needed.'),
  email: z.email('Enter a valid email address.'),
  plan: z.enum(PLANS),
  guests: z.number({ error: 'Guests must be a whole number from 1 to 10.' }).int().min(1).max(10),
  notes: z.string().max(200, 'At most 200 characters.'),
  agree: z.literal(true, { error: 'You need to accept to continue.' }),
})
```

Read it like a description: `name` is a text of at least 2 characters (after trimming), `email` is an email, `plan` is one of three, and `agree` must be exactly `true`. The `validate.js` file
is not needed any more (delete it). Now `App` uses `useForm`, with the resolver that turns the schema into the form's rules:

```jsx file=src/App.jsx
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { DEFAULTS, STEP_FIELDS, schema } from './schema.js'

// …inside App, instead of the data state, `update`, `validate` and `errors`:
const {
  register,
  handleSubmit,
  trigger,
  watch,
  getValues,
  formState: { errors, isSubmitting },
} = useForm({ resolver: zodResolver(schema), defaultValues: DEFAULTS, mode: 'onTouched' })

// "Next" checks only the fields of the current step.
const next = async () => {
  if (await trigger(STEP_FIELDS[step])) setStep(step + 1)
}
```

`trigger(['name', 'email'])` checks **only** those fields against the schema and answers `true` if they are fine, the other steps' fields stay quiet, so step 1 is not scolded for what step 3
holds. `mode: 'onTouched'` means: a field is checked when you leave it, and then on every change. The steps become much shorter. Replace `src/components/Steps.jsx` with versions that get
`register` and `errors` (`register('name')` returns the props `name`, `onChange`, `onBlur` and `ref` that connect the input, which `{...}` spreads onto it):

```jsx file=src/components/Steps.jsx mark=1-2,6-8,13-14
import { PLANS } from '../schema.js'

// Each step shows its own fields. `register` connects a field to the form, `errors` holds the messages.
export function AboutStep({ register, errors }) {
  return (
    <fieldset className="steps__fields">
      <label className="steps__field">
        Name
        <input className="steps__input" autoComplete="name" {...register('name')} />
        <span className="steps__error">{errors.name?.message}</span>
      </label>
      <label className="steps__field">
        Email
        <input className="steps__input" type="email" autoComplete="email" {...register('email')} />
        <span className="steps__error">{errors.email?.message}</span>
      </label>
    </fieldset>
  )
}
```

The plan and finish steps follow the same pattern: `{...register('plan')}` on each radio, `{...register('notes')}` on the textarea, `{...register('agree')}` on the checkbox, each with its
`errors.xxx?.message` line. The summary reads the values with `getValues()`: `<Summary values={getValues()} />` (rename the prop in the component). The values of fields that are not on screen stay in the form,
so Back still works.

These are the whole `Steps.jsx` and `App.jsx`:

```jsx file=src/components/Steps.jsx
import { PLANS } from '../schema.js'

const PLAN_LABELS = { basic: 'Basic: free', plus: 'Plus: monthly newsletter', pro: 'Pro: newsletter and invitations' }

// Each step shows its own fields. `register` connects a field to the form, `errors` holds the messages.
export function AboutStep({ register, errors }) {
  return (
    <fieldset className="steps__fields">
      <label className="steps__field">
        Name
        <input className="steps__input" autoComplete="name" {...register('name')} />
        <span className="steps__error">{errors.name?.message}</span>
      </label>
      <label className="steps__field">
        Email
        <input className="steps__input" type="email" autoComplete="email" {...register('email')} />
        <span className="steps__error">{errors.email?.message}</span>
      </label>
    </fieldset>
  )
}

export function PlanStep({ register }) {
  return (
    <fieldset className="steps__fields">
      <legend className="steps__field">Plan</legend>
      <div className="steps__plans">
        {PLANS.map((name) => (
          <label key={name} className="steps__plan">
            <input type="radio" value={name} {...register('plan')} />
            {PLAN_LABELS[name]}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export function FinishStep({ register, errors }) {
  return (
    <fieldset className="steps__fields">
      <label className="steps__field">
        Notes (optional)
        <textarea className="steps__input" rows={3} {...register('notes')} />
        <span className="steps__error">{errors.notes?.message}</span>
      </label>
      <label className="steps__check">
        <input type="checkbox" {...register('agree')} />
        I accept the club rules
      </label>
      <span className="steps__error">{errors.agree?.message}</span>
    </fieldset>
  )
}

export function Summary({ values }) {
  return (
    <dl className="steps__summary">
      <dt>Name</dt>
      <dd>{values.name}</dd>
      <dt>Email</dt>
      <dd>{values.email}</dd>
      <dt>Plan</dt>
      <dd>{PLAN_LABELS[values.plan]}</dd>
      <dt>Notes</dt>
      <dd>{values.notes || '-'}</dd>
    </dl>
  )
}
```

```jsx file=src/App.jsx
import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import './App.css'
import { AboutStep, FinishStep, PlanStep, Summary } from './components/Steps.jsx'
import { DEFAULTS, STEP_FIELDS, schema } from './schema.js'

const STEPS = ['About you', 'Plan', 'Finish', 'Summary']

function App() {
  const [step, setStep] = useState(0)
  const [sent, setSent] = useState(false)
  const {
    register,
    handleSubmit,
    trigger,
    watch,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: DEFAULTS, mode: 'onTouched' })

  // "Next" checks only the fields of the current step.
  const next = async () => {
    if (await trigger(STEP_FIELDS[step])) setStep(step + 1)
  }

  return (
    <main className="steps">
      <h1 className="steps__title">Multi-Step Form</h1>
      <form className="steps__card" onSubmit={handleSubmit(() => setSent(true))} noValidate>
        <ol className="steps__progress" aria-label="Progress">
          {STEPS.map((label, i) => (
            <li key={label} className={i === step ? 'is-current' : i < step ? 'is-done' : ''} aria-current={i === step ? 'step' : undefined}>
              {label}
            </li>
          ))}
        </ol>
        {sent ? (
          <p className="steps__done">Thank you! We got your application.</p>
        ) : (
          <>
            {step === 0 && <AboutStep register={register} errors={errors} />}
            {step === 1 && <PlanStep register={register} />}
            {step === 2 && <FinishStep register={register} errors={errors} />}
            {step === 3 && <Summary values={getValues()} />}
            <div className="steps__nav">
              <button type="button" className="steps__button steps__button--ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>
                Back
              </button>
              {step < 3 ? (
                <button key="next" type="button" className="steps__button" onClick={next}>Next</button>
              ) : (
                <button key="send" type="submit" className="steps__button">Send</button>
              )}
            </div>
          </>
        )}
      </form>
    </main>
  )
}

export default App
```

:::check Check
Everything behaves as before, with the same messages (now from the schema). In the React tools you will see that typing in a field no longer redraws `App`. Click Next with an empty name: red message, you stay.
Delete the `validate.js` file and the form still works.
:::

### A field that appears only for some plans

Guests make sense for Plus and Pro, not for Basic. `watch('plan')` gives the current value of a field and redraws when it changes, so we can show the extra field on the plan step, with
`valueAsNumber`, which gives the number 3 instead of the text `'3'` (the schema wants a number):

```jsx file=src/components/Steps.jsx mark=1,4-10
export function PlanStep({ register, errors, plan }) {

  // …after the radio buttons:
  {plan !== 'basic' && (
    <label className="steps__field">
      Number of guests
      <input className="steps__input" type="number" {...register('guests', { valueAsNumber: true })} />
      <span className="steps__error">{errors.guests?.message}</span>
    </label>
  )}
}
```

In `App`: `<PlanStep register={register} errors={errors} plan={watch('plan')} />`. The summary shows the guests for the paid plans, and `-` for Basic. (A Basic user's hidden `guests` value is `1` from the defaults, so it always
passes the schema, even though the field is not on the screen.)

The whole `Steps.jsx` with the guests:

```jsx file=src/components/Steps.jsx mark=23,35-41,72-73
import { PLANS } from '../schema.js'

const PLAN_LABELS = { basic: 'Basic: free', plus: 'Plus: monthly newsletter', pro: 'Pro: newsletter and invitations' }

// Each step shows its own fields. `register` connects a field to the form, `errors` holds the messages.
export function AboutStep({ register, errors }) {
  return (
    <fieldset className="steps__fields">
      <label className="steps__field">
        Name
        <input className="steps__input" autoComplete="name" {...register('name')} />
        <span className="steps__error">{errors.name?.message}</span>
      </label>
      <label className="steps__field">
        Email
        <input className="steps__input" type="email" autoComplete="email" {...register('email')} />
        <span className="steps__error">{errors.email?.message}</span>
      </label>
    </fieldset>
  )
}

export function PlanStep({ register, errors, plan }) {
  return (
    <fieldset className="steps__fields">
      <legend className="steps__field">Plan</legend>
      <div className="steps__plans">
        {PLANS.map((name) => (
          <label key={name} className="steps__plan">
            <input type="radio" value={name} {...register('plan')} />
            {PLAN_LABELS[name]}
          </label>
        ))}
      </div>
      {plan !== 'basic' && (
        <label className="steps__field">
          Number of guests
          <input className="steps__input" type="number" {...register('guests', { valueAsNumber: true })} />
          <span className="steps__error">{errors.guests?.message}</span>
        </label>
      )}
    </fieldset>
  )
}

export function FinishStep({ register, errors }) {
  return (
    <fieldset className="steps__fields">
      <label className="steps__field">
        Notes (optional)
        <textarea className="steps__input" rows={3} {...register('notes')} />
        <span className="steps__error">{errors.notes?.message}</span>
      </label>
      <label className="steps__check">
        <input type="checkbox" {...register('agree')} />
        I accept the club rules
      </label>
      <span className="steps__error">{errors.agree?.message}</span>
    </fieldset>
  )
}

export function Summary({ values }) {
  return (
    <dl className="steps__summary">
      <dt>Name</dt>
      <dd>{values.name}</dd>
      <dt>Email</dt>
      <dd>{values.email}</dd>
      <dt>Plan</dt>
      <dd>{PLAN_LABELS[values.plan]}</dd>
      <dt>Number of guests</dt>
      <dd>{values.plan === 'basic' ? '-' : values.guests}</dd>
      <dt>Notes</dt>
      <dd>{values.notes || '-'}</dd>
    </dl>
  )
}
```

### A saved draft, and sending

Closing the tab in the middle of a long form should not lose the answers. `watch` can also take a **function** that is called on every change; we save the values with `useLocalStorage`, and start the form from the saved draft. (`useLocalStorage`, ready in `src/useLocalStorage.js`, works like `useState` but keeps the value in the browser. `useEffect` runs code after the component is drawn; the function it returns, the **cleanup**, runs when the component goes away.)

```jsx file=src/App.jsx
const [draft, setDraft] = useLocalStorage('signup-draft', DEFAULTS)
// …and useForm({ …, defaultValues: draft })

// A draft: every change of the form is saved, so a refresh does not lose it.
useEffect(() => {
  const subscription = watch((values) => setDraft(values))
  return () => subscription.unsubscribe()
}, [watch, setDraft])
```

The subscription returns an `unsubscribe` method, and the cleanup calls it. Finally, sending. `handleSubmit(callback)` runs the callback **only if the whole schema passes**, so everything is checked once more. We send a
`POST` request to the pretend server, show a problem if it fails, and clear the draft when it works. (`fakeFetch` works like the browser's `fetch`: it sends a request and, after `await`, gives back the answer.)

```jsx file=src/App.jsx mark=1-2,4-14
import { fakeFetch } from './fakeApi.js'

// …inside App:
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
```

The form's `onSubmit` is `send`; `done` and `sendError` are two more states (`useState(null)` and `useState('')`). `isSubmitting` (from `formState`) is `true` while the async callback runs, so the
button can say "Sending…" and be disabled. The pretend server stores the answer in the browser as a collection called `signups` and gives it an `id`.

The finished `App.jsx`:

```jsx file=src/App.jsx mark=1,7-8,13,15-16,24,26-30,37-48,53,61-62,66,69,77-79
import { useEffect, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import './App.css'
import { AboutStep, FinishStep, PlanStep, Summary } from './components/Steps.jsx'
import { DEFAULTS, STEP_FIELDS, schema } from './schema.js'
import { useLocalStorage } from './useLocalStorage.js'
import { fakeFetch } from './fakeApi.js'

const STEPS = ['About you', 'Plan', 'Finish', 'Summary']

function App() {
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

  return (
    <main className="steps">
      <h1 className="steps__title">Multi-Step Form</h1>
      <form className="steps__card" onSubmit={send} noValidate>
        <ol className="steps__progress" aria-label="Progress">
          {STEPS.map((label, i) => (
            <li key={label} className={i === step ? 'is-current' : i < step ? 'is-done' : ''} aria-current={i === step ? 'step' : undefined}>
              {label}
            </li>
          ))}
        </ol>
        {done ? (
          <p className="steps__done">Thank you! We got your application. Your application number: {done}</p>
        ) : (
          <>
            {step === 0 && <AboutStep register={register} errors={errors} />}
            {step === 1 && <PlanStep register={register} errors={errors} plan={watch('plan')} />}
            {step === 2 && <FinishStep register={register} errors={errors} />}
            {step === 3 && <Summary values={getValues()} />}
            {sendError && <p className="steps__error">Error: {sendError}</p>}
            <div className="steps__nav">
              <button type="button" className="steps__button steps__button--ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>
                Back
              </button>
              {step < 3 ? (
                <button key="next" type="button" className="steps__button" onClick={next}>Next</button>
              ) : (
                <button key="send" type="submit" className="steps__button" disabled={isSubmitting}>
                  {isSubmitting ? 'Sending…' : 'Send'}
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
```

:::check Check
Fill in a step or two, refresh: the fields come back, because of the draft. Finish and send: "Thank you!" with a short number; in **Application** → **Local Storage** there is a `fakeApi:signups` entry. Set
`fakeApi.config({ failRate: 1 })` for a moment, and sending shows the error and keeps the form; remove the line afterwards.
:::

:::try Try it
Add a "Start over" button after the thank-you (`reset(DEFAULTS)`, `setStep(0)`, `setDone(null)`). Or add a fourth field step that appears only for the Pro plan (a list of steps computed from `watch('plan')`).
Remove the custom messages from the schema and read how Zod words its own errors.
:::

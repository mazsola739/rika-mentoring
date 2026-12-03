import { z } from 'zod'

export const PLANS = ['basic', 'plus', 'pro']

export const DEFAULTS = { name: '', email: '', plan: 'basic', guests: 1, notes: '', agree: false }

// The fields of every step: `trigger` checks just these when you press "Next".
export const STEP_FIELDS = [['name', 'email'], ['plan', 'guests'], ['notes', 'agree']]

// The rules of the whole form, in one place. `m` holds the error messages (in the current language).
export const makeSchema = (m) =>
  z.object({
    name: z.string().trim().min(2, m.name),
    email: z.email(m.email),
    plan: z.enum(PLANS),
    guests: z.number({ error: m.guests }).int(m.guests).min(1, m.guests).max(10, m.guests),
    notes: z.string().max(200, m.notes),
    agree: z.literal(true, { error: m.agree }),
  })

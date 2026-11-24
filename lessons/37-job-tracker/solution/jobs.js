// The applications: statuses, sample data, checking saved data, filtering and the interview dates.
import { daysFromToday, isISODate, isLocalDateTime, parseLocal, shiftDays, toLocalDateTime } from './dates.js'

// The columns of the board, in order: applied → interview → offer, and rejected at the end.
export const STATUSES = ['applied', 'interview', 'offer', 'rejected']

// Applications that are still going on: only these have interviews to remind about.
export const OPEN_STATUSES = ['applied', 'interview']

// Which lesson palette color marks each status (an index into palette.colors).
export const STATUS_COLOR = { applied: 3, interview: 6, offer: 1, rejected: 5 }

export const createId = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`

// Sample notes are { en, hu } objects until the user edits them; then they become plain strings.
export const localize = (value, lang) =>
  value && typeof value === 'object' ? (value[lang] ?? value.en ?? '') : (value ?? '')

// Saved data may be old or edited by hand: use it only if every application looks right.
export const isJobList = (value) =>
  Array.isArray(value) &&
  value.every(
    (job) =>
      job &&
      typeof job.id === 'string' &&
      typeof job.company === 'string' &&
      typeof job.role === 'string' &&
      isISODate(job.applied) &&
      STATUSES.includes(job.status) &&
      (!job.interview || isLocalDateTime(job.interview)),
  )

// The next full quarter of an hour, `hours` hours from now: a tidy time for a sample interview.
const sampleTime = (hours) => {
  const date = new Date(Date.now() + hours * 3_600_000)
  date.setMinutes(Math.ceil(date.getMinutes() / 15) * 15, 0, 0)
  return toLocalDateTime(date)
}

// Sample data is built relative to today, so the dates, badges and reminders always make sense.
export const sampleJobs = () => {
  const job = (company, role, appliedDaysAgo, status, extra = {}) => ({
    id: createId(),
    company,
    role,
    applied: shiftDays(-appliedDaysAgo),
    status,
    salary: '',
    interview: '',
    resumeId: '',
    notes: '',
    ...extra,
  })

  return [
    job('Northwind Labs', 'Frontend Developer', 16, 'interview', {
      salary: '€58k / year',
      interview: sampleTime(20),
      resumeId: 'sample-cv-frontend',
      notes: {
        en: 'Second round with the team lead. Prepare a short React demo.',
        hu: 'Második kör a csapatvezetővel. Készíts egy rövid React-demót.',
      },
    }),
    job('Lumen Studio', 'UI Engineer', 4, 'applied', {
      resumeId: 'sample-cv-frontend',
      notes: { en: 'Referred by a former colleague.', hu: 'Egy volt kolléga ajánlott.' },
    }),
    job('Aurora Health', 'React Developer', 27, 'offer', {
      salary: '€62k / year',
      resumeId: 'sample-cv-general',
      notes: { en: 'The offer is valid for one more week.', hu: 'Az ajánlat még egy hétig érvényes.' },
    }),
    job('Bluefin Maps', 'Frontend Engineer', 9, 'interview', {
      salary: '1.1M HUF / month',
      interview: `${shiftDays(6)}T14:00`,
      resumeId: 'sample-cv-frontend',
      notes: { en: 'Technical interview: maps and performance.', hu: 'Szakmai interjú: térképek és teljesítmény.' },
    }),
    job('Cobalt Bank', 'Web Developer', 2, 'applied', { resumeId: 'sample-cv-general' }),
    job('Orbit Games', 'TypeScript Developer', 21, 'rejected', {
      resumeId: 'sample-cv-general',
      notes: {
        en: 'They chose a candidate with more backend experience.',
        hu: 'Több backendes tapasztalattal rendelkező jelöltet választottak.',
      },
    }),
    job('Meadow Analytics', 'Junior Frontend Developer', 35, 'applied'),
  ]
}

// The interview of an open application as a Date, or null.
export const interviewAt = (job) =>
  OPEN_STATUSES.includes(job.status) && isLocalDateTime(job.interview) ? parseLocal(job.interview) : null

// Interviews that are still ahead, soonest first: [{ job, at }].
export const upcomingInterviews = (jobs, now) =>
  jobs
    .map((job) => ({ job, at: interviewAt(job) }))
    .filter(({ at }) => at !== null && at.getTime() > now)
    .sort((a, b) => a.at - b.at)

export const NO_FILTERS = { query: '', period: 'any', upcoming: false }

export const matchesFilters = (job, filters, lang, now) => {
  const query = filters.query.trim().toLocaleLowerCase()
  if (query) {
    const text = [job.company, job.role, localize(job.notes, lang)].join(' ').toLocaleLowerCase()
    if (!text.includes(query)) return false
  }
  if (filters.period !== 'any' && daysFromToday(job.applied, now) < -Number(filters.period)) return false
  if (filters.upcoming) {
    const at = interviewAt(job)
    if (at === null || at.getTime() <= now) return false
  }
  return true
}

// Newest application first. "YYYY-MM-DD" text sorts in date order.
export const byAppliedDesc = (a, b) => b.applied.localeCompare(a.applied)

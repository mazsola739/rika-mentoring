// Statistics: everything is calculated from the applications, nothing is stored twice.
import { STATUSES } from './jobs.js'
import { daysFromToday } from './dates.js'

export const computeStats = (jobs, now) => {
  const total = jobs.length
  const byStatus = Object.fromEntries(STATUSES.map((status) => [status, jobs.filter((j) => j.status === status).length]))
  // An answer is anything that moved the application on from "applied": an interview, an offer or a "no".
  const answered = total - byStatus.applied
  const waiting = jobs.filter((job) => job.status === 'applied')
  const waitingDays = waiting.map((job) => -daysFromToday(job.applied, now))

  return {
    total,
    byStatus,
    answered,
    responseRate: total ? answered / total : 0,
    lastMonth: jobs.filter((job) => daysFromToday(job.applied, now) >= -30).length,
    waiting: waiting.length,
    averageWait: waiting.length ? Math.round(waitingDays.reduce((sum, d) => sum + d, 0) / waiting.length) : 0,
  }
}

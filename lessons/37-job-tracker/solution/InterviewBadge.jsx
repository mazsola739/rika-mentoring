import { useLang, useText } from '@shared/i18n.js'
import { dayAndTime } from './dates.js'
import { interviewAt } from './jobs.js'
import { TEXT } from './text.js'

// The interview of an open application: highlighted when it is within two days, grey when it is over.
const InterviewBadge = ({ job, now }) => {
  const lang = useLang()
  const t = useText(TEXT)
  const at = interviewAt(job)
  if (at === null) return null

  const hoursLeft = (at.getTime() - now) / 3_600_000
  const tone = hoursLeft < 0 ? ' is-past' : hoursLeft <= 48 ? ' is-soon' : ''
  return (
    <p className={`jt-badge${tone}`}>
      <span className="jt-badge__dot" aria-hidden="true" />
      {t.interviewBadge(t.interviewWhen(...dayAndTime(job.interview, now, lang)))}
    </p>
  )
}

export default InterviewBadge

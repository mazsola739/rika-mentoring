import { useCallback, useMemo, useState } from 'react'
import AppFrame, { useLesson } from '@shared/ui/AppFrame.jsx'
import { useLang, useText } from '@shared/i18n.js'
import useLocalStorage from './useLocalStorage.js'
import useApplications from './useApplications.js'
import useResumes from './useResumes.js'
import useNow from './useNow.js'
import useInterviewReminders, { REMIND_OPTIONS } from './useInterviewReminders.js'
import useAccount from './useAccount.js'
import useCloudSync from './useCloudSync.js'
import { dayAndTime } from './dates.js'
import {
  NO_FILTERS,
  STATUS_COLOR,
  byAppliedDesc,
  isJobList,
  localize,
  matchesFilters,
  sampleJobs,
  upcomingInterviews,
} from './jobs.js'
import { isResumeList, sampleResumes } from './resumes.js'
import AccountBar from './AccountBar.jsx'
import ReminderBanner from './ReminderBanner.jsx'
import Filters from './Filters.jsx'
import Board from './Board.jsx'
import ApplicationList from './ApplicationList.jsx'
import StatsPanel from './StatsPanel.jsx'
import RemindersPanel from './RemindersPanel.jsx'
import ResumeLibrary from './ResumeLibrary.jsx'
import JobDialog from './JobDialog.jsx'
import { TEXT } from './text.js'
import './app.css'

const VIEWS = ['board', 'list', 'overview', 'resumes']
const HOUR = 3_600_000

const JobTracker = () => {
  const lang = useLang()
  const t = useText(TEXT)
  const { palette } = useLesson()
  const now = useNow()

  // Saved in this browser (localStorage).
  const { jobs, setJobs, addJob, updateJob, removeJob } = useApplications()
  const { resumes, setResumes, addResume, removeResume } = useResumes()
  const [view, setView] = useLocalStorage('rika:job-tracker:view', 'board', (v) => VIEWS.includes(v))
  const [remindHours, setRemindHours] = useLocalStorage('rika:job-tracker:remind-hours', 24, (v) =>
    REMIND_OPTIONS.includes(v),
  )

  // Only for this visit.
  const [filters, setFilters] = useState(NO_FILTERS)
  const [dialog, setDialog] = useState(null) // null | { job } (edit) | { job: null } (add)
  const [message, setMessage] = useState('') // read out by screen readers (aria-live)

  // Login and cloud saving. The board is one object, so the cloud gets the applications and the résumés together.
  const account = useAccount()
  const board = useMemo(() => ({ jobs, resumes }), [jobs, resumes])
  const replaceBoard = useCallback(
    (saved) => {
      if (isJobList(saved.jobs)) setJobs(saved.jobs)
      if (isResumeList(saved.resumes)) setResumes(saved.resumes)
    },
    [setJobs, setResumes],
  )
  const cloud = useCloudSync(account.user?.userId ?? null, board, replaceBoard)

  // Derived data: the interviews still ahead, and `due`, the ones inside the reminder window.
  const upcoming = useMemo(
    () =>
      upcomingInterviews(jobs, now).map(({ job, at }) => ({
        job,
        when: t.interviewWhen(...dayAndTime(job.interview, now, lang)),
        due: at.getTime() - now <= remindHours * HOUR,
      })),
    [jobs, now, remindHours, t, lang],
  )
  const due = useMemo(() => upcoming.filter((item) => item.due), [upcoming])
  const notifications = useMemo(
    () =>
      due.map(({ job, when }) => ({
        tag: `${job.id}:${job.interview}`,
        title: t.reminders.notifyTitle(job.company),
        body: t.reminders.notifyBody(job.role, when),
      })),
    [due, t],
  )
  const reminders = useInterviewReminders(notifications)

  const visible = useMemo(
    () => jobs.filter((job) => matchesFilters(job, filters, lang, now)).sort(byAppliedDesc),
    [jobs, filters, lang, now],
  )

  const colorOf = (status) => palette.colors[STATUS_COLOR[status]] ?? 'var(--solid)'
  const resumeOf = (job) => resumes.find((resume) => resume.id === job.resumeId) ?? null

  const moveJob = (id, status) => {
    const job = jobs.find((j) => j.id === id)
    if (!job || job.status === status) return
    updateJob(id, { status })
    setMessage(t.moved(job.company, t.statuses[status]))
  }

  const saveJob = (data) => {
    if (dialog.job) {
      updateJob(dialog.job.id, data)
      setMessage(t.updated(data.company))
    } else {
      addJob(data)
      setMessage(t.added(data.company))
    }
    setDialog(null)
  }

  const deleteJob = () => {
    removeJob(dialog.job.id)
    setMessage(t.deleted(dialog.job.company))
    setDialog(null)
  }

  const addResumeVersion = (resume) => {
    const added = addResume(resume)
    if (added) setMessage(t.resumes.addedMessage(resume.label))
    return added
  }

  // The applications that used the deleted version keep everything else: only the link goes.
  const deleteResume = (resume) => {
    removeResume(resume.id)
    setJobs((list) => list.map((job) => (job.resumeId === resume.id ? { ...job, resumeId: '' } : job)))
    setMessage(t.resumes.deletedMessage(localize(resume.label, lang)))
  }

  const logIn = async (name, password) => {
    const result = await account.logIn(name, password)
    setMessage(result.created ? t.account.created : t.account.welcome(result.name))
  }

  const logOut = () => {
    account.logOut()
    setMessage(t.account.loggedOut)
  }

  const resetSample = () => {
    if (!window.confirm(t.resetConfirm)) return
    setJobs(sampleJobs())
    setResumes(sampleResumes())
    setFilters(NO_FILTERS)
    setMessage(t.resetDone)
  }

  const openAdd = () => setDialog({ job: null })
  const openEdit = (job) => setDialog({ job })

  const applications =
    jobs.length === 0 ? (
      <div className="jt-empty">
        <p>{t.empty}</p>
        <button type="button" className="btn" onClick={openAdd}>
          {t.add}
        </button>
      </div>
    ) : visible.length === 0 ? (
      <div className="jt-empty">
        <p>{t.noMatches}</p>
        <button type="button" className="btn btn--ghost" onClick={() => setFilters(NO_FILTERS)}>
          {t.clear}
        </button>
      </div>
    ) : view === 'board' ? (
      <>
        <Board jobs={visible} now={now} colorOf={colorOf} resumeOf={resumeOf} onMove={moveJob} onEdit={openEdit} />
        <p className="jt-hint">{t.board.hint}</p>
      </>
    ) : (
      <ApplicationList jobs={visible} now={now} colorOf={colorOf} onMove={moveJob} onEdit={openEdit} />
    )

  return (
    <div className="jt">
      <AccountBar
        user={account.user}
        status={cloud.status}
        onLogIn={logIn}
        onLogOut={logOut}
        onRetry={cloud.retry}
      />
      <ReminderBanner due={due} />

      <div className="jt-toolbar">
        <div className="jt-views" role="group" aria-label={t.view}>
          {VIEWS.map((v) => (
            <button key={v} type="button" className="chip" aria-pressed={view === v} onClick={() => setView(v)}>
              {t.views[v]}
            </button>
          ))}
        </div>
        <button type="button" className="btn" onClick={openAdd}>
          <span aria-hidden="true">+</span> {t.add}
        </button>
      </div>

      {(view === 'board' || view === 'list') && (
        <>
          <Filters filters={filters} onChange={setFilters} />
          <p className="jt-summary" aria-live="polite">
            {t.showing(visible.length, jobs.length)}
          </p>
          {applications}
        </>
      )}

      {view === 'overview' && (
        <>
          <StatsPanel jobs={jobs} now={now} colorOf={colorOf} />
          <RemindersPanel upcoming={upcoming} hours={remindHours} onHours={setRemindHours} reminders={reminders} />
        </>
      )}

      {view === 'resumes' && (
        <ResumeLibrary resumes={resumes} jobs={jobs} onAdd={addResumeVersion} onDelete={deleteResume} />
      )}

      <div className="jt-footer">
        <button type="button" className="jt-link" onClick={resetSample}>
          {t.reset}
        </button>
      </div>

      <p className="visually-hidden" aria-live="polite">
        {message}
      </p>

      {dialog && (
        <JobDialog
          job={dialog.job}
          resumes={resumes}
          onSave={saveJob}
          onDelete={deleteJob}
          onClose={() => setDialog(null)}
        />
      )}
    </div>
  )
}

const App = () => {
  return (
    <AppFrame slug="job-tracker">
      <JobTracker />
    </AppFrame>
  )
}

export default App

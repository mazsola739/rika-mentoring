import { useState } from 'react'
import { useLang, useText } from '@shared/i18n.js'
import { formatDate } from './dates.js'
import { localize } from './jobs.js'
import { formatSize } from './resumes.js'
import { FileIcon } from './icons.jsx'
import ResumeForm from './ResumeForm.jsx'
import { TEXT } from './text.js'

// The résumé versions: upload a new one, download or delete the saved ones.
const ResumeLibrary = ({ resumes, jobs, onAdd, onDelete }) => {
  const lang = useLang()
  const t = useText(TEXT).resumes
  const [confirmingId, setConfirmingId] = useState(null)
  const usedBy = (id) => jobs.filter((job) => job.resumeId === id).length

  return (
    <section className="jt-section" aria-labelledby="jt-resumes-title">
      <h3 id="jt-resumes-title">{t.title}</h3>
      <p className="jt-muted">{t.intro}</p>

      <ResumeForm onAdd={onAdd} />

      {resumes.length === 0 ? (
        <p className="jt-empty-line">{t.empty}</p>
      ) : (
        <ul className="jt-resumes">
          {resumes.map((resume) => {
            const label = localize(resume.label, lang)
            return (
              <li key={resume.id} className="jt-resume">
                <span className="jt-resume__icon">
                  <FileIcon />
                </span>
                <div className="jt-resume__main">
                  <strong>{label}</strong>
                  <span className="jt-muted jt-small">
                    {resume.fileName} · {formatSize(resume.size, lang)} · {t.added(formatDate(resume.added, lang))} ·{' '}
                    {t.usedBy(usedBy(resume.id))}
                  </span>
                </div>

                {confirmingId === resume.id ? (
                  <div className="jt-confirm jt-resume__confirm" role="alert">
                    <p>{t.confirm}</p>
                    <div className="jt-row-actions">
                      <button
                        type="button"
                        className="btn jt-btn-danger"
                        onClick={() => {
                          setConfirmingId(null)
                          onDelete(resume)
                        }}
                      >
                        {t.confirmYes}
                      </button>
                      <button type="button" className="btn btn--ghost" onClick={() => setConfirmingId(null)}>
                        {t.confirmNo}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="jt-row-actions jt-resume__actions">
                    {/* A data URL is the whole file: the download attribute saves it under its own name. */}
                    <a className="btn btn--ghost" href={resume.dataUrl} download={resume.fileName}>
                      {t.download}
                      <span className="visually-hidden">: {label}</span>
                    </a>
                    <button type="button" className="jt-link" onClick={() => setConfirmingId(resume.id)}>
                      {t.delete}
                      <span className="visually-hidden">: {label}</span>
                    </button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

export default ResumeLibrary

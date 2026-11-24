import { useRef, useState } from 'react'
import { useLang, useText } from '@shared/i18n.js'
import { toISODate } from './dates.js'
import { createId } from './jobs.js'
import {
  MAX_RESUME_BYTES,
  MAX_RESUME_KB,
  RESUME_ACCEPT,
  RESUME_EXTENSIONS,
  baseName,
  extensionOf,
  formatSize,
  readAsDataUrl,
} from './resumes.js'
import { TEXT } from './text.js'

// What is wrong with the chosen file, as { key } (a key of the texts), or null if it can be added.
const checkFile = (file) => {
  if (!file) return { key: 'noFile' }
  if (!RESUME_EXTENSIONS.includes(extensionOf(file.name))) return { key: 'badType' }
  if (file.size > MAX_RESUME_BYTES) return { key: 'tooBig', size: file.size }
  return null
}

// Uploading a new résumé version. onAdd(resume) returns false when the browser's storage is full.
const ResumeForm = ({ onAdd }) => {
  const lang = useLang()
  const t = useText(TEXT).resumes
  const fileInput = useRef(null) // a file input cannot be controlled by React: we read and clear it directly
  const [label, setLabel] = useState('')
  const [file, setFile] = useState(null)
  const [error, setError] = useState(null) // { key, size? }
  const [busy, setBusy] = useState(false)

  const chooseFile = (e) => {
    const chosen = e.target.files[0] ?? null
    setFile(chosen)
    // Say at once if the file is too big, before the visitor fills in anything else.
    setError(chosen ? checkFile(chosen) : null)
  }

  const submit = async (e) => {
    e.preventDefault()
    const problem = checkFile(file)
    if (problem) {
      setError(problem)
      fileInput.current.focus()
      return
    }
    setBusy(true)
    try {
      const dataUrl = await readAsDataUrl(file)
      const added = onAdd({
        id: createId(),
        label: label.trim() || baseName(file.name),
        fileName: file.name,
        size: file.size,
        added: toISODate(new Date()),
        dataUrl,
      })
      if (added) {
        setLabel('')
        setFile(null)
        setError(null)
        fileInput.current.value = ''
      } else {
        setError({ key: 'full' })
      }
    } catch {
      setError({ key: 'readFailed' })
    }
    setBusy(false)
  }

  const message =
    error?.key === 'tooBig' ? t.tooBig(formatSize(error.size, lang), formatSize(MAX_RESUME_BYTES, lang)) : error && t[error.key]

  return (
    <form className="jt-resume-form" onSubmit={submit} noValidate>
      <label className="field">
        <span>{t.label}</span>
        <input className="input" value={label} placeholder={t.labelHint} onChange={(e) => setLabel(e.target.value)} />
      </label>
      <label className="field">
        <span>{t.file}</span>
        <input
          ref={fileInput}
          className="input jt-file"
          type="file"
          accept={RESUME_ACCEPT}
          aria-describedby="jt-resume-limit"
          aria-invalid={error ? true : undefined}
          onChange={chooseFile}
        />
      </label>
      <p id="jt-resume-limit" className="jt-muted jt-small jt-resume-form__wide">
        {t.limit(MAX_RESUME_KB)} {t.why}
      </p>
      {message && (
        <p className="jt-error jt-resume-form__wide" role="alert">
          {message}
        </p>
      )}
      <div className="jt-resume-form__wide">
        <button type="submit" className="btn" disabled={busy}>
          {busy ? t.reading : t.add}
        </button>
      </div>
    </form>
  )
}

export default ResumeForm

// Résumé versions: the size limit, reading a file as a data URL, and two sample files.
import { localeOf, shiftDays } from './dates.js'

// localStorage holds about 5 MB for the whole site (every lesson shares it), and a data URL is
// about a third bigger than the file. So one résumé may be at most 300 kB.
export const MAX_RESUME_KB = 300
export const MAX_RESUME_BYTES = MAX_RESUME_KB * 1024

// The file types the file picker offers (checked again by the extension, the picker can be bypassed).
export const RESUME_EXTENSIONS = ['pdf', 'doc', 'docx', 'odt', 'rtf', 'txt']
export const RESUME_ACCEPT = RESUME_EXTENSIONS.map((ext) => `.${ext}`).join(',')

export const extensionOf = (fileName) => fileName.split('.').pop().toLowerCase()

// The file name without its extension: "cv-frontend.pdf" → "cv-frontend".
export const baseName = (fileName) => fileName.replace(/\.[^.]+$/, '')

// FileReader works with events; this wraps it in a Promise, so it can be awaited.
// The result is a data URL: "data:application/pdf;base64,JVBERi0x…", the whole file as text.
export const readAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })

// 1536 bytes → "1.5 kB" / "1,5 kB"
export const formatSize = (bytes, lang) =>
  new Intl.NumberFormat(localeOf(lang), {
    style: 'unit',
    unit: bytes < 1024 * 1024 ? 'kilobyte' : 'megabyte',
    maximumFractionDigits: 1,
  }).format(bytes < 1024 * 1024 ? bytes / 1024 : bytes / 1024 / 1024)

export const isResumeList = (value) =>
  Array.isArray(value) &&
  value.every(
    (r) =>
      r &&
      typeof r.id === 'string' &&
      typeof r.fileName === 'string' &&
      typeof r.dataUrl === 'string' &&
      r.dataUrl.startsWith('data:') &&
      typeof r.size === 'number',
  )

// A plain text file made in code, as a data URL (no upload needed for the sample).
const textFile = (text) => ({
  dataUrl: `data:text/plain;charset=utf-8,${encodeURIComponent(text)}`,
  size: new TextEncoder().encode(text).length,
})

const SAMPLE_CV = (focus) => `Alex Sample
Frontend developer · alex.sample@example.com

PROFILE
${focus}

SKILLS
JavaScript, React, HTML, CSS, Git, accessibility, testing

EXPERIENCE
2024–2026  Web developer, Example Agency
           Built and maintained React sites for twelve clients.

EDUCATION
2023       Frontend course, Rika Mentoring
`

export const sampleResumes = () => [
  {
    id: 'sample-cv-frontend',
    label: { en: 'Frontend CV, short', hu: 'Frontendes önéletrajz, rövid' },
    fileName: 'alex-sample-cv-frontend.txt',
    added: shiftDays(-20),
    ...textFile(SAMPLE_CV('React developer who loves clean, accessible interfaces.')),
  },
  {
    id: 'sample-cv-general',
    label: { en: 'General CV', hu: 'Általános önéletrajz' },
    fileName: 'alex-sample-cv-general.txt',
    added: shiftDays(-40),
    ...textFile(SAMPLE_CV('Web developer with two years of agency work.')),
  },
]

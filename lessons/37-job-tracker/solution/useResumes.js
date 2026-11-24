import useLocalStorage from './useLocalStorage.js'
import { isResumeList, sampleResumes } from './resumes.js'

const KEY = 'rika:job-tracker:resumes'

// The résumé versions, saved in this browser like the applications.
const useResumes = () => {
  const [resumes, setResumes] = useLocalStorage(KEY, sampleResumes, isResumeList)

  // A résumé is big. Before it joins the list, try to save the new list: if the browser's storage
  // is full, setItem throws, and the caller can say so instead of losing the file without a word.
  const addResume = (resume) => {
    const next = [resume, ...resumes]
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      return false
    }
    setResumes(next)
    return true
  }

  const removeResume = (id) => setResumes((list) => list.filter((resume) => resume.id !== id))

  return { resumes, setResumes, addResume, removeResume }
}

export default useResumes

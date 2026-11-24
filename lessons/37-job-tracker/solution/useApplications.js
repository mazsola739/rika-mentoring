import useLocalStorage from './useLocalStorage.js'
import { createId, isJobList, sampleJobs } from './jobs.js'

// The list of applications and the four things you can do with it: create, update, delete,
// and load a whole new list (the sample data, or the board from the cloud).
const useApplications = () => {
  const [jobs, setJobs] = useLocalStorage('rika:job-tracker:applications', sampleJobs, isJobList)

  const addJob = (data) => setJobs((list) => [{ id: createId(), ...data }, ...list])

  const updateJob = (id, patch) => setJobs((list) => list.map((job) => (job.id === id ? { ...job, ...patch } : job)))

  const removeJob = (id) => setJobs((list) => list.filter((job) => job.id !== id))

  return { jobs, setJobs, addJob, updateJob, removeJob }
}

export default useApplications

// The pretend cloud: accounts, and one saved board (applications + résumés) per account.
// A real app sends these requests over the internet to its own server, which keeps the data in a
// database, so your phone and your laptop see the same board. This site has no server, so
// createMockApi plays one: its "database" is one localStorage key of this browser, every answer
// takes a moment, and about one request in ten fails on purpose, so the app's error states can be seen.
import { createMockApi, MockApiError } from '@shared/mock-api/index.js'

const server = createMockApi('job-tracker', { latency: [300, 900], failRate: 0.1 })

// "POST /login". The first login with a new name creates the account.
// The answer: { userId, name, created }. A wrong password: an error with status 401.
export const logIn = async (name, password) => {
  const key = name.trim().toLowerCase() // "Anna" and "anna" are the same account
  const [user] = await server.list('users', (u) => u.key === key)

  if (!user) {
    // A real server never stores the password itself, only a hash of it. This one is only for practice.
    const created = await server.create('users', { key, name: name.trim(), password })
    return { userId: created.id, name: created.name, created: true }
  }

  if (user.password !== password) throw new MockApiError('Wrong name or password.', 401)
  return { userId: user.id, name: user.name, created: false }
}

// "GET /board": the board saved in the account, or null if nothing has been saved in it yet (404).
// The board's id is the user's id, so every account has at most one.
export const loadBoard = async (userId) => {
  try {
    const board = await server.get('boards', userId)
    return { jobs: board.jobs, resumes: board.resumes }
  } catch (error) {
    if (error.status === 404) return null
    throw error
  }
}

// "PUT /board": saves the whole board in the account. The first save creates it.
export const saveBoard = async (userId, { jobs, resumes }) => {
  try {
    await server.update('boards', userId, { jobs, resumes })
  } catch (error) {
    if (error.status !== 404) throw error
    await server.create('boards', { id: userId, jobs, resumes })
  }
}

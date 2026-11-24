import { createMockApi } from '@shared/mock-api/index.js'
import { sampleBoards } from './sampleBoards.js'

// The pretend back end. createMockApi plays a server with a database: every request takes a little time,
// a few fail on purpose (failRate), and the "database" is saved in this browser's localStorage.
// A real app would send the same requests to its own server, for example fetch('/api/boards/' + id).
//
// One board is one item of the "boards" collection, with its team and all its cards inside.

const SEED = { boards: sampleBoards() }

// createMockApi reads its database once, when it is created, and another tab may have saved since then.
// So we open it again for every request: like a real server, it always works with the newest data.
const server = () => createMockApi('kanban', { seed: SEED, latency: [200, 500], failRate: 0.05 })

export const loadBoards = () => server().list('boards')

// Saves a whole board: replaces it on the server, or creates it there if it is new (like PUT /api/boards/:id).
export const saveBoard = async (board) => {
  const api = server()
  try {
    return await api.update('boards', board.id, board)
  } catch (error) {
    if (error.status === 404) return api.create('boards', board)
    throw error
  }
}

export const deleteBoard = async (boardId) => {
  try {
    await server().remove('boards', boardId)
  } catch (error) {
    if (error.status !== 404) throw error // 404: it was never saved, or it is gone already
  }
}

// Back to the sample boards. reset() is not a request: it works at once.
export const resetBoards = () => server().reset()

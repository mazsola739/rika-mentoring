import { fakeFetch } from '@shared/fake-server/fakeApi.js'

// Like fetch, but a failed answer becomes a thrown error that carries the server's message.
const request = async (path, options) => {
  const response = await fakeFetch(path, options && { ...options, body: JSON.stringify(options.body) })
  const data = await response.json()
  if (!response.ok) throw new Error(data.message)
  return data
}

export const getPosts = (sort, page) => request(`/api/feed?sort=${sort}&page=${page}`)
export const getPost = (id) => request(`/api/feed/${id}`)
export const votePost = (id, vote) => request(`/api/feed/${id}`, { method: 'PATCH', body: { vote } })
export const createPost = (post) => request('/api/feed', { method: 'POST', body: post })
export const addComment = (id, comment) => request(`/api/feed/${id}/comments`, { method: 'POST', body: comment })

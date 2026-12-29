import { fakeFetch } from '@shared/fake-server/fakeApi.js'

// Sends a change (POST, PATCH, DELETE) as JSON. Resolves with the answer, or throws with the server's message.
export async function send(method, url, body) {
  const res = await fakeFetch(url, { method, body: body === undefined ? undefined : JSON.stringify(body) })
  const data = await res.json()
  if (!res.ok) throw new Error(data.message)
  return data
}

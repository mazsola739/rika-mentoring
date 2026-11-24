// A timer as a Promise: `await wait(1000, signal)` pauses for a second.
// When the AbortController behind `signal` aborts, the wait stops at once with an AbortError.
const wait = (ms, signal) =>
  new Promise((resolve, reject) => {
    const onAbort = () => {
      clearTimeout(id)
      reject(new DOMException('Cancelled', 'AbortError'))
    }
    const id = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort)
      resolve()
    }, ms)
    if (signal?.aborted) return onAbort()
    signal?.addEventListener('abort', onAbort, { once: true })
  })

export default wait

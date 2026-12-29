export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// An async generator: every `yield` hands out one word (with the space after it), then waits a little,
// like the pieces of a real streamed answer. Stops quietly when `signal` is aborted (the Stop button).
export async function* streamWords(text, { signal, delay = 45 } = {}) {
  for (const piece of text.match(/\S+\s*/g) ?? []) {
    if (signal?.aborted) return
    await sleep(delay + Math.random() * delay)
    yield piece
  }
}

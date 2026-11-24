// The course's pretend back end, the part for real time: a channel between the browser tabs of the same site.
//
// A real drawing app that people use together keeps one open connection (usually a WebSocket) from every
// browser to a server, and the server passes each message on to everyone else who has the drawing open.
// This course uses no outside services, so this file plays that server inside your browser, with the
// browser's own BroadcastChannel: what one tab sends, every OTHER tab of the same site (same address and
// port) receives at once. The tab that sends a message does not get it back.
//
// How to use it:
//   const channel = createChannel('drawing', (message) => console.log('from another tab:', message))
//   channel.send({ type: 'hello', from: 'k3j9x2ab' })   // any plain object: an object, an array, text, numbers
//   channel.close()                                     // stop listening (in an effect's cleanup)
//
// Only tabs of the same browser hear each other: open the page in two tabs (or two windows) side by side.
// The lessons with a pretend server and database (lessons 22 and 26) have a createMockApi in their fakeApi.js;
// this lesson needs only the channel.

/**
 * @param {string} name        the name of the channel: tabs that use the same name hear each other
 * @param {function} onMessage called with every message that another tab sends on this channel
 */
export const createChannel = (name, onMessage) => {
  const channel = new BroadcastChannel(`fake-api:${name}`)
  channel.onmessage = (event) => onMessage(event.data)
  return {
    send: (message) => channel.postMessage(message),
    close: () => channel.close(),
  }
}

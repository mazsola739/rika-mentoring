const KEY = 'chat-messages'
export const MAX_MESSAGES = 300

// The "database" of this pretend chat: the messages, in localStorage, shared by all tabs of the site.
export const loadMessages = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

export const saveMessages = (messages) => localStorage.setItem(KEY, JSON.stringify(messages))

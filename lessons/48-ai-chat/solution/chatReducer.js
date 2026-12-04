// State: { current: id, chats: [{ id, title, messages: [{ id, role, text }] }] }. Every case returns a new state.
const updateChat = (state, chatId, change) => ({ ...state, chats: state.chats.map((chat) => (chat.id === chatId ? change(chat) : chat)) })
const updateMessage = (chat, id, change) => ({ ...chat, messages: chat.messages.map((message) => (message.id === id ? change(message) : message)) })

export const newChat = (id) => ({ id, title: '', messages: [] })

export const chatReducer = (state, action) => {
  switch (action.type) {
    case 'new':
      return { current: action.id, chats: [newChat(action.id), ...state.chats] }
    case 'select':
      return { ...state, current: action.id }
    case 'delete': {
      const rest = state.chats.filter((chat) => chat.id !== action.id)
      const chats = rest.length > 0 ? rest : [newChat(action.freshId)] // never leave the screen without a chat
      return { chats, current: chats.some((chat) => chat.id === state.current) ? state.current : chats[0].id }
    }
    case 'send':
      return updateChat(state, action.chatId, (chat) => ({
        ...chat,
        title: chat.title || action.text.slice(0, 30),
        messages: [...chat.messages, { id: action.userId, role: 'user', text: action.text }, { id: action.assistantId, role: 'assistant', text: '' }],
      }))
    case 'append': // one more piece of a streamed answer
      return updateChat(state, action.chatId, (chat) => updateMessage(chat, action.id, (message) => ({ ...message, text: message.text + action.text })))
    case 'reset':
      return updateChat(state, action.chatId, (chat) => updateMessage(chat, action.id, (message) => ({ ...message, text: '' })))
    default:
      return state
  }
}

import { dmPeople, isDm } from './fakeApi.js'
import { MAX_MESSAGES, loadMessages } from './store.js'

// State: { me, current, unread: { [channelId]: count }, messages: [{ id, channel, author, text, time }] }
export const initChat = (me) => ({ me, current: 'general', unread: {}, messages: loadMessages() })

// A private room is only for its two people.
export const canSee = (channelId, me) => !isDm(channelId) || dmPeople(channelId).includes(me)

export const chatReducer = (state, action) => {
  switch (action.type) {
    case 'select':
      return { ...state, current: action.id, unread: { ...state.unread, [action.id]: 0 } }
    case 'receive': {
      const { message } = action
      if (state.messages.some((item) => item.id === message.id)) return state // already have it
      const isNew = message.channel !== state.current && message.author !== state.me && canSee(message.channel, state.me)
      return {
        ...state,
        unread: isNew ? { ...state.unread, [message.channel]: (state.unread[message.channel] ?? 0) + 1 } : state.unread,
        messages: [...state.messages, message].sort((a, b) => a.time - b.time).slice(-MAX_MESSAGES),
      }
    }
    default:
      return state
  }
}

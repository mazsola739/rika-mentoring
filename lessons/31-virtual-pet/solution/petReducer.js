import { MIN_ENERGY, advance, clamp, newPet } from './petRules.js'

// State: { pet, away, last }.
// `pet` is the saved creature (null before adoption), `away` says what happened while the page was closed,
// `last` is the latest event, for the message under the buttons and the little animation.
export const emptyState = { pet: null, away: null, last: null }

// Fast mode speeds up only the time you watch. A longer gap between two ticks
// (a tab in the background, a laptop that went to sleep) counts at real speed.
const petTimeFor = (elapsed, speed) => (elapsed > 5000 ? elapsed : elapsed * speed)

// A reducer is a pure function: same state + same action, same new state. That is why
// the current time comes in the action (`now`) instead of calling Date.now() in here.
const petReducer = (state, action) => {
  const { pet } = state
  const event = (type, result = 'ok') => ({ type, result, at: action.now })

  switch (action.type) {
    case 'adopt':
      return { pet: newPet(action.name, action.color, action.now), away: null, last: event('adopt') }

    case 'tick': {
      if (!pet) return state
      const elapsed = Math.max(0, action.now - pet.updatedAt)
      const { pet: next, woke } = advance(pet, petTimeFor(elapsed, action.speed))
      return { ...state, pet: { ...next, updatedAt: action.now }, last: woke ? event('woke') : state.last }
    }

    case 'feed': {
      if (!pet || pet.sleeping) return state
      if (pet.stats.fullness >= 95) return { ...state, last: event('feed', 'full') }
      const { fullness, happiness } = pet.stats
      const stats = { ...pet.stats, fullness: clamp(fullness + 25), happiness: clamp(happiness + 3) }
      return { ...state, pet: { ...pet, stats }, last: event('feed') }
    }

    case 'play': {
      if (!pet || pet.sleeping) return state
      if (pet.stats.energy < MIN_ENERGY) return { ...state, last: event('play', 'tired') }
      const { fullness, happiness, energy } = pet.stats
      const stats = { fullness: clamp(fullness - 6), happiness: clamp(happiness + 20), energy: clamp(energy - 12) }
      return { ...state, pet: { ...pet, stats }, last: event('play') }
    }

    // A mini-game cheers the pet up more than a quick play: the better the score, the bigger the joy.
    case 'gameOver': {
      if (!pet || pet.sleeping) return state
      const joy = 8 + Math.round((22 * action.score) / action.max)
      const { fullness, happiness, energy } = pet.stats
      const stats = { fullness: clamp(fullness - 5), happiness: clamp(happiness + joy), energy: clamp(energy - 10) }
      const result = action.score === action.max ? 'perfect' : 'ok'
      return { ...state, pet: { ...pet, stats }, last: event('game', result) }
    }

    case 'sleep':
      return pet ? { ...state, pet: { ...pet, sleeping: true }, last: event('sleep') } : state

    case 'wake':
      return pet ? { ...state, pet: { ...pet, sleeping: false }, last: event('wake') } : state

    case 'rename':
      return pet ? { ...state, pet: { ...pet, name: action.name }, last: event('rename') } : state

    case 'recolor':
      return pet ? { ...state, pet: { ...pet, color: action.color } } : state

    case 'dismissAway':
      return { ...state, away: null }

    case 'reset':
      return emptyState

    default:
      return state
  }
}

export default petReducer

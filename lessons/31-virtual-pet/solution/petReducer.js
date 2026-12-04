const clamp = (value) => Math.min(100, Math.max(0, value))

// Per second: the pet gets hungrier and more bored.
export const DECAY = { food: 0.6, fun: 0.4 }

// The age (in seconds) where each growth stage starts: egg, baby, kid, grown-up.
export const STAGES = [0, 20, 90, 240]

export const newPet = () => ({ food: 80, fun: 80, age: 0 })

export const petReducer = (pet, action) => {
  switch (action.type) {
    case 'feed':
      return { ...pet, food: clamp(pet.food + 25) }
    case 'play':
      return { ...pet, fun: clamp(pet.fun + 25), food: clamp(pet.food - 5) }
    case 'reward':
      return { ...pet, fun: clamp(pet.fun + action.score * 4) }
    case 'tick':
      return { food: clamp(pet.food - DECAY.food * action.seconds), fun: clamp(pet.fun - DECAY.fun * action.seconds), age: pet.age + action.seconds }
    case 'reset':
      return newPet()
    default:
      return pet
  }
}

export const stageOf = (age) => STAGES.filter((start) => age >= start).length - 1
export const moodOf = (pet) => {
  const lowest = Math.min(pet.food, pet.fun)
  return lowest > 55 ? 'happy' : lowest > 25 ? 'okay' : 'sad'
}

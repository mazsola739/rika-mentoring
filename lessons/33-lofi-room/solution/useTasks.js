import { useStoredState } from './useStoredState.js'
import { dayKey } from './days.js'

const makeId = () => Math.random().toString(36).slice(2, 10)

// The room's to-do list, saved in localStorage. A ticked task remembers the day it was done,
// so the statistics can count today's finished tasks.
export const useTasks = () => {
  const [tasks, setTasks] = useStoredState('rika:lofi-room:tasks', [], { isValid: Array.isArray })

  return {
    tasks,
    add: (text) => setTasks((list) => [...list, { id: makeId(), text, done: false, doneOn: null }]),
    toggle: (id) =>
      setTasks((list) =>
        list.map((task) => (task.id === id ? { ...task, done: !task.done, doneOn: task.done ? null : dayKey() } : task)),
      ),
    remove: (id) => setTasks((list) => list.filter((task) => task.id !== id)),
    doneToday: tasks.filter((task) => task.done && task.doneOn === dayKey()).length,
  }
}

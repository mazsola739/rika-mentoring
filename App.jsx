import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import './app.css'
import TaskForm from './components/TaskForm.jsx'
import TaskItem from './components/TaskItem.jsx'
import { TEXT } from './text.js'
import { useLocalStorage } from './useLocalStorage.js'

const FILTERS = ['all', 'active', 'done']

function App() {
  const t = useText(TEXT)
  const [tasks, setTasks] = useLocalStorage('todo-tasks', [])
  const [filter, setFilter] = useState('all')

  const addTask = (text) => setTasks([...tasks, { id: crypto.randomUUID(), text, done: false }])
  const toggleTask = (id) => setTasks(tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task)))
  const saveTask = (id, text) => setTasks(tasks.map((task) => (task.id === id ? { ...task, text } : task)))
  const deleteTask = (id) => setTasks(tasks.filter((task) => task.id !== id))
  const clearDone = () => setTasks(tasks.filter((task) => !task.done))

  const left = tasks.filter((task) => !task.done).length
  const visible = tasks.filter((task) => {
    if (filter === 'active') return !task.done
    if (filter === 'done') return task.done
    return true
  })

  return (
    <main className="todo">
      <h1 className="todo__title">{t.title}</h1>
      <TaskForm onAdd={addTask} />

      <div className="todo__filters" role="group" aria-label={t.title}>
        {FILTERS.map((name) => (
          <button
            key={name}
            type="button"
            className={filter === name ? 'todo__filter is-active' : 'todo__filter'}
            aria-pressed={filter === name}
            onClick={() => setFilter(name)}
          >
            {t.filters[name]}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="todo__empty">{tasks.length === 0 ? t.empty : t.emptyFilter}</p>
      ) : (
        <ul className="todo__list">
          {visible.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onToggle={() => toggleTask(task.id)}
              onSave={(text) => saveTask(task.id, text)}
              onDelete={() => deleteTask(task.id)}
            />
          ))}
        </ul>
      )}

      <div className="todo__footer">
        <span>{t.left(left)}</span>
        {tasks.some((task) => task.done) && (
          <button type="button" className="todo__button todo__button--ghost" onClick={clearDone}>
            {t.clear}
          </button>
        )}
      </div>
    </main>
  )
}

export default App

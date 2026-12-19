import { createContext, useContext, useEffect, useMemo, useReducer } from 'react'
import { v4 } from 'uuid'
import { loadTasks, saveTasks } from './storage'
import { tasksReducer } from './tasksReducer'

const TasksContext = createContext(null)

const agoraIso = () => new Date().toISOString()

export function TasksProvider({ storage = window.localStorage, children }) {
  const [tasks, dispatch] = useReducer(tasksReducer, storage, (s) => loadTasks(s, agoraIso()))

  useEffect(() => {
    saveTasks(storage, tasks)
  }, [storage, tasks])

  const value = useMemo(
    () => ({
      tasks,
      getTask: (id) => tasks.find((task) => task.id === id),
      addTask: (title, description) =>
        dispatch({ type: 'add', title, description, now: agoraIso(), id: v4() }),
      toggleTask: (id) => dispatch({ type: 'toggle', id, now: agoraIso() }),
      removeTask: (id) => dispatch({ type: 'remove', id }),
      moveTask: (from, to) => dispatch({ type: 'move', from, to }),
      editTask: (id, title, description) => dispatch({ type: 'edit', id, title, description }),
      setPriority: (id, priority) => dispatch({ type: 'setPriority', id, priority }),
      setEstimate: (id, value) => dispatch({ type: 'setEstimate', id, value }),
      addSubtask: (id, title) => dispatch({ type: 'addSubtask', id, title, subId: v4() }),
      toggleSubtask: (id, subId) => dispatch({ type: 'toggleSubtask', id, subId }),
      removeSubtask: (id, subId) => dispatch({ type: 'removeSubtask', id, subId }),
      moveSubtask: (id, from, to) => dispatch({ type: 'moveSubtask', id, from, to }),
      incrementPomodoro: (id) => dispatch({ type: 'incrementPomodoro', id }),
    }),
    [tasks],
  )

  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>
}

export function useTasks() {
  const contexto = useContext(TasksContext)
  if (contexto === null) {
    throw new Error('useTasks precisa estar dentro de <TasksProvider>')
  }
  return contexto
}

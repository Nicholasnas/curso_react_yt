import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from 'react'
import { v4 } from 'uuid'
import { useOutraAba } from '../hooks/useOutraAba'
import { diaLocal } from '../lib/datas'
import { normalizarLista } from './model'
import { loadTasks, saveTasks } from './storage'
import { tasksReducer } from './tasksReducer'

const TasksContext = createContext(null)

const agoraIso = () => new Date().toISOString()

export function TasksProvider({ storage = window.localStorage, children }) {
  const [tasks, dispatch] = useReducer(tasksReducer, storage, (s) => loadTasks(s, agoraIso()))

  const [naoSalvo, setNaoSalvo] = useState(false)

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- o resultado só existe depois de gravar no navegador
    setNaoSalvo(!saveTasks(storage, tasks))
  }, [storage, tasks])

  useOutraAba(storage, 'tasks', (valor) => {
    if (Array.isArray(valor)) dispatch({ type: 'sync', tasks: normalizarLista(valor, agoraIso()) })
  })

  const placeSteps = useCallback(
    (etapas) => dispatch({ type: 'placeSteps', etapas, hoje: diaLocal(Date.now()), now: agoraIso() }),
    [],
  )

  const value = useMemo(
    () => ({
      tasks,
      naoSalvo,
      getTask: (id) => tasks.find((task) => task.id === id),
      addTask: (title, { description = '', dueDate = null, repeat = null } = {}) =>
        dispatch({ type: 'add', title, description, dueDate, repeat, now: agoraIso(), id: v4() }),
      toggleTask: (id) => dispatch({ type: 'toggle', id, now: agoraIso(), nextId: v4() }),
      removeTask: (id) => dispatch({ type: 'remove', id }),
      restoreTask: (task, index) => dispatch({ type: 'restore', task, index }),
      importTasks: (importadas, modo) => dispatch({ type: 'import', tasks: importadas, modo }),
      setTitle: (id, title) => dispatch({ type: 'setTitle', id, title }),
      setDescription: (id, description) => dispatch({ type: 'setDescription', id, description }),
      placeSteps,
      planTask: (id, secao, { antesDe, depoisDe } = {}) =>
        dispatch({ type: 'plan', id, secao, antesDe, depoisDe, hoje: diaLocal(Date.now()) }),
      unplanTask: ({ id, todaySince, dueDate }, index) => dispatch({ type: 'unplan', id, todaySince, dueDate, index }),
      setDue: (id, day) => dispatch({ type: 'setDue', id, day }),
      setRepeat: (id, repeat) => dispatch({ type: 'setRepeat', id, repeat }),
      setPriority: (id, priority) => dispatch({ type: 'setPriority', id, priority }),
      setEstimate: (id, value) => dispatch({ type: 'setEstimate', id, value }),
      setFocusMinutes: (id, minutes) => dispatch({ type: 'setFocusMinutes', id, minutes }),
      addSubtask: (id, title) => dispatch({ type: 'addSubtask', id, title, subId: v4() }),
      toggleSubtask: (id, subId) => dispatch({ type: 'toggleSubtask', id, subId }),
      removeSubtask: (id, subId) => dispatch({ type: 'removeSubtask', id, subId }),
      moveSubtask: (id, from, to) => dispatch({ type: 'moveSubtask', id, from, to }),
      incrementPomodoro: (id) => dispatch({ type: 'incrementPomodoro', id }),
    }),
    [tasks, naoSalvo, placeSteps],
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

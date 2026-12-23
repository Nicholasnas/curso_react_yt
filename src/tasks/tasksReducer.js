import { arrayMove } from '../lib/arrayMove'
import { LIMITES, PRIORIDADES, criarSubtarefa, criarTarefa } from './model'

function atualizar(tasks, id, mudar) {
  return tasks.map((task) => (task.id === id ? mudar(task) : task))
}

function atualizarPassos(tasks, id, mudar) {
  return atualizar(tasks, id, (task) => ({ ...task, subtasks: mudar(task.subtasks) }))
}

const limitarEstimativa = (valor) =>
  Math.min(LIMITES.pomodorosMax, Math.max(LIMITES.pomodorosMin, Math.round(valor)))

export function tasksReducer(tasks, action) {
  switch (action.type) {
    case 'add':
      return [...tasks, criarTarefa(action.title, action.description, action.now, action.id)]

    case 'toggle':
      return atualizar(tasks, action.id, (task) => ({
        ...task,
        iscompleted: !task.iscompleted,
        completedAt: task.iscompleted ? null : action.now,
      }))

    case 'remove':
      return tasks.filter((task) => task.id !== action.id)

    case 'restore':
      if (tasks.some((task) => task.id === action.task.id)) return tasks
      return [...tasks.slice(0, action.index), action.task, ...tasks.slice(action.index)]

    case 'import': {
      if (action.modo === 'substituir') return action.tasks
      const existentes = new Set(tasks.map((task) => task.id))
      return [...tasks, ...action.tasks.filter((task) => !existentes.has(task.id))]
    }

    case 'sync':
      return action.tasks

    case 'move':
      return arrayMove(tasks, action.from, action.to)

    case 'edit': {
      const title = action.title.trim()
      if (title === '') return tasks
      return atualizar(tasks, action.id, (task) => ({
        ...task,
        title,
        description: action.description.trim(),
      }))
    }

    case 'setToday':
      return atualizar(tasks, action.id, (task) => ({ ...task, todaySince: action.day }))

    case 'setPriority':
      if (!PRIORIDADES.includes(action.priority)) return tasks
      return atualizar(tasks, action.id, (task) => ({ ...task, priority: action.priority }))

    case 'setEstimate':
      if (!Number.isFinite(action.value)) return tasks
      return atualizar(tasks, action.id, (task) => ({
        ...task,
        pomodorosEstimated: limitarEstimativa(action.value),
      }))

    case 'addSubtask': {
      const title = action.title.trim()
      if (title === '') return tasks
      return atualizarPassos(tasks, action.id, (subtasks) => [
        ...subtasks,
        criarSubtarefa(title, action.subId),
      ])
    }

    case 'toggleSubtask':
      return atualizarPassos(tasks, action.id, (subtasks) =>
        subtasks.map((sub) => (sub.id === action.subId ? { ...sub, done: !sub.done } : sub)),
      )

    case 'removeSubtask':
      return atualizarPassos(tasks, action.id, (subtasks) =>
        subtasks.filter((sub) => sub.id !== action.subId),
      )

    case 'moveSubtask':
      return atualizarPassos(tasks, action.id, (subtasks) =>
        arrayMove(subtasks, action.from, action.to),
      )

    case 'incrementPomodoro':
      return atualizar(tasks, action.id, (task) => ({
        ...task,
        pomodorosDone: task.pomodorosDone + 1,
      }))

    default:
      return tasks
  }
}

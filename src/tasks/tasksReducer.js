import { arrayMove } from '../lib/arrayMove'
import { criarTarefa } from './model'

function atualizar(tasks, id, mudar) {
  return tasks.map((task) => (task.id === id ? mudar(task) : task))
}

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

    case 'move':
      return arrayMove(tasks, action.from, action.to)

    default:
      return tasks
  }
}

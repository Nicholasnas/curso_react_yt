import { arrayMove } from '../lib/arrayMove'
import { ehDiaValido } from '../lib/datas'
import { MINUTOS_DE_FOCO } from '../pomodoro/pomodoro'
import { idDaTarefa } from '../metas/ligacao'
import { LIMITES, PRIORIDADES, criarSubtarefa, criarTarefa, ehRepeticao } from './model'
import { desfazerPlano, naSecao, planejar } from './planejar'
import { diaDaRotina } from './prazo'
import { concluir, reabrir } from './repeticao'
import { criarRevisao } from './revisao'

function atualizar(tasks, id, mudar) {
  return tasks.map((task) => (task.id === id ? mudar(task) : task))
}

function atualizarPassos(tasks, id, mudar) {
  return atualizar(tasks, id, (task) => ({ ...task, subtasks: mudar(task.subtasks) }))
}

const limitarEstimativa = (valor) =>
  Math.min(LIMITES.pomodorosMax, Math.max(LIMITES.pomodorosMin, Math.round(valor)))

function colocarEtapas(tasks, { etapas, hoje, now }) {
  const existentes = new Map(tasks.map((task) => [task.id, task]))
  const novas = etapas
    .filter(({ id }) => !existentes.has(idDaTarefa(id)))
    .map(({ id, titulo }) => ({ ...criarTarefa(titulo, '', now, idDaTarefa(id)), stepId: id, todaySince: hoje }))
  const aTrazer = new Set(etapas.map(({ id }) => idDaTarefa(id)))
  const atuais = tasks.map((task) => (aTrazer.has(task.id) ? naSecao(task, 'hoje', hoje) : task))
  const nadaMudou = novas.length === 0 && atuais.every((task, indice) => task === tasks[indice])
  return nadaMudou ? tasks : [...atuais, ...novas]
}

export function tasksReducer(tasks, action) {
  switch (action.type) {
    case 'add':
      return [
        ...tasks,
        criarTarefa(action.title, action.description, action.now, action.id, {
          dueDate: action.dueDate,
          repeat: action.repeat,
        }),
      ]

    case 'toggle': {
      const task = tasks.find(({ id }) => id === action.id)
      if (task === undefined) return tasks
      return task.iscompleted ? reabrir(tasks, task) : concluir(tasks, task, action.now, action.nextId)
    }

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

    case 'setTitle': {
      const title = action.title.trim()
      if (title === '') return tasks
      return atualizar(tasks, action.id, (task) => ({ ...task, title }))
    }

    case 'setDescription':
      return atualizar(tasks, action.id, (task) => ({ ...task, description: action.description.trim() }))

    case 'placeSteps':
      return colocarEtapas(tasks, action)

    case 'plan':
      return planejar(tasks, action)

    case 'unplan':
      return desfazerPlano(tasks, action)

    case 'setDue':
      if (action.day === null) {
        return atualizar(tasks, action.id, (task) => ({ ...task, dueDate: null, repeat: null, ...diaDaRotina(null, null) }))
      }
      if (!ehDiaValido(action.day)) return tasks
      return atualizar(tasks, action.id, (task) => ({
        ...task,
        dueDate: action.day,
        ...diaDaRotina(task.repeat, action.day),
      }))

    case 'setRepeat':
      if (action.repeat !== null && !ehRepeticao(action.repeat)) return tasks
      return atualizar(tasks, action.id, (task) =>
        task.dueDate === null
          ? task
          : { ...task, repeat: action.repeat, ...diaDaRotina(action.repeat, task.dueDate) },
      )

    case 'setPriority':
      if (!PRIORIDADES.includes(action.priority)) return tasks
      return atualizar(tasks, action.id, (task) => ({ ...task, priority: action.priority }))

    case 'setEstimate':
      if (!Number.isFinite(action.value)) return tasks
      return atualizar(tasks, action.id, (task) => ({
        ...task,
        pomodorosEstimated: limitarEstimativa(action.value),
      }))

    case 'setFocusMinutes':
      if (!MINUTOS_DE_FOCO.includes(action.minutes)) return tasks
      return atualizar(tasks, action.id, (task) => ({ ...task, focusMinutes: action.minutes }))

    case 'setStudy':
      return atualizar(tasks, action.id, (task) => ({ ...task, study: action.study }))

    case 'addReview': {
      const task = tasks.find(({ id }) => id === action.id)
      if (task === undefined) return tasks
      const { newId, dias, hoje, now } = action
      return [...tasks, criarRevisao(task, { id: newId, dias, hoje, now })]
    }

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

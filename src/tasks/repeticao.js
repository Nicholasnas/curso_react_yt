import { diaLocal, ehDiaValido } from '../lib/datas'
import { proximaData } from './prazo'

function criarProxima(task, id, nowIso) {
  const dueDate = proximaData(task, diaLocal(Date.parse(nowIso)))
  if (!ehDiaValido(dueDate)) return null
  return {
    ...task,
    id,
    iscompleted: false,
    createdAt: nowIso,
    completedAt: null,
    subtasks: task.subtasks.map((sub) => ({ ...sub, done: false })),
    pomodorosDone: 0,
    todaySince: null,
    dueDate,
    nextId: null,
    stepId: null,
    reviewDays: null,
  }
}

export function concluir(tasks, task, nowIso, nextId) {
  const jaCriada = task.nextId !== null && tasks.some((outra) => outra.id === task.nextId)
  const proxima = task.repeat && !jaCriada ? criarProxima(task, nextId, nowIso) : null
  const feita = { ...task, iscompleted: true, completedAt: nowIso, nextId: proxima ? nextId : task.nextId }
  return tasks.flatMap((outra) => (outra.id !== task.id ? [outra] : proxima ? [feita, proxima] : [feita]))
}

function intocada(proxima, task) {
  const original = criarProxima(task, task.nextId, task.completedAt)
  return JSON.stringify(proxima) === JSON.stringify(original)
}

export function reabrir(tasks, task) {
  const proxima = task.nextId !== null && task.completedAt !== null && tasks.find(({ id }) => id === task.nextId)
  const remover = Boolean(proxima) && intocada(proxima, task)
  const reaberta = { ...task, iscompleted: false, completedAt: null, nextId: remover ? null : task.nextId }
  return tasks
    .filter((outra) => !(remover && outra.id === proxima.id))
    .map((outra) => (outra.id === task.id ? reaberta : outra))
}

import { v4 } from 'uuid'
import { ehDiaValido } from '../lib/datas'
import { minutosDeFoco } from '../pomodoro/pomodoro'
import { REPETICOES, diaDoMes } from './prazo'

export const PRIORIDADES = ['alta', 'media', 'baixa']

export const LIMITES = {
  titulo: 200,
  descricao: 2000,
  subtarefa: 200,
  pomodorosMin: 1,
  pomodorosMax: 20,
}

const ehObjeto = (valor) => typeof valor === 'object' && valor !== null && !Array.isArray(valor)

const ehTextoNaoVazio = (valor) => typeof valor === 'string' && valor !== ''

const ehDataValida = (valor) => typeof valor === 'string' && !Number.isNaN(Date.parse(valor))

export const ehRepeticao = (valor) => typeof valor === 'string' && Object.hasOwn(REPETICOES, valor)

const limitar = (valor, min, max) => Math.min(max, Math.max(min, valor))

function normalizarSubtarefas(subtasks) {
  if (!Array.isArray(subtasks)) return []
  return subtasks
    .filter((sub) => ehObjeto(sub) && typeof sub.title === 'string')
    .map((sub) => ({
      ...sub,
      id: ehTextoNaoVazio(sub.id) ? sub.id : v4(),
      title: sub.title,
      done: Boolean(sub.done),
    }))
}

function normalizarPrazo(raw) {
  const dueDate = ehDiaValido(raw.dueDate) ? raw.dueDate : null
  const repeat = dueDate !== null && ehRepeticao(raw.repeat) ? raw.repeat : null
  const diaValido = Number.isInteger(raw.repeatDay) && raw.repeatDay >= 1 && raw.repeatDay <= 31
  return {
    dueDate,
    repeat,
    repeatDay: repeat === 'mensal' ? (diaValido ? raw.repeatDay : diaDoMes(dueDate)) : null,
  }
}

export function normalizar(raw, nowIso) {
  if (!ehObjeto(raw)) return null

  const iscompleted = Boolean(raw.iscompleted)

  return {
    ...raw,
    id: ehTextoNaoVazio(raw.id) ? raw.id : v4(),
    title: typeof raw.title === 'string' ? raw.title : '',
    description: typeof raw.description === 'string' ? raw.description : '',
    iscompleted,
    createdAt: ehDataValida(raw.createdAt) ? raw.createdAt : nowIso,
    completedAt: iscompleted && ehDataValida(raw.completedAt) ? raw.completedAt : null,
    priority: PRIORIDADES.includes(raw.priority) ? raw.priority : 'media',
    subtasks: normalizarSubtarefas(raw.subtasks),
    pomodorosEstimated: Number.isInteger(raw.pomodorosEstimated)
      ? limitar(raw.pomodorosEstimated, LIMITES.pomodorosMin, LIMITES.pomodorosMax)
      : 1,
    pomodorosDone:
      Number.isInteger(raw.pomodorosDone) && raw.pomodorosDone >= 0 ? raw.pomodorosDone : 0,
    focusMinutes: minutosDeFoco(raw.focusMinutes),
    todaySince: ehDiaValido(raw.todaySince) ? raw.todaySince : null,
    ...normalizarPrazo(raw),
    nextId: ehTextoNaoVazio(raw.nextId) ? raw.nextId : null,
  }
}

export function normalizarLista(raw, nowIso) {
  if (!Array.isArray(raw)) return []
  return raw.map((item) => normalizar(item, nowIso)).filter((item) => item !== null)
}

export function criarTarefa(title, description, nowIso, id = v4(), prazo = {}) {
  return normalizar({ ...prazo, id, title, description, iscompleted: false, createdAt: nowIso }, nowIso)
}

export function criarSubtarefa(title, id = v4()) {
  return { id, title, done: false }
}

import { diaDe, msDoDia } from '../lib/datas'
import { estaEmHoje } from './hoje'
import { venceAteHoje } from './prazo'

const UM_DIA_MS = 24 * 60 * 60 * 1000

const amanha = (hoje) => diaDe(msDoDia(hoje) + UM_DIA_MS)

export const secaoDaTarefa = (task, hoje) => (estaEmHoje(task, hoje) ? 'hoje' : 'depois')

export function naSecao(task, secao, hoje) {
  if (task.iscompleted || secaoDaTarefa(task, hoje) === secao) return task
  if (secao === 'hoje') return { ...task, todaySince: hoje }
  return { ...task, todaySince: null, dueDate: venceAteHoje(task, hoje) ? amanha(hoje) : task.dueDate }
}

function posicionar(tasks, task, { antesDe, depoisDe }) {
  const outras = tasks.filter(({ id }) => id !== task.id)
  const indiceDe = (procurado) => outras.findIndex(({ id }) => id === procurado)
  const antes = indiceDe(antesDe)
  const indice = antes === -1 ? indiceDe(depoisDe) + 1 : antes
  const semVizinho = antes === -1 && indice === 0
  if (semVizinho) return tasks.map((outra) => (outra.id === task.id ? task : outra))
  return [...outras.slice(0, indice), task, ...outras.slice(indice)]
}

export function planejar(tasks, { id, secao, hoje, antesDe = null, depoisDe = null }) {
  const task = tasks.find((outra) => outra.id === id)
  if (task === undefined) return tasks
  const planejada = naSecao(task, secao, hoje)
  if (secaoDaTarefa(planejada, hoje) !== secao) return tasks
  return posicionar(tasks, planejada, { antesDe, depoisDe })
}

export function desfazerPlano(tasks, { id, todaySince, dueDate, index }) {
  const task = tasks.find((outra) => outra.id === id)
  if (task === undefined || task.iscompleted) return tasks
  const outras = tasks.filter((outra) => outra.id !== id)
  return [...outras.slice(0, index), { ...task, todaySince, dueDate }, ...outras.slice(index)]
}

import { REVISAO } from './revisao'
import { diaDe, diaLocal, msDoDia } from '../lib/datas'

const UM_DIA_MS = 24 * 60 * 60 * 1000

export function diasDaSemana(dia, deslocamento = 0) {
  const ms = msDoDia(dia)
  const desdeSegunda = (new Date(ms).getUTCDay() + 6) % 7
  const segunda = ms + (deslocamento * 7 - desdeSegunda) * UM_DIA_MS
  return Array.from({ length: 7 }, (_, indice) => diaDe(segunda + indice * UM_DIA_MS))
}

const somar = (itens, valor) => itens.reduce((total, item) => total + valor(item), 0)

const diaDoFoco = (foco) => diaLocal(Date.parse(foco.em))

const concluidaEm = (task, dias) =>
  task.iscompleted && task.completedAt !== null && dias.includes(diaLocal(Date.parse(task.completedAt)))

export function minutosPorDia(focos, dias) {
  return dias.map((dia) => somar(focos.filter((foco) => diaDoFoco(foco) === dia), ({ minutos }) => minutos))
}

function linha({ title, revisao, tasks, focos }, dias) {
  const existentes = new Set(tasks.map(({ id }) => id))
  const deExcluidas = focos.filter(({ taskId }) => !existentes.has(taskId)).length
  return {
    title,
    revisao,
    vezes: tasks.filter((task) => concluidaEm(task, dias)).length,
    minutos: somar(focos, ({ minutos }) => minutos),
    excluida: tasks.length === 0 && !revisao,
    estimados: somar(tasks, (task) => task.pomodorosEstimated),
    feitos: somar(tasks, (task) => task.pomodorosDone) + deExcluidas,
  }
}

export function linhasDaSemana(tasks, focos, dias) {
  const daSemana = focos.filter((foco) => dias.includes(diaDoFoco(foco)))
  const comFoco = new Set(daSemana.map(({ taskId }) => taskId))
  const tituloAtual = new Map(tasks.map((task) => [task.id, task.title]))
  const grupos = new Map()
  const grupo = (title, revisao = false) => {
    const chave = `${revisao}:${title}`
    if (!grupos.has(chave)) grupos.set(chave, { title, revisao, tasks: [], focos: [] })
    return grupos.get(chave)
  }
  for (const task of tasks) {
    if (concluidaEm(task, dias) || comFoco.has(task.id)) grupo(task.title).tasks.push(task)
  }
  for (const foco of daSemana) {
    const revisao = foco.taskId === REVISAO.id
    grupo(tituloAtual.get(foco.taskId) ?? foco.title, revisao).focos.push(foco)
  }

  return [...grupos.values()]
    .map((itens) => linha(itens, dias))
    .sort((a, b) => b.minutos - a.minutos || b.vezes - a.vezes)
}

export function formatarMinutos(total) {
  const horas = Math.floor(total / 60)
  const minutos = total % 60
  if (total === 0) return '0 min'
  return [horas > 0 && `${horas} h`, minutos > 0 && `${minutos} min`].filter(Boolean).join(' ')
}

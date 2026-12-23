import { diaDe, diaLocal, msDoDia } from '../lib/datas'
import { DURACOES } from '../pomodoro/pomodoro'

const UM_DIA_MS = 24 * 60 * 60 * 1000

export function diasDaSemana(dia, deslocamento = 0) {
  const ms = msDoDia(dia)
  const desdeSegunda = (new Date(ms).getUTCDay() + 6) % 7
  const segunda = ms + (deslocamento * 7 - desdeSegunda) * UM_DIA_MS
  return Array.from({ length: 7 }, (_, indice) => diaDe(segunda + indice * UM_DIA_MS))
}

export function focosPorDia(focos, dias) {
  const doFoco = focos.map((foco) => diaLocal(Date.parse(foco.em)))
  return dias.map((dia) => doFoco.filter((outro) => outro === dia).length)
}

export function tarefasDaSemana(tasks, dias) {
  return tasks
    .filter((task) => task.iscompleted && task.completedAt && dias.includes(diaLocal(Date.parse(task.completedAt))))
    .map((task) => ({
      id: task.id,
      title: task.title,
      estimados: task.pomodorosEstimated,
      feitos: task.pomodorosDone,
    }))
}

export function tempoDeFoco(focos) {
  const total = (focos * DURACOES.foco) / 60_000
  const horas = Math.floor(total / 60)
  const minutos = total % 60
  return [horas > 0 && `${horas} h`, minutos > 0 && `${minutos} min`].filter(Boolean).join(' ')
}

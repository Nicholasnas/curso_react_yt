import { anoSeDiferente, diaDaSemanaEData, diaLocal, diasEntre } from '../lib/datas'
import { venceAteHoje } from './prazo'

export function concluidaAntesDe(task, hoje) {
  return task.iscompleted && (!task.completedAt || diaLocal(Date.parse(task.completedAt)) < hoje)
}

export function estaEmHoje(task, hoje) {
  if (concluidaAntesDe(task, hoje)) return false
  return Boolean(task.todaySince) || venceAteHoje(task, hoje)
}

export function progressoDeHoje(deHoje) {
  const feitas = deHoje.filter((task) => task.iscompleted).length
  return feitas === deHoje.length ? 'All done for today' : `${feitas} of ${deHoje.length} done`
}

function rotuloDoDia(dia, hoje) {
  if (dia === null) return 'Earlier'
  if (diasEntre(dia, hoje) === 1) return 'Yesterday'
  return `${diaDaSemanaEData(dia)}${anoSeDiferente(dia, hoje)}`
}

export function concluidasPorDia(tasks, hoje) {
  const recentes = [...tasks].sort((a, b) => (b.completedAt ?? '').localeCompare(a.completedAt ?? ''))
  const grupos = new Map()
  for (const task of recentes) {
    const dia = task.completedAt ? diaLocal(Date.parse(task.completedAt)) : null
    grupos.set(dia, [...(grupos.get(dia) ?? []), task])
  }
  return [...grupos].map(([dia, itens]) => ({ rotulo: rotuloDoDia(dia, hoje), itens }))
}

export function seloDeHoje(task, hoje) {
  if (!task.todaySince || task.iscompleted || venceAteHoje(task, hoje)) return null
  const dias = diasEntre(task.todaySince, hoje)
  if (dias <= 0) return null
  return dias === 1 ? 'From yesterday' : `From ${dias} days ago`
}
